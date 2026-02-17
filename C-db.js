const DB_NAME = "RentalAccountingDB";
const DB_VERSION = 4; 

function initDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            
            // 1. شجرة الحسابات النموذجية
            if (!db.objectStoreNames.contains("accounts")) {
                const accStore = db.createObjectStore("accounts", { keyPath: "id" });
                const chartOfAccounts = [
                    { id: "1", name: "الأصول", parentId: null, level: 1 },
                    { id: "11", name: "الأصول المتداولة", parentId: "1", level: 2 },
                    { id: "1101", name: "الصندوق", parentId: "11", level: 3 },
                    { id: "1102", name: "البنك/الشبكة", parentId: "11", level: 3 },
                    { id: "1103", name: "ذمم العملاء", parentId: "11", level: 3 },
                    { id: "1104", name: "محفظة تم", parentId: "11", level: 3 },
                    { id: "1105", name: "ضريبة المدخلات", parentId: "11", level: 3 },
                    { id: "12", name: "الأصول الثابتة", parentId: "1", level: 2 },
                    { id: "1201", name: "أسطول السيارات", parentId: "12", level: 3 },
                    { id: "1202", name: "مجمع إهلاك السيارات", parentId: "12", level: 3 },

                    { id: "2", name: "الالتزامات", parentId: null, level: 1 },
                    { id: "21", name: "التزامات متداولة", parentId: "2", level: 2 },
                    { id: "2101", name: "تأمينات مستردة", parentId: "21", level: 3 },
                    { id: "2102", name: "ضريبة المخرجات", parentId: "21", level: 3 },

                    { id: "3", name: "حقوق الملكية", parentId: null, level: 1 },
                    { id: "31", name: "رأس المال", parentId: "3", level: 2 },

                    { id: "4", name: "الإيرادات", parentId: null, level: 1 },
                    { id: "4101", name: "إيراد التأجير", parentId: "4", level: 2 },
                    { id: "4102", name: "إيرادات أخرى", parentId: "4", level: 2 },

                    { id: "5", name: "المصروفات", parentId: null, level: 1 },
                    { id: "5101", name: "رسوم تم ونقل", parentId: "5", level: 2 },
                    { id: "5102", name: "مصروف إهلاك السيارات", parentId: "5", level: 2 },
                    { id: "5103", name: "صيانة وتشغيل", parentId: "5", level: 2 }
                ];
                chartOfAccounts.forEach(acc => accStore.add(acc));
            }

            // 2. مخزن السيارات مع دعم بيانات الشراء والإهلاك
            if (!db.objectStoreNames.contains("cars")) {
                db.createObjectStore("cars", { keyPath: "id" });
            }

            // 3. مخزن القيود
            if (!db.objectStoreNames.contains("journals")) {
                db.createObjectStore("journals", { keyPath: "id", autoIncrement: true });
            }
        };

        request.onsuccess = (e) => resolve(e.target.result);
        request.onerror = (e) => reject("DB Error");
    });
}

// الدوال الموحدة للجلب والحفظ
async function getAllAccounts() {
    const db = await initDB();
    return new Promise(res => db.transaction("accounts").objectStore("accounts").getAll().onsuccess = e => res(e.target.result));
}

async function getAllCars() {
    const db = await initDB();
    return new Promise(res => db.transaction("cars").objectStore("cars").getAll().onsuccess = e => res(e.target.result || []));
}

async function saveCar(car) {
    const db = await initDB();
    const tx = db.transaction("cars", "readwrite");
    return new Promise(res => {
        tx.objectStore("cars").put(car).onsuccess = () => res(true);
    });
}

async function getAllJournals() {
    const db = await initDB();
    return new Promise(res => db.transaction("journals").objectStore("journals").getAll().onsuccess = e => res(e.target.result));
}

async function saveJournalEntry(entry) {
    const db = await initDB();
    const tx = db.transaction("journals", "readwrite");
    return new Promise(res => {
        tx.objectStore("journals").add(entry).onsuccess = () => res(true);
    });
}
