/**
 * rep.js - إصدار الرقابة الشاملة (تم & نقل)
 * وظيفة الملف: مطابقة المصاريف الحكومية مع عدد العقود المصدرة
 */

// إعدادات التكاليف (يمكنك تعديلها حسب باقتك)
const FEES_CONFIG = {
    TAMM: { id: "1104", rate: 11.50, name: "محفظة تم" },
    NAQL: { id: "1106", rate: 5.75,  name: "محفظة نقل/بيان" } // افترضنا حساب 1106 لنقل
};

function injectFullAuditUI() {
    // استهداف تبويب التقارير (tab4)
    const reportContainer = document.getElementById('tab4');
    if (!reportContainer) return;

    // مسح المحتوى القديم لمنع تكرار الواجهة عند التبديل بين التبويبات
    const existingSection = document.getElementById('integrated-audit-container');
    if (existingSection) existingSection.remove();

    const mainWrapper = document.createElement('div');
    mainWrapper.id = "integrated-audit-container";
    mainWrapper.style = "margin-top: 10px; padding: 10px;";

    mainWrapper.innerHTML = `
        <div style="border: 1px solid #ddd; border-top: 4px solid #2ecc71; background: #fff; padding: 15px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.05); margin-bottom: 20px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom:15px;">
                <h3 style="margin:0; font-size:14px; color:#2c3e50;">🛡️ مطابقة المنصات الحكومية</h3>
                <button onclick="runFullAudit()" style="background:#2ecc71; color:white; border:none; padding:8px 15px; border-radius:5px; cursor:pointer; font-weight:bold; font-size:11px;">تحديث المطابقة</button>
            </div>
            
            <table style="width:100%; border-collapse:collapse; font-size:11px; text-align:center;">
                <thead>
                    <tr style="background:#f8f9fa; border-bottom:2px solid #eee;">
                        <th style="padding:8px;">المنصة</th>
                        <th>العقود</th>
                        <th>المفترض</th>
                        <th>الفعلي</th>
                        <th>الحالة</th>
                    </tr>
                </thead>
                <tbody id="audit-body">
                    <tr><td colspan="5" style="padding:20px; color:#999;">اضغط تحديث لمطابقة البيانات</td></tr>
                </tbody>
            </table>
        </div>

        <div style="border: 1px solid #ddd; border-top: 4px solid #c0392b; background: #fff; padding: 15px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.05);">
            <h3 style="margin:0 0 10px 0; font-size:14px; color:#2c3e50;">📉 إغلاق الفترة المالية</h3>
            <p style="font-size:10px; color:#666; margin-bottom:15px;">يقوم النظام بحساب استهلاك السيارات (20% سنوياً) وتوليد قيد محاسبي آلي لخفض قيمة الأصول.</p>
            
            <button onclick="runMonthlyDepreciation()" style="width:100%; background:#c0392b; color:white; border:none; padding:12px; border-radius:8px; font-weight:bold; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:8px;">
                <span>⚙️</span> ترحيل إهلاك الأسطول (شهري)
            </button>
        </div>
    `;
    
    reportContainer.prepend(mainWrapper);
}

async function runFullAudit() {
    const journals = await getAllJournals();
    let contractCount = 0;
    let actualTamm = 0;
    let actualNaql = 0;

    journals.forEach(entry => {
        // حساب عدد العقود بناءً على حساب الإيراد 4101
        const isContract = entry.details.some(d => d.accId === "4101" && d.credit > 0);
        if (isContract) contractCount++;

        // حساب الخصومات الفعلية من المحافظ
        entry.details.forEach(d => {
            if (d.accId === FEES_CONFIG.TAMM.id && d.credit > 0) actualTamm += d.credit;
            if (d.accId === FEES_CONFIG.NAQL.id && d.credit > 0) actualNaql += d.credit;
        });
    });

    const results = [
        { ...FEES_CONFIG.TAMM, actual: actualTamm },
        { ...FEES_CONFIG.NAQL, actual: actualNaql }
    ];

    const tbody = document.getElementById('audit-body');
    tbody.innerHTML = "";

    results.forEach(res => {
        const expected = contractCount * res.rate;
        const diff = expected - res.actual;
        let statusHTML = "";

        if (Math.abs(diff) < 0.1) {
            statusHTML = "<span style='color:green'>✅ مطابق</span>";
        } else if (diff > 0) {
            statusHTML = `<span style='color:orange'>⚠️ نقص تسجيل (${diff.toFixed(2)})</span>`;
        } else {
            statusHTML = `<span style='color:red'>🚨 هدر/زيادة (${Math.abs(diff).toFixed(2)})</span>`;
        }

        tbody.innerHTML += `
            <tr>
                <td style="padding:10px; border:1fr solid #eee; font-weight:bold;">${res.name}</td>
                <td style="border:1fr solid #eee;">${contractCount}</td>
                <td style="border:1fr solid #eee;">${expected.toFixed(2)}</td>
                <td style="border:1fr solid #eee;">${res.actual.toFixed(2)}</td>
                <td style="border:1fr solid #eee;">${statusHTML}</td>
            </tr>
        `;
    });
}


window.addEventListener('load', () => {
    setTimeout(injectFullAuditUI, 2000); 
});
