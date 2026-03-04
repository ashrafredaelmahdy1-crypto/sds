# 💡 أمثلة عملية فعلية لاستخدام إدارة القطع

## مثال 1️⃣: إضافة قطعة قمح جديدة

### الخطوات:
1. افتح صفحة إدارة القطع
2. اضغط "➕ إضافة قطعة جديدة"
3. ملء النموذج:

```
اسم القطعة: القطعة الشمالية
المحصول: قمح
المساحة: 1000
الرطوبة المستهدفة: 65
موعد الحصاد: 2024-06-15
```

4. اضغط "💾 حفظ القطعة"

### ما يحدث في الخلفية:

```javascript
// 1. يتم استدعاء handleAddPlot()
const plotData = {
  name: "القطعة الشمالية",
  area: 1000,
  crop: "قمح",
  harvestDate: "2024-06-15",
  targetHumidity: 65
};

// 2. يتم استدعاء addNewPlot(plotData)
const newPlotId = await addNewPlot(plotData);
// في Firebase: /users/{userId}/farms/main/plots/{newPlotId}

// 3. المستمع (listenToPlots) يتم تفعيله
// 4. الجدول يتحدث تلقائياً
// 5. الإحصائيات تتحدث:
//    - عدد القطع: 1
//    - المساحة الإجمالية: 1000 متر²
//    - المحاصيل: قمح: 1
```

### النتيجة:
✅ تظهر القطعة في الجدول مباشرة
✅ تحدث الإحصائيات تلقائياً
✅ يتم حفظ البيانات في Firebase

---

## مثال 2️⃣: تعديل قطعة موجودة

### الخطوات:
1. جد القطعة في الجدول
2. اضغط "✏️ تعديل"
3. عدّل البيانات:

```
السابق: المساحة = 1000
الجديد: المساحة = 1200
```

4. اضغط "💾 حفظ التعديلات"

### ما يحدث في الخلفية:

```javascript
// 1. يتم استدعاء handleEditPlot(plotId)
// النموذج يملأ بالبيانات الحالية

// 2. المستخدم يعدل البيانات
// 3. يتم استدعاء handleSaveEditPlot()

const updates = {
  area: 1200  // القيمة الجديدة
};

// 4. يتم استدعاء updatePlot(plotId, updates)
await updatePlot(plotId, updates);
// في Firebase: /users/{userId}/farms/main/plots/{plotId}

// 5. المستمع يتم تفعيله
// 6. الجدول يعرض القيمة الجديدة
// 7. الإحصائيات تتحدث:
//    - المساحة الإجمالية: 1200 متر² (بدل 1000)
```

### النتيجة:
✅ بيانات القطعة تتحدث
✅ الإحصائيات تعادل نفسها
✅ البيانات محفوظة في Firebase

---

## مثال 3️⃣: حذف قطعة

### الخطوات:
1. جد القطعة في الجدول
2. اضغط "🗑️ حذف"
3. أكد الحذف

### ما يحدث في الخلفية:

```javascript
// 1. يتم استدعاء handleDeletePlot(plotId)
const confirm = window.confirm('هل أنت متأكد؟');
if (!confirm) return; // الإلغاء

// 2. يتم استدعاء deletePlotFromFirebase(plotId)
await deletePlotFromFirebase(plotId);
// في Firebase: يتم حذف /users/{userId}/farms/main/plots/{plotId}

// 3. المستمع يتم تفعيله
// 4. القطعة تختفي من الجدول
// 5. الإحصائيات تتحدث:
//    - عدد القطع: ينقص بـ 1
//    - المساحة الإجمالية: تنقص
//    - المحاصيل: تتحدث
```

### النتيجة:
✅ القطعة تختفي من الجدول
✅ الإحصائيات تنخفض
✅ البيانات محذوفة من Firebase

---

## مثال 4️⃣: البحث عن محصول معين

### السيناريو:
لديك 5 قطع:
- قطعة 1: قمح (1000 متر²)
- قطعة 2: ذرة (800 متر²)
- قطعة 3: قمح (1200 متر²)
- قطعة 4: فول (500 متر²)
- قطعة 5: قمح (600 متر²)

### الخطوات:
1. اكتب "قمح" في حقل البحث

### ما يحدث في الخلفية:

