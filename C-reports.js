// دالة لتعبئة قائمة الحسابات (تُستدعى بأمان)
async function fillAccountSelect() {
    const select = document.getElementById('statement-acc-select');
    if (!select) return; // تأكد من وجود العنصر في الواجهة
    
    const accounts = await getAllAccounts();
    select.innerHTML = accounts.map(acc => `<option value="${acc.id}">${acc.id} - ${acc.name}</option>`).join('');
}

// دالة ميزان المراجعة
async function generateTrialBalance() {
    const reportContainer = document.getElementById('report-result');
    reportContainer.innerHTML = "جاري الحساب...";

    try {
        const accounts = await getAllAccounts();
        const journals = await getAllJournals();
        const balances = {};

        accounts.forEach(acc => {
            balances[acc.id] = { name: acc.name, debit: 0, credit: 0 };
        });

        journals.forEach(entry => {
            entry.details.forEach(detail => {
                if (balances[detail.accId]) {
                    balances[detail.accId].debit += parseFloat(detail.debit || 0);
                    balances[detail.accId].credit += parseFloat(detail.credit || 0);
                }
            });
        });

        let html = `<table border="1" style="width:100%; border-collapse: collapse; font-size: 10px; text-align: center;">
            <thead style="background: #2c3e50; color: white;">
                <tr><th>الحساب</th><th>مدين</th><th>دائن</th><th>الرصيد</th></tr>
            </thead><tbody>`;

        let gDebit = 0, gCredit = 0;
        for (const id in balances) {
            const acc = balances[id];
            const net = acc.debit - acc.credit;
            if (acc.debit !== 0 || acc.credit !== 0) {
                gDebit += acc.debit; gCredit += acc.credit;
                html += `<tr>
                    <td style="text-align: right;">${acc.name}</td>
                    <td>${acc.debit.toFixed(2)}</td><td>${acc.credit.toFixed(2)}</td>
                    <td style="font-weight:bold">${Math.abs(net).toFixed(2)} ${net >= 0 ? '(م)' : '(د)'}</td>
                </tr>`;
            }
        }
        html += `</tbody></table>`;
        reportContainer.innerHTML = html;
    } catch (e) {
        reportContainer.innerHTML = "خطأ في التحميل: " + e.message;
    }
}

// دالة كشف الحساب مع معالجة خطأ "name"
async function generateAccountStatement() {
    const accId = document.getElementById('statement-acc-select').value;
    const reportContainer = document.getElementById('report-result');
    
    const journals = await getAllJournals();
    const accounts = await getAllAccounts();
    const targetAcc = accounts.find(a => a.id === accId);

    if (!targetAcc) {
        reportContainer.innerHTML = "الحساب غير موجود";
        return;
    }

    let html = `<h4>كشف: ${targetAcc.name}</h4><table border="1" style="width:100%; border-collapse: collapse; font-size: 9px;">
        <thead style="background:#34495e; color:white;"><tr><th>التاريخ</th><th>البيان</th><th>مدين</th><th>دائن</th><th>الرصيد</th></tr></thead><tbody>`;

    let balance = 0, found = false;
    journals.forEach(entry => {
        entry.details.forEach(det => {
            if (det.accId === accId) {
                found = true;
                const d = parseFloat(det.debit || 0), c = parseFloat(det.credit || 0);
                balance += (d - c);
                html += `<tr><td>${entry.date}</td><td>${entry.desc}</td><td>${d||'-'}</td><td>${c||'-'}</td><td>${balance.toFixed(2)}</td></tr>`;
            }
        });
    });

    reportContainer.innerHTML = found ? html + "</tbody></table>" : "لا توجد حركات.";
}
async function updateDashboard() {
    const journals = await getAllJournals();
    
    // 1. حساب الأرقام الرئيسية
    let cashBalance = 0;    // حساب 1101
    let totalRevenue = 0;   // حسابات تبدأ بـ 4
    let pendingDeposits = 0; // حساب 2101
    let vatPayable = 0;      // حساب 2102 (مخرجات) - 1105 (مدخلات)

    journals.forEach(entry => {
        entry.details.forEach(det => {
            const d = parseFloat(det.debit || 0);
            const c = parseFloat(det.credit || 0);
            
            // الصندوق
            if (det.accId === "1101") cashBalance += (d - c);
            // الإيرادات (طبيعتها دائنة لذا نأخذ الدائن - المدين)
            if (det.accId.startsWith("4")) totalRevenue += (c - d);
            // التأمينات
            if (det.accId === "2101") pendingDeposits += (c - d);
            // ضريبة القيمة المضافة (صافي الالتزام)
            if (det.accId === "2102") vatPayable += (c - d); // مخرجات
            if (det.accId === "1105") vatPayable -= (d - c); // مدخلات
        });
    });

    // تحديث الأرقام في الواجهة
    document.getElementById('dash-cash').innerText = cashBalance.toFixed(2);
    document.getElementById('dash-revenue').innerText = totalRevenue.toFixed(2);
    document.getElementById('dash-deposits').innerText = pendingDeposits.toFixed(2);
    document.getElementById('dash-vat').innerText = vatPayable.toFixed(2);

    // 2. عرض أحدث 5 قيود
    const latestContainer = document.getElementById('latest-journals-container');
    const latest5 = journals.slice(-5).reverse(); // قلب المصفوفة لجعل الأحدث في الأعلى

    if (latest5.length === 0) return;

    let tableHtml = `
        <table style="width:100%; border-collapse: collapse; font-size: 9px;">
            <thead>
                <tr style="background:#f1f1f1; text-align:right;">
                    <th style="padding:4px;">التاريخ</th>
                    <th>البيان</th>
                    <th>المبلغ</th>
                </tr>
            </thead>
            <tbody>
    `;

    latest5.forEach(j => {
        tableHtml += `
            <tr style="border-bottom: 1px solid #eee;">
                <td style="padding:6px 0;">${j.date.split('-').slice(1).join('/')}</td>
                <td style="font-weight:500;">${j.desc}</td>
                <td style="text-align:left; font-weight:bold; color:#2c3e50;">${parseFloat(j.total).toFixed(2)}</td>
            </tr>
        `;
    });

    tableHtml += `</tbody></table>`;
    latestContainer.innerHTML = tableHtml;
}


