# 🎯 كيفية الوصول إلى صفحة إدارة القطع

## 📍 الطريقة المباشرة

### الرابط الكامل:
```
http://localhost:8000/pages/plots.html
```

### خطوات الوصول:

1. **تشغيل الخادم:**
   ```bash
   cd c:\Users\ashra\OneDrive\Desktop\project
   python -m http.server 8000
   ```

2. **فتح المتصفح:**
   ```
   http://localhost:8000
   ```

3. **تسجيل الدخول:**
   ```
   البريد الإلكتروني: admin@smartfarm.local
   كلمة المرور: 1881724
   ```

4. **الوصول للصفحة:**
   ```
   http://localhost:8000/pages/plots.html
   ```

---

## 🔗 إضافة رابط في الملاحة

### في ملف dashboard.html أو الملاحة الرئيسية:

```html
<!-- أضف هذا الرابط في قائمة الملاحة -->
<div class="nav-item">
  <a href="plots.html">
    <i class="fas fa-seedling"></i> إدارة القطع
  </a>
</div>
```

### مثال كامل:

```html
<nav class="sidebar">
  <div class="nav-item">
    <a href="dashboard.html">
      <i class="fas fa-home"></i> الرئيسية
    </a>
  </div>
  
  <div class="nav-item">
    <a href="plots.html">  <!-- ← الرابط الجديد -->
      <i class="fas fa-seedling"></i> إدارة القطع
    </a>
  </div>
  
  <div class="nav-item">
    <a href="fertilizers.html">
      <i class="fas fa-leaf"></i> الأسمدة
    </a>
  </div>
  
  <div class="nav-item">
    <a href="reports.html">
      <i class="fas fa-chart-bar"></i> التقارير
    </a>
  </div>
</nav>
```

---

## 🧪 اختبار الصفحة

### بعد فتح الصفحة، يجب أن ترى:

1. ✅ **الرأس:** "🌾 إدارة القطع الزراعية"
2. ✅ **الإحصائيات:** 3 بطاقات (عدد القطع، المساحة، المحاصيل)
3. ✅ **زر الإضافة:** "➕ إضافة قطعة جديدة"
4. ✅ **حقل البحث:** "🔍 البحث عن قطع بالمحصول"
5. ✅ **جدول القطع:** مع أزرار التعديل والحذف

### اختبر الميزات:

```
✓ أضف قطعة جديدة
✓ عدّل قطعة موجودة
✓ احذف قطعة
✓ ابحث عن محصول
✓ راقب الإحصائيات
✓ تحقق من التحديث الفوري
```

---

## 💾 حفظ الرابط المرجعي

### في المتصفح:
1. اضغط Ctrl+D (أو Cmd+D على Mac)
2. احفظ الصفحة في المفضلة

### الرابط:
```
http://localhost:8000/pages/plots.html
```

---

## 📱 على الموبايل

1. **نفس الرابط يعمل:**
   ```
   http://127.0.0.1:8000/pages/plots.html
   ```

2. **أو عبر IP الجهاز:**
   ```
   http://[your-computer-ip]:8000/pages/plots.html
   ```

3. **لعرض IP جهازك:**
   ```bash
   ipconfig  (في Windows)
   ```

---

## 🔄 الانتقال من صفحة أخرى

### داخل جافاسكريبت:
```javascript
// الانتقال من أي صفحة
window.location.href = 'plots.html';

// أو من صفحة الرئيسية
window.location.href = '/pages/plots.html';
```

### في HTML:
```html
<a href="plots.html">اذهب لإدارة القطع</a>
```

---

## ❌ إذا لم تعمل الصفحة

### تحقق من:

1. **الخادم يعمل؟**
   ```bash
   # تحقق من الرسالة "Serving HTTP..."
   ```

2. **الرابط صحيح؟**
   ```
   http://localhost:8000/pages/plots.html
   ```

3. **تسجيل الدخول؟**
   ```
   localStorage.getItem('isLoggedIn')
   # يجب أن يعيد "true"
   ```

4. **الملف موجود؟**
   ```
   c:\Users\ashra\OneDrive\Desktop\project\pages\plots.html
   ```

5. **Console لا يعرض أخطاء؟**
   ```
   اضغط F12 واقرأ الأخطاء
   ```

---

## 🎯 نصائح مفيدة

### اختصار الرابط:
```
localhost:8000/pages/plots.html
```

### إنشاء قائمة اختيار سريعة:
```javascript
// في Console:
window.location.href = 'http://localhost:8000/pages/plots.html'
```

### الفتح في علامة تبويب جديدة:
```javascript
window.open('/pages/plots.html', '_blank')
```

---

## 📊 معلومات الملف

| المعلومة | القيمة |
|---------|--------|
| **المسار** | `pages/plots.html` |
| **الحجم** | 450 سطر |
| **الحالة** | ✅ جاهز |
| **الدعم** | جميع المتصفحات |
| **اللغة** | عربية RTL |

---

**✨ الصفحة جاهزة للاستخدام الفوري! ✨**