```javascript
// 1. يتم استدعاء handleCropSearch(e)
const cropName = "قمح";

// 2. يتم استدعاء getPlotsByCrop("قمح")
const filtered = await getPlotsByCrop("قمح");
// النتيجة:
// {
//   id1: { name: "قطعة 1", crop: "قمح", area: 1000 },
//   id3: { name: "قطعة 3", crop: "قمح", area: 1200 },
//   id5: { name: "قطعة 5", crop: "قمح", area: 600 }
// }

// 3. يتم استدعاء renderPlotsTable(filtered)
// الجدول يعرض فقط قطع القمح
```

### النتيجة:
✅ الجدول يعرض 3 قطع قمح فقط
✅ باقي القطع مختفية
✅ الإحصائيات تتحدث لتعرض:
   - عدد القطع: 3 (بدل 5)
   - المساحة: 2800 متر² (مجموع قمح فقط)

### حذف البحث:
1. امسح النص من حقل البحث
2. الجدول يعيد عرض جميع القطع

---

## مثال 5️⃣: مراقبة الإحصائيات

### السيناريو:
تريد معرفة معلومات مزرعتك بسرعة

### الإحصائيات المعروضة:

```
┌─────────────────────────────────┐
│   📊 عدد القطع                    │
│           5                      │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│   📏 المساحة الإجمالية            │
│      4,100 متر²                  │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│   🌱 المحاصيل                    │
│   • قمح: 3 قطع                    │
│   • ذرة: 1 قطعة                   │
│   • فول: 1 قطعة                   │
└─────────────────────────────────┘
```

### التحديث التلقائي:
عند إضافة قطعة جديدة:
- عدد القطع يزيد
- المساحة تزيد
- المحصول الجديد يظهر

---

## مثال 6️⃣: العمل مع الأحداث (للمطورين)

### استيراد الدوال:

```javascript
import { 
  initializePlotsUI,
  handleAddPlot,
  addNewPlot,
  listenToPlots,
  getPlotsStats,
  getPlotsByCrop,
  updatePlot,
  deletePlotFromFirebase
} from './assets/js/firebase-plots.js';
```

### تهيئة الواجهة:

```javascript
// عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
  if (!localStorage.getItem('isLoggedIn')) {
    window.location.href = '../index.html';
    return;
  }
  
  initializePlotsUI();
});
```

### استدعاء دالة مباشرة:

```javascript
// إضافة قطعة برمجياً
const plotData = {
  name: "قطعة جديدة",
  crop: "قمح",
  area: 500,
  harvestDate: "2024-06-15",
  targetHumidity: 65
};

try {
  const plotId = await addNewPlot(plotData);
  console.log('✅ تم إضافة القطعة:', plotId);
} catch (error) {
  console.error('❌ خطأ:', error.message);
}
```

### الاستماع للتغييرات:

```javascript
// بدء الاستماع يدويًا
const unsubscribe = listenToPlots((plots) => {
  console.log('🔄 البيانات تحدثت:', plots);
  
  // عدّل الواجهة
  renderPlotsTable(plots);
});

// إيقاف الاستماع (اختياري)
// unsubscribe();
```

### البحث والإحصائيات:

```javascript
// الحصول على الإحصائيات
const stats = await getPlotsStats();
console.log('إجمالي القطع:', stats.totalCount);
console.log('المساحة الإجمالية:', stats.totalArea);
console.log('المحاصيل:', stats.crops);

// البحث عن محصول
const wheatPlots = await getPlotsByCrop('قمح');
console.log('قطع القمح:', wheatPlots);
```

---

## مثال 7️⃣: معالجة الأخطاء

### خطأ: المستخدم غير مسجل

```javascript
// الخطأ:
try {
  await addNewPlot(data);
} catch (error) {
  // error.message = "المستخدم غير مسجل"
}

// الحل:
const userId = localStorage.getItem('currentUser');
if (!userId) {
  alert('يرجى تسجيل الدخول أولاً');
  window.location.href = '../index.html';
  return;
}
```

### خطأ: بيانات ناقصة

```javascript
// الخطأ:
const plotData = {
  name: "قطعة",
  // حقول مفقودة
};

// الحل:
if (!plotData.name || !plotData.area || !plotData.crop) {
  alert('⚠️ يرجى ملء جميع الحقول المطلوبة');
  return;
}
```

### خطأ: الاتصال بـ Firebase

