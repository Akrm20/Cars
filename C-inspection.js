/**
 * C-inspection.js - نظام الفحص المتصل بقاعدة بيانات الأسطول
 */

const InspectionSystem = {
    init() {
        if (document.getElementById('floating-inspect-btn')) return;

        const btn = document.createElement('div');
        btn.id = 'floating-inspect-btn';
        btn.innerHTML = '🔍 فحص واستلام';
        btn.style = `
            position: fixed; bottom: 80px; left: 20px; 
            background: #e67e22; color: white; padding: 12px 20px; 
            border-radius: 50px; cursor: pointer; z-index: 9999;
            box-shadow: 0 4px 15px rgba(0,0,0,0.3); font-weight: bold;
            display: flex; align-items: center; gap: 8px; border: 2px solid white;
        `;
        btn.onclick = () => this.showModal();
        document.body.appendChild(btn);

        const modal = document.createElement('div');
        modal.id = 'inspect-modal';
        modal.style = "display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:10000; justify-content:center; align-items:center; backdrop-filter: blur(5px);";
        modal.innerHTML = `
            <div style="background:white; width:95%; max-width:450px; padding:20px; border-radius:15px; direction:rtl; max-height:90vh; overflow-y:auto;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                    <h2 style="margin:0; color:#2c3e50; font-size:18px;">📋 فحص حالة سيارة</h2>
                    <span onclick="InspectionSystem.hideModal()" style="cursor:pointer; font-size:24px; color:#999;">&times;</span>
                </div>

                <label style="font-weight:bold; display:block; margin-bottom:5px;">اختر السيارة من الأسطول:</label>
                <select id="ins-car-id" style="width:100%; padding:12px; border-radius:8px; border:1px solid #ccc; margin-bottom:20px; background:#f9f9f9; font-size:14px;"></select>
                
                <div style="background:#f0f3f6; padding:15px; border-radius:10px; margin-bottom:20px;">
                    <p style="margin-top:0; font-weight:bold; color:#34495e; border-bottom:1px solid #ddd; padding-bottom:5px;">نقاط الفحص الفني:</p>
                    <label style="display:block; padding:5px 0;"><input type="checkbox" class="ins-check"> مستوى الزيت والسوائل ✅</label>
                    <label style="display:block; padding:5px 0;"><input type="checkbox" class="ins-check"> سلامة الإطارات والفرامل 🛑</label>
                    <label style="display:block; padding:5px 0;"><input type="checkbox" class="ins-check"> نظافة الصالون والفرش الداخلي ✨</label>
                    <label style="display:block; padding:5px 0;"><input type="checkbox" class="ins-check"> فحص الهيكل من الخدوش والصدمات 🚗</label>
                </div>

                <div style="margin-bottom:20px;">
                    <label style="font-weight:bold;">قراءة العداد الحالية (KM):</label>
                    <input type="number" id="ins-km" placeholder="أدخل القراءة الحالية" style="width:100%; padding:12px; border-radius:8px; border:1px solid #ccc; box-sizing:border-box;">
                </div>

                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:10px;">
                    <button onclick="InspectionSystem.submit(true)" style="background:#27ae60; color:white; border:none; padding:15px; border-radius:8px; font-weight:bold; cursor:pointer;">سليمة (جاهزة)</button>
                    <button onclick="InspectionSystem.submit(false)" style="background:#e74c3c; color:white; border:none; padding:15px; border-radius:8px; font-weight:bold; cursor:pointer;">بها عطل (صيانة)</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    },

    async showModal() {
        if (typeof getAllCars !== 'function') return alert("خطأ: دالة جلب السيارات غير معرفة");
        
        // جلب أحدث بيانات السيارات من قاعدة البيانات مباشرة
        const cars = await getAllCars();
        const select = document.getElementById('ins-car-id');
        
        if (cars.length === 0) {
            select.innerHTML = '<option value="">لا توجد سيارات في الأسطول.. أضف سيارة أولاً</option>';
        } else {
            // عرض كل السيارات المضافة في الأسطول
            select.innerHTML = cars.map(c => `
                <option value="${c.id}">
                    ${c.model} (${c.id}) - حالياً: ${c.status === 'available' ? 'جاهزة' : 'خارج الخدمة'}
                </option>
            `).join('');
        }
        
        document.getElementById('inspect-modal').style.display = 'flex';
    },

    hideModal() {
        document.getElementById('inspect-modal').style.display = 'none';
    },

    async submit(isHealthy) {
        const carId = document.getElementById('ins-car-id').value;
        const kmValue = document.getElementById('ins-km').value;

        if (!carId) return alert("يرجى اختيار سيارة");
        if (!kmValue) return alert("يرجى تسجيل الكيلومترات");

        try {
            const cars = await getAllCars();
            const carData = cars.find(c => c.id === carId);

            if (carData) {
                carData.status = isHealthy ? 'available' : 'maintenance';
                carData.lastKM = parseFloat(kmValue);
                
                await saveCar(carData);
                alert(`تم تحديث حالة السيارة ${carId} بنجاح.`);
                this.hideModal();
                
                // تحديث واجهة الأسطول إذا كانت مفتوحة
                if(typeof FleetSystem !== 'undefined') FleetSystem.renderFleet();
            }
        } catch (err) {
            alert("فشل تحديث البيانات");
        }
    }
};

window.addEventListener('load', () => setTimeout(() => InspectionSystem.init(), 2000));