/**
 * نظام إهلاك الأسطول التلقائي
 */

async function runMonthlyDepreciation() {
    const cars = await getAllCars();
    if (cars.length === 0) return alert("لا توجد سيارات في الأسطول لحساب إهلاكها");

    const annualRate = 0.20; // نسبة الإهلاك السنوية (20%) حسب المعايير
    const monthlyRate = annualRate / 12;
    let totalDepreciation = 0;
    let detailsDesc = [];

    cars.forEach(car => {
        const monthlyAmount = car.purchasePrice * monthlyRate;
        totalDepreciation += monthlyAmount;
        detailsDesc.push(`${car.model} (${monthlyAmount.toFixed(2)} ريال)`);
    });

    if (totalDepreciation <= 0) return;

    const confirmRun = confirm(`هل تريد ترحيل إهلاك الشهر الحالي؟\nالقيمة الإجمالية: ${totalDepreciation.toFixed(2)} ريال لعدد ${cars.length} سيارة.`);
    
    if (confirmRun) {
        const entry = {
            date: new Date().toISOString().split('T')[0],
            desc: `قيد إهلاك الأسطول الشهري لسيارات: ${detailsDesc.join(' - ')}`,
            total: totalDepreciation,
            details: [
                { accId: "5102", debit: totalDepreciation, credit: 0 }, // مصروف إهلاك (مدين)
                { accId: "1202", debit: 0, credit: totalDepreciation }  // مجمع إهلاك (دائن)
            ]
        };

        try {
            await saveJournalEntry(entry);
            alert("✅ تم ترحيل قيد الإهلاك بنجاح وتخفيض قيمة الأصول دفترياً.");
            if (typeof updateDashboard === 'function') updateDashboard();
        } catch (err) {
            alert("حدث خطأ أثناء ترحيل القيد.");
        }
    }
}

// تعديل دالة التحميل لضمان تحديث الداشبورد عند التشغيل
window.addEventListener('load', () => {
    updateDashboard(); // تحديث أولي
    
    // ربط التحديث عند التبديل للتبويب الأول
    if (typeof showTab === 'function') {
        const oldShowTab = showTab;
        window.showTab = function(n) {
            oldShowTab(n);
            if (n === 1) updateDashboard();
            if (n === 4) fillAccountSelect();
        };
    }
});