```javascript
// الخطأ:
try {
  const plots = await getAllPlots();
} catch (error) {
  // error من Firebase
}

// الحل:
const plots = await getAllPlots().catch(error => {
  console.error('❌ خطأ الاتصال:', error.message);
  return {}; // إرجاع كائن فارغ
});
```

---

## مثال 8️⃣: الاستخدام على موبايل

### الميزات:
- ✅ الأزرار كبيرة (سهل الضغط)
- ✅ النص واضح
- ✅ لا توجد جداول معقدة (تحول إلى بطاقات)
- ✅ البحث يعمل بسرعة

### اختبار على الموبايل:
1. افتح الموقع على هاتفك
2. سجل دخول: `admin@smartfarm.local`
3. اذهب إلى `/pages/plots.html`
4. حاول إضافة/تعديل/حذف قطع

### ما قد تلاحظ:
- الجدول يتحول إلى بطاقات
- الأزرار أكبر حجماً
- النص أسهل قراءة
- الأداء سريع

---

## مثال 9️⃣: حالات الاستخدام الشاملة

### يوم عمل عادي:

```
الصباح:
  1. فتح الموقع
  2. تسجيل دخول
  3. الذهاب لإدارة القطع
  4. رؤية الإحصائيات اليومية
  5. فحص القطع المراد رعايتها

منتصف النهار:
  1. إضافة قطعة جديدة
  2. تحديث بيانات قطعة (مثلاً تصحيح المساحة)
  3. البحث عن قطع قمح للري

المساء:
  1. حذف قطعة انتهت موسمها
  2. استعراض الإحصائيات النهائية
  3. التخطيط ليوم غد
```

### الفوائد التي تحصل عليها:
- 📊 صورة واضحة عن مزرعتك
- 🔄 تحديثات فورية
- 🔍 بحث سريع
- 📱 إمكانية الوصول من أي مكان
- ☁️ بيانات آمنة في السحابة

---

## مثال 🔟: إضافة حقول جديدة (للمطورين)

### تريد إضافة حقل "نوع التربة"

#### خطوة 1: تعديل النموذج (في plots.html)

```html
<div class="form-group">
  <label for="plotSoilType">نوع التربة</label>
  <select id="plotSoilType">
    <option value="">-- اختر --</option>
    <option value="رملية">رملية</option>
    <option value="طينية">طينية</option>
    <option value="ممزوجة">ممزوجة</option>
  </select>
</div>
```

#### خطوة 2: تعديل دالة الإضافة (في firebase-plots.js)

```javascript
async function handleAddPlot(e) {
  e.preventDefault();
  
  const plotData = {
    name: document.getElementById('plotName').value,
    crop: document.getElementById('plotCrop').value,
    area: document.getElementById('plotArea').value,
    soilType: document.getElementById('plotSoilType').value, // ✨ جديد
    targetHumidity: document.getElementById('plotTargetHumidity').value
  };
  
  await addNewPlot(plotData);
}
```

#### خطوة 3: عرض الحقل في الجدول

```javascript
function renderPlotsTable(plots) {
  let html = '';
  Object.entries(plots).forEach(([id, plot]) => {
    html += `
      <tr>
        <td>${plot.name}</td>
        <td>${plot.crop}</td>
        <td>${plot.soilType}</td> <!-- ✨ جديد -->
        <td>${plot.area}</td>
        <td>...</td>
      </tr>
    `;
  });
  // ...
}
```

#### النتيجة:
✅ حقل نوع التربة يظهر في النموذج
✅ البيانات تُحفظ في Firebase
✅ الحقل يظهر في الجدول

---

## 📋 ملخص الأمثلة

| المثال | الوصف |
|--------|-------|
| 1️⃣ | إضافة قطعة جديدة |
| 2️⃣ | تعديل قطعة موجودة |
| 3️⃣ | حذف قطعة |
| 4️⃣ | البحث عن محصول |
| 5️⃣ | مراقبة الإحصائيات |
| 6️⃣ | استخدام الدوال مباشرة |
| 7️⃣ | معالجة الأخطاء |
| 8️⃣ | الاستخدام على موبايل |
| 9️⃣ | حالات الاستخدام الشاملة |
| 🔟 | إضافة حقول جديدة |

---

**✨ هذه الأمثلة توضح كل ما تحتاجه للبدء الفوري! ✨**
