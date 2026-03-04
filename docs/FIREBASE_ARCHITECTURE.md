# نظام إدارة مياه الري الذكي - Firebase Architecture
## Smart Irrigation Management System - Architecture & Implementation Guide

---

## 📋 جدول المحتويات
1. [تحليل المشروع الحالي](#تحليل-المشروع-الحالي)
2. [بنية Firebase](#بنية-firebase)
3. [هيكل قاعدة البيانات](#هيكل-قاعدة-البيانات)
4. [الصفحات والوظائف](#الصفحات-والوظائف)
5. [تدفق البيانات](#تدفق-البيانات)
6. [أمثلة الأكواد](#أمثلة-الأكواد)
7. [تكامل ESP32](#تكامل-esp32)

---

## 🔍 تحليل المشروع الحالي

### البنية الموجودة
```
project/
├── index.html              ← صفحة تسجيل الدخول
├── assets/
│   ├── css/styles.css     ← جميع الأنماط (2172 سطر)
│   ├── js/script.js       ← جميع الوظائف (2236 سطر)
│   └── images/
├── pages/
│   ├── Home.html          ← الصفحة الرئيسية (Dashboard)
│   ├── admin.html         ← لوحة التحكم الرئيسية
│   ├── fertilizers.html   ← إدارة الأسمدة
│   └── reports.html       ← التقارير
└── config/package.json
```

### الحالة الحالية
- ✅ واجهة مستخدم كاملة بـ HTML5/CSS3/JavaScript
- ✅ نظام تسجيل دخول أساسي (localStorage)
- ✅ تخزين البيانات محلياً في localStorage
- ✅ واجهة RTL للغة العربية
- ✅ رسوم بيانية بـ Chart.js
- ❌ لا يوجد backend حقيقي
- ❌ لا يوجد اتصال مع أجهزة (IoT)
- ❌ البيانات تُفقد عند تحديث الصفحة

### الميزات الموجودة
- نظام إدارة القطع الزراعية
- التحكم في المضخات (تشغيل/إيقاف)
- أوضاع تشغيل (يدوي/تلقائي)
- إدارة الأسمدة والمبيدات
- عرض التقارير

---

## 🔥 بنية Firebase

### المتطلبات
```bash
Firebase Realtime Database
├── Authentication (Custom/Anonymous)
├── Realtime Database
└── (Optional) Cloud Storage للصور
```

### مسارات Firebase الرئيسية
```
firebase/
├── farms/                          ← البيانات الأساسية للمزارع
│   └── {farmId}/
│       ├── name: "مزرعة الأمل"
│       ├── location: "محافظة..."
│       ├── owner: "..."
│       ├── timezone: "Asia/Baghdad"
│       └── createdAt: timestamp
│
├── plots/                          ← القطع الزراعية
│   └── {farmId}/
│       └── {plotId}/
│           ├── name: "قطعة الأرز"
│           ├── cropType: "rice"
│           ├── area: 5.5              (بالهكتار)
│           ├── soilType: "loamy"
│           ├── pumpId: "pump_001"
│           ├── sensorId: "sensor_001"
│           ├── createdAt: timestamp
│           └── status: {
│               ├── pumpStatus: "on|off"
│               ├── soilMoisture: 65
│               ├── lastUpdated: timestamp
│               └── irrigationMode: "manual|auto"
│           }
│
├── irrigation/                     ← بيانات الري
│   └── {farmId}/
│       ├── settings: {
│       │   ├── minMoistureThreshold: 40      (النسبة الدنيا)
│       │   ├── maxMoistureThreshold: 80      (النسبة العليا)
│       │   ├── irrigationDuration: 30        (بالدقائق)
│       │   └── checkInterval: 60             (بالثواني)
│       }
│       └── logs/
│           └── {logId}: {
│               ├── plotId: "plot_001"
│               ├── action: "pump_on|pump_off|mode_change"
│               ├── previousValue: "off"
│               ├── newValue: "on"
│               ├── reason: "manual|auto_threshold|manual_override"
│               ├── soilMoisture: 35
│               ├── duration: 1800              (بالثواني، إذا كان pump_off)
│               └── timestamp: firebase.database.ServerValue.TIMESTAMP
│           }
│
├── sensors/                        ← بيانات الحساسات
│   └── {farmId}/
│       └── {sensorId}/
│           ├── name: "حساس الرطوبة 1"
│           ├── plotId: "plot_001"
│           ├── deviceId: "ESP32_001"
│           ├── lastReading: {
│           │   ├── moisture: 65
│           │   ├── temperature: 28
│           │   ├── humidity: 55
│           │   ├── timestamp: firebase.database.ServerValue.TIMESTAMP
│           │   └── signal: "RSSI_-50"
│           }
│           └── readings/               (آخر 100 قراءة)
│               └── {readingId}: {
│                   ├── moisture: 65
│                   ├── temperature: 28
│                   ├── humidity: 55
│                   └── timestamp: timestamp
│               }
│
├── pumps/                          ← بيانات المضخات
│   └── {farmId}/
│       └── {pumpId}/
│           ├── name: "مضخة الري 1"
│           ├── plotId: "plot_001"
│           ├── deviceId: "ESP32_001"
│           ├── powerRating: 2              (كيلووات)
│           ├── flowRate: 50                (لتر/دقيقة)
│           ├── status: {
│           │   ├── state: "on|off"
│           │   ├── mode: "manual|auto"
│           │   ├── runningTime: 1800       (بالثواني)
│           │   ├── totalRunTime: 432000    (إجمالي - بالثواني)
│           │   ├── lastToggleTime: timestamp
│           │   ├── nextAutoCheck: timestamp
│           │   └── emergencyStop: false
│           }
│           └── commands/                  (أوامر من الويب)
│               └── {commandId}: {
│                   ├── action: "turn_on|turn_off|set_mode"
│                   ├── params: {}
│                   ├── issuedBy: "user_id"
│                   ├── issuedAt: timestamp
│                   ├── acknowledged: false
│                   ├── acknowledgedAt: null
│                   └── status: "pending|executed|failed"
│               }
│
├── users/                          ← بيانات المستخدمين
│   └── {userId}/
│       ├── email: "user@example.com"
│       ├── name: "محمد الفلاح"
│       ├── farmId: "farm_001"
│       ├── role: "admin|manager|viewer"
│       ├── phone: "+964..."
│       ├── createdAt: timestamp
│       └── lastLogin: timestamp
│
├── notifications/                  ← التنبيهات
│   └── {farmId}/
│       └── {notificationId}: {
│           ├── type: "sensor_critical|pump_error|auto_irrigation|manual_action"
│           ├── title: "تنبيه: رطوبة التربة منخفضة جداً"
│           ├── message: "قراءة الرطوبة: 15%"
│           ├── severity: "critical|warning|info"
│           ├── plotId: "plot_001"
│           ├── read: false
│           ├── createdAt: timestamp
│           └── expiresAt: timestamp
│
└── analytics/                      ← البيانات التحليلية
    └── {farmId}/
        └── daily/
            └── {date}/                 (YYYY-MM-DD)
                ├── totalWaterUsed: 450  (بالمتر المكعب)
                ├── averageMoisture: 62
                ├── pumpOnTime: 3600     (بالثواني)
                ├── irrigationEvents: 3
                └── timestamp: timestamp
```

---

## 📊 هيكل قاعدة البيانات بصيغة JSON

```json
{
  "farms": {
    "farm_001": {
      "name": "مزرعة الأمل",
      "location": "محافظة بغداد",
      "owner": "محمد الفلاح",
      "timezone": "Asia/Baghdad",
      "createdAt": 1706962800000
    }
  },
  "plots": {
    "farm_001": {
      "plot_001": {
        "name": "قطعة الأرز",
        "cropType": "rice",
        "area": 5.5,
        "soilType": "loamy",
        "pumpId": "pump_001",
        "sensorId": "sensor_001",
        "createdAt": 1706962800000,
        "status": {
          "pumpStatus": "off",
          "soilMoisture": 65,
          "lastUpdated": 1707049200000,
          "irrigationMode": "manual"
        }
      }
    }
  },
  "sensors": {
    "farm_001": {
      "sensor_001": {
        "name": "حساس الرطوبة 1",
        "plotId": "plot_001",
        "deviceId": "ESP32_001",
        "lastReading": {
          "moisture": 65,
          "temperature": 28,
          "humidity": 55,
          "timestamp": 1707049200000
        }
      }
    }
  },
  "pumps": {
    "farm_001": {
      "pump_001": {
        "name": "مضخة الري 1",
        "plotId": "plot_001",
        "deviceId": "ESP32_001",
        "powerRating": 2,
        "flowRate": 50,
        "status": {
          "state": "off",
          "mode": "manual",
          "runningTime": 0,
          "totalRunTime": 432000,
          "lastToggleTime": 1706962800000,
          "nextAutoCheck": 1707049200060,
          "emergencyStop": false
        }
      }
    }
  },
  "irrigation": {
    "farm_001": {
      "settings": {
        "minMoistureThreshold": 40,
        "maxMoistureThreshold": 80,
        "irrigationDuration": 30,
        "checkInterval": 60
      },
      "logs": {
        "log_001": {
          "plotId": "plot_001",
          "action": "pump_on",
          "reason": "manual",
          "soilMoisture": 35,
          "duration": 1800,
          "timestamp": 1706962800000
        }
      }
    }
  }
}
```

---

## 📱 الصفحات والوظائف

### 1️⃣ صفحة تسجيل الدخول (index.html)
**الوظيفة:** مصادقة المستخدم

**العناصر:**
- حقل اسم المستخدم/البريد الإلكتروني
- حقل كلمة المرور
- زر تسجيل الدخول
- خيار "تذكرني"
- رابط نسيان كلمة المرور (اختياري)

**التفاعلات مع Firebase:**
```javascript
// استيقبال البيانات من Firebase Authentication
firebase.auth().signInWithEmailAndPassword(email, password)
  .then((userCredential) => {
    // حفظ بيانات المستخدم
    // إعادة التوجيه إلى الصفحة الرئيسية
  })
  .catch((error) => {
    // عرض رسالة خطأ
  });
```

---

### 2️⃣ الصفحة الرئيسية - Dashboard (pages/Home.html)
**الوظيفة:** عرض حالة النظام بالكامل في الوقت الفعلي

**الأقسام:**

#### أ) بطاقات المعلومات السريعة
```
┌─────────────────────────────────────────────┐
│  📊 الحالة العامة للنظام                  │
├─────────────────────────────────────────────┤
│ ┌─────────────┐  ┌─────────────┐           │
│ │ 💧 الرطوبة  │  │ 🌡️ الحرارة  │           │
│ │   65 %      │  │   28 °C     │           │
│ └─────────────┘  └─────────────┘           │
│                                             │
│ ┌─────────────┐  ┌─────────────┐           │
│ │ 🚰 المضخة   │  │ ⚙️ الوضع    │           │
│ │   مشغلة     │  │  يدوي       │           │
│ └─────────────┘  └─────────────┘           │
└─────────────────────────────────────────────┘
```

**الزر والعناصر التفاعلية:**
- عرض حالة المضخة (تشغيل/إيقاف) بلون مختلف
- عرض وضع التشغيل (يدوي/تلقائي)
- عرض قراءة رطوبة التربة الحالية
- شاشة حية تتحدث كل 5 ثوان

#### ب) كارت القطع الزراعية
```
┌────────────────────────────────┐
│ 🌾 قطعة الأرز                 │
├────────────────────────────────┤
│ الرطوبة:     65%  [████░░░░]   │
│ الحرارة:     28°C              │
│ المضخة:      مشغلة (15 دقيقة)  │
│ الوضع:       يدوي              │
├────────────────────────────────┤
│ [تشغيل] [إيقاف] [إعدادات]    │
└────────────────────────────────┘
```

**الأزرار:**
- 🔴 **تشغيل المضخة**: `controlPump('on')`
- 🟢 **إيقاف المضخة**: `controlPump('off')`
- ⚙️ **الإعدادات**: فتح modal الإعدادات

#### ج) عرض السجلات الحية
- آخر 10 عمليات على النظام
- التحديث في الوقت الفعلي

**الاستماع من Firebase:**
```javascript
// الاستماع إلى تغييرات حالة المضخة
firebase.database().ref(`pumps/farm_001/pump_001/status`)
  .on('value', (snapshot) => {
    updatePumpStatusDisplay(snapshot.val());
  });

// الاستماع إلى قراءات الحساسات
firebase.database().ref(`sensors/farm_001/sensor_001/lastReading`)
  .on('value', (snapshot) => {
    updateSensorDisplay(snapshot.val());
  });
```

---

### 3️⃣ صفحة الإعدادات (pages/admin.html)
**الوظيفة:** إدارة الإعدادات والتحكم المتقدم

**التبويبات:**

#### 📋 التبويب 1: إدارة القطع الزراعية
```
┌─────────────────────────────────────────┐
│ قطع زراعية                              │
├─────────────────────────────────────────┤
│ قطعة الأرز          [تعديل] [حذف]      │
│ قطعة القمح          [تعديل] [حذف]      │
│ قطعة التمر          [تعديل] [حذف]      │
│                                         │
│ [+ إضافة قطعة جديدة]                   │
└─────────────────────────────────────────┘
```

**الأزرار:**
- ✏️ تعديل القطعة
- 🗑️ حذف القطعة
- ➕ إضافة قطعة جديدة

**الحقول:**
- اسم القطعة
- نوع المحصول
- مساحة الأرض
- نوع التربة
- معرف المضخة
- معرف الحساس

#### 📊 التبويب 2: إعدادات الري
```
┌──────────────────────────────────────┐
│ إعدادات نظام الري                   │
├──────────────────────────────────────┤
│                                      │
│ الحد الأدنى للرطوبة:                │
│ [40 ▲▼]  %                          │
│                                      │
│ الحد الأقصى للرطوبة:                │
│ [80 ▲▼]  %                          │
│                                      │
│ مدة الري التلقائي:                  │
│ [30 ▲▼]  دقيقة                      │
│                                      │
│ فترة الفحص:                         │
│ [60 ▲▼]  ثانية                      │
│                                      │
│ [💾 حفظ الإعدادات]                   │
└──────────────────────────────────────┘
```

**الحقول:**
- `minMoistureThreshold`: 30-60 %
- `maxMoistureThreshold`: 70-90 %
- `irrigationDuration`: 10-120 دقيقة
- `checkInterval`: 30-300 ثانية

#### ⚙️ التبويب 3: إدارة الأجهزة
```
┌──────────────────────────────────────┐
│ الأجهزة المتصلة (Devices)           │
├──────────────────────────────────────┤
│                                      │
│ ESP32_001                            │
│ 🟢 متصل | آخر اتصال: 5 ثوان        │
│ [إعدادات] [اختبار] [فصل]           │
│                                      │
│ ESP32_002                            │
│ 🔴 غير متصل | آخر اتصال: ساعة واحدة │
│ [إعدادات] [اختبار] [فصل]           │
│                                      │
│ [➕ إضافة جهاز جديد]                │
└──────────────────────────────────────┘
```

---

### 4️⃣ صفحة السجلات (pages/reports.html)
**الوظيفة:** عرض سجل التشغيل والتحليلات

#### أ) جدول السجلات
```
┌──────────┬─────────┬──────────┬──────────┬────────────┐
│ التاريخ  │ الوقت   │ الحدث    │ الرطوبة  │ المدة      │
├──────────┼─────────┼──────────┼──────────┼────────────┤
│ 5/2/2026 │ 14:30   │ تشغيل    │ 35%      │ -          │
│ 5/2/2026 │ 14:45   │ إيقاف    │ 68%      │ 15 دقيقة   │
│ 5/2/2026 │ 15:00   │ تشغيل    │ 42%      │ -          │
│ 5/2/2026 │ 15:22   │ إيقاف    │ 75%      │ 22 دقيقة   │
└──────────┴─────────┴──────────┴──────────┴────────────┘
```

#### ب) الفلاتر والبحث
- 🔍 بحث حر
- 📅 تصفية حسب التاريخ
- 🌾 تصفية حسب القطعة الزراعية
- 📊 تصفية حسب نوع الحدث

#### ج) الرسوم البيانية
- 📈 مخطط الرطوبة على مدار الساعات
- 📊 إجمالي وقت التشغيل اليومي
- 📉 استهلاك المياه
- 🔄 عدد دورات الري

**الاستماع من Firebase:**
```javascript
// جلب السجلات
firebase.database().ref(`irrigation/farm_001/logs`)
  .orderByChild('timestamp')
  .limitToLast(100)
  .on('value', (snapshot) => {
    renderLogsTable(snapshot.val());
  });
```

---

### 5️⃣ صفحة إدارة الأسمدة (pages/fertilizers.html)
**الوظيفة:** تسجيل وإدارة جدول الأسمدة والمبيدات

```
┌──────────────────────────────────────┐
│ جدول الأسمدة والمبيدات               │
├──────────────────────────────────────┤
│ اسم السماد | القطعة | التاريخ | ...  │
├──────────────────────────────────────┤
│ سماد اليوريا | أرز | 1/2/2026       │
│ سماد الفوسفات | قمح | 2/2/2026      │
│                                      │
│ [➕ إضافة سجل جديد]                 │
└──────────────────────────────────────┘
```

---

## 🔄 تدفق البيانات

### السيناريو 1: التحكم اليدوي في المضخة
```
1. المستخدم يضغط زر "تشغيل المضخة"
   ↓
2. الواجهة تكتب أمر في:
   pumps/farm_001/pump_001/commands/{commandId}
   {
     "action": "turn_on",
     "issuedBy": "user_123",
     "issuedAt": timestamp,
     "acknowledged": false,
     "status": "pending"
   }
   ↓
3. ESP32 يستمع إلى:
   pumps/farm_001/pump_001/commands
   ↓
4. ESP32 ينفذ الأمر (تشغيل المضخة الفعلية)
   ↓
5. ESP32 يحدث حالة المضخة:
   pumps/farm_001/pump_001/status
   {
     "state": "on",
     "lastToggleTime": timestamp,
     ...
   }
   ↓
6. ESP32 يحدث الأمر:
   pumps/farm_001/pump_001/commands/{commandId}
   {
     "acknowledged": true,
     "acknowledgedAt": timestamp,
     "status": "executed"
   }
   ↓
7. الواجهة تستمع إلى التحديثات وتحدث الشاشة
```

### السيناريو 2: التحكم التلقائي (Auto Mode)
```
1. المستخدم يفعل وضع "تلقائي" Auto Mode
   ↓
2. الواجهة تحدث:
   pumps/farm_001/pump_001/status/mode = "auto"
   ↓
3. ESP32 يقرأ تحديثات الحساس كل 60 ثانية
   ↓
4. إذا كانت الرطوبة < 40%:
   - ESP32 يكتب أمر تشغيل تلقائي
   pumps/farm_001/pump_001/commands/{commandId}
   {
     "action": "turn_on",
     "reason": "auto_threshold"
   }
   ↓
5. ESP32 يشغل المضخة
   ↓
6. ESP32 يستمر في قراءة الحساس
   ↓
7. عندما تصل الرطوبة إلى 80%:
   - ESP32 يكتب أمر إيقاف تلقائي
   ↓
8. تسجيل كل الأحداث في:
   irrigation/farm_001/logs
```

### السيناريو 3: قراءة الحساسات
```
ESP32 (كل 60 ثانية):
  ↓
1. قراءة حساس الرطوبة/الحرارة/الرطوبة النسبية
  ↓
2. الكتابة في:
   sensors/farm_001/sensor_001/lastReading
   {
     "moisture": 65,
     "temperature": 28,
     "humidity": 55,
     "timestamp": serverValue.TIMESTAMP
   }
  ↓
3. إضافة القراءة في السجل:
   sensors/farm_001/sensor_001/readings/{readingId}
  ↓
4. الواجهة تستمع إلى:
   sensors/farm_001/sensor_001/lastReading
  ↓
5. تحديث الشاشة بالبيانات الحية
```

---

## 💻 أمثلة الأكواds

### أولاً: تهيئة Firebase

```javascript
// firebase-init.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "your-app.firebaseapp.com",
  databaseURL: "https://your-app.firebaseio.com",
  projectId: "your-project-id",
  storageBucket: "your-app.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID"
};

// تهيئة Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const auth = getAuth(app);

export { database, auth, app };
```

### ثانياً: نظام تسجيل الدخول

```javascript
// auth.js
import { signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";
import { auth, database } from "./firebase-init.js";
import { ref, get, child } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";

let currentUser = null;
let currentFarmId = null;

async function handleLoginFB(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    currentUser = userCredential.user;
    
    // الحصول على بيانات المستخدم والمزرعة
    const userRef = ref(database, `users/${currentUser.uid}`);
    const snapshot = await get(userRef);
    const userData = snapshot.val();
    
    currentFarmId = userData.farmId;
    
    // حفظ البيانات محلياً
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('currentUser', JSON.stringify({
      uid: currentUser.uid,
      email: currentUser.email,
      name: userData.name,
      farmId: currentFarmId,
      role: userData.role
    }));
    
    // إعادة التوجيه
    window.location.href = 'pages/Home.html';
    return { success: true };
  } catch (error) {
    console.error("خطأ في تسجيل الدخول:", error);
    Swal.fire({
      icon: 'error',
      title: 'خطأ في التسجيل',
      text: error.message
    });
    return { success: false, error: error.message };
  }
}

async function handleLogoutFB() {
  try {
    await signOut(auth);
    currentUser = null;
    currentFarmId = null;
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('currentUser');
    window.location.href = '../index.html';
  } catch (error) {
    console.error("خطأ في تسجيل الخروج:", error);
  }
}

export { handleLoginFB, handleLogoutFB, currentUser, currentFarmId };
```

### ثالثاً: التحكم في المضخة

```javascript
// pump-control.js
import { database } from "./firebase-init.js";
import { ref, set, push, get, child, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";
import { currentUser, currentFarmId } from "./auth.js";

// تشغيل المضخة
async function turnOnPump(pumpId, reason = "manual") {
  try {
    const commandId = Date.now().toString();
    const commandRef = ref(database, `pumps/${currentFarmId}/${pumpId}/commands/${commandId}`);
    
    await set(commandRef, {
      action: "turn_on",
      reason: reason,
      issuedBy: currentUser.uid,
      issuedAt: serverTimestamp(),
      acknowledged: false,
      status: "pending"
    });
    
    // إضافة إلى السجل
    const logRef = ref(database, `irrigation/${currentFarmId}/logs/${commandId}`);
    await set(logRef, {
      action: "pump_on",
      pumpId: pumpId,
      reason: reason,
      issuedBy: currentUser.uid,
      timestamp: serverTimestamp()
    });
    
    Swal.fire({
      icon: 'success',
      title: 'تم إرسال الأمر',
      text: 'تم إرسال أمر تشغيل المضخة',
      toast: true,
      position: 'bottom-end'
    });
    
    return { success: true };
  } catch (error) {
    console.error("خطأ في تشغيل المضخة:", error);
    Swal.fire({
      icon: 'error',
      title: 'خطأ',
      text: 'فشل إرسال الأمر'
    });
    return { success: false };
  }
}

// إيقاف المضخة
async function turnOffPump(pumpId, reason = "manual", duration = 0) {
  try {
    const commandId = Date.now().toString();
    const commandRef = ref(database, `pumps/${currentFarmId}/${pumpId}/commands/${commandId}`);
    
    await set(commandRef, {
      action: "turn_off",
      reason: reason,
      duration: duration,  // بالثواني
      issuedBy: currentUser.uid,
      issuedAt: serverTimestamp(),
      acknowledged: false,
      status: "pending"
    });
    
    // إضافة إلى السجل
    const logRef = ref(database, `irrigation/${currentFarmId}/logs/${commandId}`);
    await set(logRef, {
      action: "pump_off",
      pumpId: pumpId,
      reason: reason,
      duration: duration,
      issuedBy: currentUser.uid,
      timestamp: serverTimestamp()
    });
    
    return { success: true };
  } catch (error) {
    console.error("خطأ في إيقاف المضخة:", error);
    return { success: false };
  }
}

// تغيير وضع التشغيل
async function setPumpMode(pumpId, mode) {
  try {
    const statusRef = ref(database, `pumps/${currentFarmId}/${pumpId}/status/mode`);
    await set(statusRef, mode); // "manual" أو "auto"
    
    // تسجيل التغيير
    const logRef = ref(database, `irrigation/${currentFarmId}/logs/${Date.now().toString()}`);
    await set(logRef, {
      action: "mode_change",
      pumpId: pumpId,
      previousValue: "manual",
      newValue: mode,
      issuedBy: currentUser.uid,
      timestamp: serverTimestamp()
    });
    
    return { success: true };
  } catch (error) {
    console.error("خطأ في تغيير الوضع:", error);
    return { success: false };
  }
}

// الاستماع إلى حالة المضخة
function listenToPumpStatus(pumpId, callback) {
  const statusRef = ref(database, `pumps/${currentFarmId}/${pumpId}/status`);
  
  return database.ref(statusRef).on('value', (snapshot) => {
    const data = snapshot.val();
    callback(data);
  });
}

export { turnOnPump, turnOffPump, setPumpMode, listenToPumpStatus };
```

### رابعاً: قراءة الحساسات

```javascript
// sensor-reading.js
import { database } from "./firebase-init.js";
import { ref, onValue, get, child, limitToLast, query, orderByChild } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";
import { currentFarmId } from "./auth.js";

// الاستماع إلى آخر قراءة من الحساس
function listenToSensorReading(sensorId, callback) {
  const lastReadingRef = ref(database, `sensors/${currentFarmId}/${sensorId}/lastReading`);
  
  return onValue(lastReadingRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      callback({
        moisture: data.moisture,
        temperature: data.temperature,
        humidity: data.humidity,
        timestamp: new Date(data.timestamp)
      });
    }
  });
}

// جلب سجل القراءات (آخر 100 قراءة)
async function getSensorReadingHistory(sensorId, limit = 100) {
  try {
    const readingsRef = ref(database, `sensors/${currentFarmId}/${sensorId}/readings`);
    const q = query(
      readingsRef,
      orderByChild('timestamp'),
      limitToLast(limit)
    );
    
    const snapshot = await get(child(ref(database), q.toString()));
    return snapshot.val() || {};
  } catch (error) {
    console.error("خطأ في جلب السجلات:", error);
    return {};
  }
}

// عرض الحساسات على الخريطة
function displaySensorsOnDashboard(sensors) {
  const container = document.getElementById('sensorsContainer');
  container.innerHTML = '';
  
  sensors.forEach(sensor => {
    const card = document.createElement('div');
    card.className = 'sensor-card';
    card.innerHTML = `
      <div class="sensor-header">
        <h3>${sensor.name}</h3>
        <span class="sensor-status ${sensor.lastReading?.timestamp > Date.now() - 60000 ? 'online' : 'offline'}">
          ${sensor.lastReading?.timestamp > Date.now() - 60000 ? '🟢 متصل' : '🔴 غير متصل'}
        </span>
      </div>
      <div class="sensor-readings">
        <p>💧 الرطوبة: <strong>${sensor.lastReading?.moisture || 0}%</strong></p>
        <p>🌡️ الحرارة: <strong>${sensor.lastReading?.temperature || 0}°C</strong></p>
        <p>💨 الرطوبة النسبية: <strong>${sensor.lastReading?.humidity || 0}%</strong></p>
      </div>
      <div class="sensor-chart">
        <canvas id="chart-${sensor.id}"></canvas>
      </div>
    `;
    container.appendChild(card);
  });
}

export { listenToSensorReading, getSensorReadingHistory, displaySensorsOnDashboard };
```

### خامساً: إدارة الإعدادات

```javascript
// irrigation-settings.js
import { database } from "./firebase-init.js";
import { ref, set, get, child } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";
import { currentFarmId } from "./auth.js";

// جلب الإعدادات الحالية
async function getIrrigationSettings() {
  try {
    const settingsRef = ref(database, `irrigation/${currentFarmId}/settings`);
    const snapshot = await get(settingsRef);
    
    if (snapshot.exists()) {
      return snapshot.val();
    } else {
      // الإعدادات الافتراضية
      return {
        minMoistureThreshold: 40,
        maxMoistureThreshold: 80,
        irrigationDuration: 30,
        checkInterval: 60
      };
    }
  } catch (error) {
    console.error("خطأ في جلب الإعدادات:", error);
    return null;
  }
}

// حفظ الإعدادات الجديدة
async function updateIrrigationSettings(settings) {
  try {
    const settingsRef = ref(database, `irrigation/${currentFarmId}/settings`);
    await set(settingsRef, settings);
    
    Swal.fire({
      icon: 'success',
      title: 'تم الحفظ',
      text: 'تم حفظ الإعدادات بنجاح',
      toast: true
    });
    
    return { success: true };
  } catch (error) {
    console.error("خطأ في حفظ الإعدادات:", error);
    Swal.fire({
      icon: 'error',
      title: 'خطأ',
      text: 'فشل حفظ الإعدادات'
    });
    return { success: false };
  }
}

// الاستماع إلى تغييرات الإعدادات
function listenToSettingsChanges(callback) {
  const settingsRef = ref(database, `irrigation/${currentFarmId}/settings`);
  
  return onValue(settingsRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.val());
    }
  });
}

export { getIrrigationSettings, updateIrrigationSettings, listenToSettingsChanges };
```

### سادساً: عرض السجلات والتقارير

```javascript
// reports.js
import { database } from "./firebase-init.js";
import { ref, query, orderByChild, limitToLast, onValue } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";
import { currentFarmId } from "./auth.js";

// الاستماع إلى السجلات
function listenToIrrigationLogs(callback, limit = 100) {
  const logsRef = ref(database, `irrigation/${currentFarmId}/logs`);
  const q = query(
    logsRef,
    orderByChild('timestamp'),
    limitToLast(limit)
  );
  
  return onValue(q, (snapshot) => {
    const logs = [];
    snapshot.forEach((child) => {
      logs.push({
        id: child.key,
        ...child.val()
      });
    });
    
    // ترتيب من الأحدث إلى الأقدم
    logs.reverse();
    callback(logs);
  });
}

// عرض السجلات في جدول
function displayLogsTable(logs) {
  const tbody = document.getElementById('logsTableBody');
  tbody.innerHTML = '';
  
  const actionMap = {
    'pump_on': '🟢 تشغيل',
    'pump_off': '🔴 إيقاف',
    'mode_change': '⚙️ تغيير الوضع'
  };
  
  logs.forEach(log => {
    const row = document.createElement('tr');
    const date = new Date(log.timestamp).toLocaleString('ar-IQ');
    
    row.innerHTML = `
      <td>${date}</td>
      <td>${log.plotId || log.pumpId}</td>
      <td>${actionMap[log.action] || log.action}</td>
      <td>${log.reason === 'manual' ? '👤 يدوي' : '🤖 تلقائي'}</td>
      <td>${log.duration ? (log.duration / 60).toFixed(0) + ' دقيقة' : '-'}</td>
    `;
    
    tbody.appendChild(row);
  });
}

// رسم مخطط الرطوبة
function drawMoistureChart(logs) {
  const ctx = document.getElementById('moistureChart').getContext('2d');
  const timestamps = logs.map(log => new Date(log.timestamp).toLocaleTimeString('ar-IQ'));
  const moistureValues = logs.map(log => log.soilMoisture || 0);
  
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: timestamps,
      datasets: [{
        label: 'نسبة الرطوبة (%)',
        data: moistureValues,
        borderColor: '#4CAF50',
        backgroundColor: 'rgba(76, 175, 80, 0.1)',
        tension: 0.4,
        fill: true
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: 'مخطط الرطوبة على مدار الوقت'
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 100
        }
      }
    }
  });
}

export { listenToIrrigationLogs, displayLogsTable, drawMoistureChart };
```

---

## 🔌 تكامل ESP32

### معلومات الجهاز
- **المعالج:** ESP32 (WiFi + Bluetooth)
- **الجهد:** 3.3V
- **الذاكرة:** 520 KB RAM
- **المنافذ:** GPIO 36+، SPI، I2C، Serial

### الحساسات المطلوبة
```
┌─────────────────────────────────────┐
│ ESP32 PIN Configuration             │
├─────────────────────────────────────┤
│ Soil Moisture: GPIO 34 (ADC)        │
│ Temperature: GPIO 35 (ADC)          │
│ Pump Relay: GPIO 26 (Digital Out)   │
│ WiFi: Built-in                      │
│ Power: 5V USB or Battery            │
└─────────────────────────────────────┘
```

### كود ESP32 (Arduino)

```cpp
// ESP32_Irrigation_Controller.ino
#include <WiFi.h>
#include <FirebaseESP32.h>

// Firebase Configuration
#define FIREBASE_HOST "your-project.firebaseio.com"
#define FIREBASE_AUTH "your-database-secret"

// WiFi Configuration
#define WIFI_SSID "your-wifi-ssid"
#define WIFI_PASSWORD "your-wifi-password"

// Pin Definitions
#define MOISTURE_PIN 34      // ADC0
#define TEMPERATURE_PIN 35   // ADC1
#define PUMP_RELAY_PIN 26    // Digital Output

// Firebase Objects
FirebaseData firebaseData;
FirebaseAuth auth;
FirebaseConfig config;

// Variables
String deviceId = "ESP32_001";
String farmId = "farm_001";
String sensorId = "sensor_001";
String pumpId = "pump_001";

unsigned long lastReadingTime = 0;
unsigned long lastCheckTime = 0;
unsigned long checkInterval = 60000;  // 60 ثانية
bool pumpState = false;
bool autoMode = false;

// Function: قراءة الرطوبة
int readMoistureLevel() {
  int rawValue = analogRead(MOISTURE_PIN);
  // تحويل إلى نسبة مئوية
  // (يعتمد على معايرة الحساس الخاص بك)
  int moisturePercent = map(rawValue, 4095, 0, 0, 100);
  return constrain(moisturePercent, 0, 100);
}

// Function: قراءة الحرارة
float readTemperature() {
  int rawValue = analogRead(TEMPERATURE_PIN);
  // تحويل إلى درجة مئوية (مثال)
  float voltage = (rawValue / 4095.0) * 3.3;
  float temperature = (voltage - 0.5) * 100;
  return temperature;
}

// Function: التحكم في المضخة
void controlPump(bool state) {
  digitalWrite(PUMP_RELAY_PIN, state ? HIGH : LOW);
  pumpState = state;
  
  // تحديث الحالة في Firebase
  String path = "pumps/" + farmId + "/" + pumpId + "/status";
  Firebase.setInt(firebaseData, path + "/state", state ? 1 : 0);
  Firebase.setInt(firebaseData, path + "/lastToggleTime", millis());
}

// Function: قراءة الأوامر من Firebase
void checkForCommands() {
  String path = "pumps/" + farmId + "/" + pumpId + "/commands";
  
  if (Firebase.getJSON(firebaseData, path)) {
    FirebaseJsonArray arr = firebaseData.jsonArray();
    
    for (size_t i = 0; i < arr.size(); i++) {
      FirebaseJsonObject obj;
      arr.getObject(obj, i);
      
      String action = obj.getString("action");
      String status = obj.getString("status");
      
      if (status == "pending") {
        // تنفيذ الأمر
        if (action == "turn_on") {
          controlPump(true);
          Serial.println("✓ تشغيل المضخة");
        } else if (action == "turn_off") {
          controlPump(false);
          Serial.println("✓ إيقاف المضخة");
        }
        
        // تحديث حالة الأمر
        String commandPath = path + "/" + obj.getString("id");
        Firebase.setString(firebaseData, commandPath + "/status", "executed");
        Firebase.setInt(firebaseData, commandPath + "/acknowledgedAt", millis());
      }
    }
  }
}

// Function: قراءة الحساسات وتسجيلها
void readAndLogSensors() {
  int moisture = readMoistureLevel();
  float temperature = readTemperature();
  
  // تحديث آخر قراءة
  String lastReadingPath = "sensors/" + farmId + "/" + sensorId + "/lastReading";
  Firebase.setInt(firebaseData, lastReadingPath + "/moisture", moisture);
  Firebase.setFloat(firebaseData, lastReadingPath + "/temperature", temperature);
  Firebase.setInt(firebaseData, lastReadingPath + "/humidity", 55);  // Placeholder
  Firebase.setInt(firebaseData, lastReadingPath + "/timestamp", millis());
  
  // إضافة إلى السجل
  String readingId = String(millis());
  String readingPath = "sensors/" + farmId + "/" + sensorId + "/readings/" + readingId;
  Firebase.setInt(firebaseData, readingPath + "/moisture", moisture);
  Firebase.setFloat(firebaseData, readingPath + "/temperature", temperature);
  Firebase.setInt(firebaseData, readingPath + "/timestamp", millis());
  
  // إذا كان الوضع تلقائياً، تحقق من الرطوبة
  if (autoMode) {
    String settingsPath = "irrigation/" + farmId + "/settings";
    Firebase.getJSON(firebaseData, settingsPath);
    
    // (يمكن استخراج القيم المطلوبة من الاستجابة)
    int minThreshold = 40;  // قيمة افتراضية
    int maxThreshold = 80;
    
    if (moisture < minThreshold && !pumpState) {
      // تشغيل تلقائي
      Serial.println("🤖 تشغيل تلقائي - الرطوبة منخفضة جداً");
      controlPump(true);
    } else if (moisture > maxThreshold && pumpState) {
      // إيقاف تلقائي
      Serial.println("🤖 إيقاف تلقائي - الرطوبة كافية");
      controlPump(false);
    }
  }
}

// Function: الاتصال بـ WiFi
void connectToWiFi() {
  Serial.print("🔌 الاتصال بـ WiFi: ");
  Serial.println(WIFI_SSID);
  
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✓ تم الاتصال بـ WiFi");
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\n✗ فشل الاتصال بـ WiFi");
  }
}

// Function: تهيئة Firebase
void initializeFirebase() {
  config.database_url = FIREBASE_HOST;
  config.api_key = FIREBASE_AUTH;
  
  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);
  
  Serial.println("✓ تم تهيئة Firebase");
}

// Setup
void setup() {
  Serial.begin(115200);
  
  pinMode(PUMP_RELAY_PIN, OUTPUT);
  digitalWrite(PUMP_RELAY_PIN, LOW);  // إيقاف المضخة افتراضياً
  
  connectToWiFi();
  initializeFirebase();
  
  Serial.println("🚀 تم بدء نظام الري الذكي");
}

// Loop
void loop() {
  // قراءة الحساسات كل دقيقة
  if (millis() - lastReadingTime > 60000) {
    readAndLogSensors();
    lastReadingTime = millis();
    
    Serial.println("📊 تم قراءة الحساسات");
  }
  
  // التحقق من الأوامر
  if (millis() - lastCheckTime > 5000) {
    checkForCommands();
    lastCheckTime = millis();
  }
  
  delay(1000);  // تأخير صغير لتجنب استهلاك CPU
}
```

### مسارات البيانات لـ ESP32

```
قراءة البيانات:
  pumps/{farmId}/{pumpId}/commands    ← الاستماع للأوامر
  pumps/{farmId}/{pumpId}/status/mode ← قراءة الوضع (auto/manual)
  irrigation/{farmId}/settings        ← قراءة الإعدادات

كتابة البيانات:
  sensors/{farmId}/{sensorId}/lastReading/
  sensors/{farmId}/{sensorId}/readings/
  pumps/{farmId}/{pumpId}/status/
  pumps/{farmId}/{pumpId}/commands/{commandId}/status
```

---

## 📋 جدول تكامل الأنظمة

| المكون | الواجهة | Firebase | ESP32 |
|-------|--------|----------|-------|
| **قراءة الحساسات** | ← | ← | ✓ (مصدر) |
| **التحكم اليدوي** | ✓ (مصدر) | ← | ← |
| **التحكم التلقائي** | ← | ← | ✓ (منطق) |
| **السجلات** | ← | ✓ (التخزين) | → |
| **الإعدادات** | ✓ (التعديل) | ✓ (التخزين) | ← |
| **التنبيهات** | ← | ✓ (المنطق) | - |

---

## 🔐 أمان وحماية

### Security Rules لـ Firebase

```json
{
  "rules": {
    "farms": {
      "$farmId": {
        ".read": "root.child('users').child(auth.uid).child('farmId').val() == $farmId",
        ".write": "root.child('users').child(auth.uid).child('farmId').val() == $farmId"
      }
    },
    "plots": {
      "$farmId": {
        ".read": "root.child('users').child(auth.uid).child('farmId').val() == $farmId",
        ".write": "root.child('users').child(auth.uid).child('role').val() == 'admin'"
      }
    },
    "pumps": {
      "$farmId": {
        "commands": {
          ".write": "root.child('users').child(auth.uid).child('farmId').val() == $farmId"
        },
        "$pumpId": {
          "status": {
            ".read": "root.child('users').child(auth.uid).child('farmId').val() == $farmId",
            ".write": "auth.uid != null"
          }
        }
      }
    },
    "sensors": {
      "$farmId": {
        ".read": "root.child('users').child(auth.uid).child('farmId').val() == $farmId",
        ".write": "auth.uid != null"
      }
    }
  }
}
```

---

## 🛠️ خطوات التطبيق

### المرحلة 1: إعداد Firebase ✅
- [ ] إنشاء مشروع Firebase
- [ ] تفعيل Realtime Database
- [ ] تفعيل Authentication
- [ ] إعداد Security Rules

### المرحلة 2: تعديل الواجهة 🔧
- [ ] إضافة Firebase SDK إلى المشروع
- [ ] تطبيق نظام المصادقة
- [ ] ربط صفحة Home مع Firebase
- [ ] ربط صفحة Admin مع Firebase
- [ ] ربط صفحة Reports مع Firebase

### المرحلة 3: برمجة ESP32 📟
- [ ] إعداد بيئة Arduino IDE
- [ ] تثبيت مكتبات FirebaseESP32
- [ ] برمجة الحساسات والمضخات
- [ ] اختبار الاتصال بـ Firebase

### المرحلة 4: الاختبار والتطوير 🧪
- [ ] اختبار المصادقة
- [ ] اختبار التحكم اليدوي
- [ ] اختبار التحكم التلقائي
- [ ] اختبار السجلات والتقارير

---

## 📚 مراجع إضافية

- [Firebase Realtime Database](https://firebase.google.com/docs/database)
- [Firebase Authentication](https://firebase.google.com/docs/auth)
- [ESP32 Arduino Core](https://github.com/espressif/arduino-esp32)
- [FirebaseESP32 Library](https://github.com/mobizt/Firebase-ESP32)

---

**آخر تحديث:** 5 فبراير 2026
**النسخة:** 1.0.0
**الحالة:** جاهز للتطبيق
