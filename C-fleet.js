/**
 * C-fleet.js - واجهة إدارة الأسطول مع القيود الآلية
 */

const FleetSystem = {
    // 1. تهيئة الواجهة
    init() {
        const settingsTab = document.getElementById('tab5');
        if (!settingsTab) return;

        // منع التكرار
        if (document.getElementById('fleet-section')) return;

        const fleetSection = document.createElement('div');
        fleetSection.id = 'fleet-section';
        fleetSection.style = "margin-top: 20px; border-top: 2px solid #3498db; padding-top: 15px;";
        fleetSection.innerHTML = `
            <h3 style="font-size: 14px; color: #2c3e50;">🚗 إدارة أسطول السيارات</h3>
            <button onclick="FleetSystem.showAddModal()" style="width:100%; background:#3498db; color:white; border:none; padding:12px; border-radius:8px; font-weight:bold; cursor:pointer; margin-bottom:15px;">
                + إضافة سيارة جديدة (إثبات أصل)
            </button>
            <div id="fleet-list-container" style="display: grid; gap: 10px;"></div>
        `;
        settingsTab.appendChild(fleetSection);
        this.renderFleet();
    },

    // 2. نافذة الإضافة
    showAddModal() {
        const modal = document.createElement('div');
        modal.id = 'fleet-modal';
        modal.style = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.8); z-index:20000; display:flex; justify-content:center; align-items:center; backdrop-filter:blur(3px);";
        modal.innerHTML = `
            <div style="background:white; width:90%; max-width:400px; padding:20px; border-radius:12px; direction:rtl;">
                <h3 style="margin-top:0;">✨ شراء سيارة جديدة</h3>
                
                <label style="font-size:10px;">رقم اللوحة:</label>
                <input type="text" id="f-id" placeholder="أ ب ج 1234" style="width:100%; padding:10px; margin-bottom:10px; border:1px solid #ddd; border-radius:5px;">
                
                <label style="font-size:10px;">نوع وموديل السيارة:</label>
                <input type="text" id="f-model" placeholder="تويوتا كامري 2024" style="width:100%; padding:10px; margin-bottom:10px; border:1px solid #ddd; border-radius:5px;">
                
                <label style="font-size:10px;">قيمة الشراء (ريال):</label>
                <input type="number" id="f-price" placeholder="100000" style="width:100%; padding:10px; margin-bottom:10px; border:1px solid #ddd; border-radius:5px;">
                
                <label style="font-size:10px;">عداد المسافة الحالي (KM):</label>
                <input type="number" id="f-km" value="0" style="width:100%; padding:10px; margin-bottom:15px; border:1px solid #ddd; border-radius:5px;">

                <div style="display:flex; gap:10px;">
                    <button onclick="FleetSystem.save()" style="flex:1; background:#27ae60; color:white; border:none; padding:12px; border-radius:8px; font-weight:bold;">إثبات الشراء</button>
                    <button onclick="document.getElementById('fleet-modal').remove()" style="flex:1; background:#95a5a6; color:white; border:none; padding:12px; border-radius:8px;">إلغاء</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    },

    // 3. دالة الحفظ (المصحة محاسبياً وبرمجياً)
    async save() {
        const id = document.getElementById('f-id').value.trim();
        const model = document.getElementById('f-model').value.trim();
        const price = parseFloat(document.getElementById('f-price').value) || 0;
        const km = parseFloat(document.getElementById('f-km').value) || 0;

        if (!id || !model || price <= 0) {
            return alert("يرجى إكمال البيانات وسعر الشراء");
        }

        const car = {
            id: id,
            model: model,
            purchasePrice: price,
            lastKM: km,
            status: 'available',
            addedDate: new Date().toISOString().split('T')[0]
        };

        try {
            // أ - حفظ في سجل الأسطول
            await saveCar(car);

            // ب - توليد القيد المحاسبي (من حـ/ السيارات إلى حـ/ رأس المال)
            const entry = {
                date: car.addedDate,
                desc: `إثبات شراء سيارة: ${model} (لوحة: ${id})`,
                total: price,
                details: [
                    { accId: "1201", debit: price, credit: 0 }, // حساب أسطول السيارات
                    { accId: "31", debit: 0, credit: price }    // حساب رأس المال
                ]
            };
            await saveJournalEntry(entry);

            alert("تم إثبات السيارة محاسبياً وإضافتها للأسطول.");
            document.getElementById('fleet-modal').remove();
            this.renderFleet();
        } catch (err) {
            console.error(err);
            alert("فشل في حفظ القيد المحاسبي");
        }
    },

    // 4. عرض القائمة
    async renderFleet() {
        const container = document.getElementById('fleet-list-container');
        if (!container) return;
        const cars = await getAllCars();
        
        container.innerHTML = cars.map(car => `
            <div style="background:#fff; padding:10px; border-radius:8px; border-right:4px solid #3498db; box-shadow:0 2px 4px rgba(0,0,0,0.05); display:flex; justify-content:space-between;">
                <div>
                    <div style="font-weight:bold;">${car.model}</div>
                    <div style="font-size:9px; color:#777;">لوحة: ${car.id} | قيمة: ${car.purchasePrice} ريال</div>
                </div>
                <div style="font-size:10px; color:${car.status === 'available' ? 'green' : 'red'}; font-weight:bold;">
                    ● ${car.status === 'available' ? 'جاهزة' : 'مؤجرة'}
                </div>
            </div>
        `).join('');
    }
};

// التشغيل
window.addEventListener('load', () => setTimeout(() => FleetSystem.init(), 1500));
