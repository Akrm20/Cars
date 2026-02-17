// الإعدادات العامة
const VAT_RATE = 0.15;

function setupQuickButtons() {
    const tab3 = document.getElementById('tab3');
    const oldBar = document.getElementById('quick-bar');
    if (oldBar) oldBar.remove();

    const quickBar = document.createElement('div');
    quickBar.id = 'quick-bar';
    // تصميم شبكي مرن للجوال
    quickBar.style = "display: grid; grid-template-columns: repeat(auto-fill, minmax(85px, 1fr)); gap: 6px; padding: 10px; background: #fdfdfd; border-radius: 8px; margin-bottom: 12px; border: 1px solid #eee; max-height: 180px; overflow-y: auto; box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);";
    
    const templates = [
        // إيرادات (تحسب ضريبة مخرجات 2102)
        { name: "عقد (كاش)", icon: "💵", type: "REV", color: "#e8f8f5", action: () => prepareEntry("عقد تأجير كاش", "REV_CASH") },
        { name: "عقد (شبكة)", icon: "💳", type: "REV", color: "#e8f8f5", action: () => prepareEntry("عقد تأجير شبكة", "REV_NET") },
        { name: "تسوية تأمين", icon: "🔙", type: "NONE", color: "#eaf2f8", action: () => prepareEntry("تسوية تأمين", "SETTLE") },

        // مصاريف (تحسب ضريبة مدخلات 1105)
        { name: "بنزين/وقود", icon: "⛽", type: "EXP", color: "#fff9e6", action: () => prepareEntry("مصروف وقود", "EXP_VAT") },
        { name: "صيانة/زيوت", icon: "🔧", type: "EXP", color: "#fff9e6", action: () => prepareEntry("صيانة دورية", "EXP_VAT") },
        { name: "غسيل سيارات", icon: "🧼", type: "EXP", color: "#fff9e6", action: () => prepareEntry("غسيل سيارات", "EXP_VAT") },
        { name: "قطع غيار", icon: "⚙️", type: "EXP", color: "#fff9e6", action: () => prepareEntry("شراء قطع غيار", "EXP_VAT") },
        { name: "كهرباء/ماء", icon: "⚡", type: "EXP", color: "#f5eef8", action: () => prepareEntry("فاتورة مرافق", "EXP_VAT") },

        // عمليات أخرى (بدون ضريبة تلقائية)
        { name: "رسوم تم", icon: "🆔", type: "NONE", color: "#fef9e7", action: () => prepareEntry("رسوم تم", "TAM") },
        { name: "رواتب", icon: "👨‍💼", type: "NONE", color: "#f4f6f7", action: () => prepareEntry("رواتب موظفين", "SALARY") },
        { name: "مسحوبات", icon: "🏧", type: "NONE", color: "#fdedec", action: () => prepareEntry("مسحوبات ملاك", "DRAW") }
    ];

    templates.forEach(t => {
        const btn = document.createElement('button');
        btn.innerHTML = `<span style="font-size:16px">${t.icon}</span><br><b>${t.name}</b>`;
        btn.style = `font-size: 10px; background: ${t.color}; border: 1px solid #d5dbdb; border-radius: 8px; padding: 10px 4px; color: #2c3e50; cursor: pointer; transition: all 0.2s;`;
        btn.onclick = t.action;
        quickBar.appendChild(btn);
    });

    tab3.insertBefore(quickBar, tab3.firstChild);
}

