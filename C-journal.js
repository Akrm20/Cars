let accountsList = [];

// دالة تهيئة تبويب القيود
async function initJournal() {
    const allAccounts = await getAllAccounts();
    
    // منطق الفلترة: استخراج معرفات الحسابات التي تعمل كـ "أب"
    const parentIds = new Set(allAccounts.map(acc => acc.parentId).filter(id => id !== null));
    
    // نأخذ فقط الحسابات التي لا يوجد لها أبناء (الحسابات الطرفية)
    accountsList = allAccounts.filter(acc => !parentIds.has(acc.id));

    // إعادة ضبط الواجهة
    const container = document.getElementById('entries-rows');
    container.innerHTML = ""; 
    addRow();
    addRow();
    
    // تحديث التاريخ لليوم تلقائياً
    document.getElementById('journal-date').valueAsDate = new Date();
}

function addRow() {
    const container = document.getElementById('entries-rows');
    const row = document.createElement('div');
    row.className = 'entry-row';
    row.style.display = 'flex';
    row.style.gap = '2px';
    row.style.marginBottom = '5px';
    
    // إنشاء القائمة المنسدلة بأسماء الحسابات الفرعية فقط
    let options = accountsList.map(a => `<option value="${a.id}">${a.id} - ${a.name}</option>`).join('');
    
    row.innerHTML = `
        <select class="acc-select" style="flex:2.5; font-size:10px; width:50%;">${options}</select>
        <input type="number" class="debit" placeholder="مدين" style="flex:1; font-size:10px; width:20%;">
        <input type="number" class="credit" placeholder="دائن" style="flex:1; font-size:10px; width:20%;">
        <button onclick="this.parentElement.remove()" style="background:none; color:red; flex:0.3;">×</button>
    `;
    container.appendChild(row);
}

async function saveJournal() {
    const rows = document.querySelectorAll('.entry-row');
    let totalDebit = 0;
    let totalCredit = 0;
    let details = [];

    rows.forEach(row => {
        const d = parseFloat(row.querySelector('.debit').value) || 0;
        const c = parseFloat(row.querySelector('.credit').value) || 0;
        if (d > 0 || c > 0) {
            totalDebit += d;
            totalCredit += c;
            details.push({
                accId: row.querySelector('.acc-select').value,
                debit: d,
                credit: c
            });
        }
    });

    // التحقق من توازن القيد (الفرق المسموح به بسيط جداً لتلافي أخطاء التقريب)
    if (Math.abs(totalDebit - totalCredit) > 0.01 || totalDebit === 0) {
        alert("خطأ: القيد غير متوازن أو فارغ!");
        return;
    }

    const entry = {
        date: document.getElementById('journal-date').value,
        desc: document.getElementById('journal-desc').value || "بدون بيان",
        details: details,
        total: totalDebit
    };

    try {
        await saveJournalEntry(entry);
        alert("تم ترحيل القيد بنجاح");
        // مسح البيانات لتحضير القيد التالي
        document.getElementById('journal-desc').value = "";
        initJournal(); 
        if(typeof updateDashboard === 'function') updateDashboard();
    } catch (e) {
        alert("فشل حفظ القيد");
    }
}