function prepareEntry(desc, mode) {
    const container = document.getElementById('entries-rows');
    container.innerHTML = ""; 
    document.getElementById('journal-desc').value = desc;

    let rows = [];
    // تحديد الهيكلية بناءً على نوع العملية
    if (mode === "REV_CASH") {
        rows = [
            { id: "4101", role: "main_rev", label: "الإيراد (صافي)" },
            { id: "2102", role: "tax_out", label: "الضريبة (15%)" },
            { id: "2101", role: "ins", label: "التأمين المسترد" },
            { id: "1101", role: "total", label: "المحصل (كاش)" }
        ];
    } else if (mode === "EXP_VAT") {
        rows = [
            { id: "5102", role: "main_exp", label: "المصروف (صافي)" },
            { id: "1105", role: "tax_in", label: "الضريبة (15%)" },
            { id: "1101", role: "total", label: "المدفوع (كاش)" }
        ];
    } else if (mode === "REV_NET") {
        rows = [
            { id: "4101", role: "main_rev", label: "الإيراد (صافي)" },
            { id: "2102", role: "tax_out", label: "الضريبة (15%)" },
            { id: "2101", role: "ins", label: "التأمين" },
            { id: "5203", role: "fee", label: "عمولة مدى" },
            { id: "110201", role: "total", label: "صافي للبنك" }
        ];
    } else if (mode === "SETTLE") {
        rows = [{ id: "2101", role: "none" }, { id: "4201", role: "none" }, { id: "1101", role: "none" }];
    } else {
        rows = [{ id: "5201", role: "none" }, { id: "1101", role: "none" }]; // قالب افتراضي
    }

    rows.forEach(r => addEntryRow(r));
}

function addEntryRow(config) {
    const container = document.getElementById('entries-rows');
    const div = document.createElement('div');
    div.className = 'entry-row';
    div.dataset.role = config.role;
    div.style = "display: flex; gap: 4px; margin-bottom: 6px; align-items: center;";

    let options = accountsList.map(a => `<option value="${a.id}" ${a.id === config.id ? 'selected' : ''}>${a.name}</option>`).join('');

    div.innerHTML = `
        <div style="flex:2">
            <small style="display:block; color:#7f8c8d; font-size:8px;">${config.label || ''}</small>
            <select class="acc-select" style="width:100%; font-size:10px; padding:4px; height:28px;">${options}</select>
        </div>
        <div style="flex:1">
            <input type="number" class="debit val-input" placeholder="مدين" style="width:100%; font-size:10px; height:24px;">
        </div>
        <div style="flex:1">
            <input type="number" class="credit val-input" placeholder="دائن" style="width:100%; font-size:10px; height:24px;">
        </div>
    `;

    // إضافة مستمع الأحداث للحساب التلقائي
    div.querySelectorAll('.val-input').forEach(input => {
        input.addEventListener('input', () => autoCalculateVAT(config.role));
    });

    container.appendChild(div);
}

function autoCalculateVAT(triggerRole) {
    const rows = document.querySelectorAll('.entry-row');
    let data = {};
    
    // قراءة القيم الحالية
    rows.forEach(row => {
        const role = row.dataset.role;
        const d = parseFloat(row.querySelector('.debit').value) || 0;
        const c = parseFloat(row.querySelector('.credit').value) || 0;
        data[role] = { d, c, el: row };
    });

    // 1. حساب ضرائب الإيرادات (Revenue VAT)
    if (triggerRole === 'main_rev' && data.main_rev) {
        const amount = data.main_rev.c;
        const tax = amount * VAT_RATE;
        const ins = data.ins ? data.ins.c : 0;
        const fees = data.fee ? data.fee.d : 0;
        
        if (data.tax_out) data.tax_out.el.querySelector('.credit').value = tax.toFixed(2);
        if (data.total) {
            const total = amount + tax + ins - fees;
            data.total.el.querySelector('.debit').value = total.toFixed(2);
        }
    }

    // 2. حساب ضرائب المصاريف (Expense VAT)
    if (triggerRole === 'main_exp' && data.main_exp) {
        const amount = data.main_exp.d;
        const tax = amount * VAT_RATE;
        
        if (data.tax_in) data.tax_in.el.querySelector('.debit').value = tax.toFixed(2);
        if (data.total) {
            const total = amount + tax;
            data.total.el.querySelector('.credit').value = total.toFixed(2);
        }
    }
}

window.addEventListener('load', () => {
    setTimeout(setupQuickButtons, 800);
});
