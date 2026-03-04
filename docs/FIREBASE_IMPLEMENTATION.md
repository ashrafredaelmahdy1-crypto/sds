# نظام إدارة مياه الري الذكي - Firebase Implementation Guide
## دليل التطبيق العملي الشامل

---

## 📦 المتطلبات والتثبيت

### 1. الملفات المطلوب إضافتها

```
project/
├── assets/
│   └── js/
│       ├── firebase-config.js         ← تهيئة Firebase
│       ├── firebase-auth.js           ← نظام المصادقة
│       ├── firebase-pump-control.js   ← التحكم في المضخات
│       ├── firebase-sensor-reader.js  ← قراءة الحساسات
│       ├── firebase-settings.js       ← إدارة الإعدادات
│       ├── firebase-reports.js        ← التقارير والسجلات
│       └── firebase-notifications.js  ← النتبيهات
└── ...
```

### 2. إضافة مكتبات Firebase إلى index.html

```html
<!-- في القسم <head> -->
<script src="https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js"></script>
```

---

## 🔥 Step 1: تهيئة Firebase

### ملف: `firebase-config.js`

```javascript
// firebase-config.js
// تكوين Firebase الأساسي

// استيراد الدوال المطلوبة
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";

// تكوين Firebase (استبدل بقيم مشروعك الخاص)
const firebaseConfig = {
  apiKey: "AIzaSyDxxxxxxxxxxxxxxxxxxxxxxxxxxx",
  authDomain: "farm-hope-xxxxx.firebaseapp.com",
  databaseURL: "https://farm-hope-xxxxx.firebaseio.com",
  projectId: "farm-hope-xxxxx",
  storageBucket: "farm-hope-xxxxx.appspot.com",
  messagingSenderId: "xxxxxxxxxx",
  appId: "1:xxxxxxxxxx:web:xxxxxxxxxxxxxxxxxx",
  measurementId: "G-XXXXXXXXXXXX"
};

// تهيئة Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const auth = getAuth(app);

// متغيرات عامة
let currentUser = null;
let currentFarmId = null;
let currentUserRole = null;

// دالة للتحقق من الاتصال
async function testFirebaseConnection() {
  try {
    // محاولة قراءة بسيطة
    const ref = database.ref('_test_connection_');
    const snapshot = await ref.once('value');
    
    console.log('✓ تم الاتصال بـ Firebase بنجاح');
    return true;
  } catch (error) {
    console.error('✗ فشل الاتصال بـ Firebase:', error);
    Swal.fire({
      icon: 'error',
      title: 'خطأ في الاتصال',
      text: 'فشل الاتصال بقاعدة البيانات. تحقق من الإنترنت وإعدادات Firebase.'
    });
    return false;
  }
}

// تصدير
export { 
  app, 
  database, 
  auth, 
  currentUser, 
  currentFarmId, 
  currentUserRole,
  testFirebaseConnection 
};
```

---

## 🔐 Step 2: نظام المصادقة

### ملف: `firebase-auth.js`

```javascript
// firebase-auth.js
// نظام تسجيل الدخول والخروج

import { 
  signInWithEmailAndPassword, 
  signOut, 
  createUserWithEmailAndPassword,
  onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";

import { 
  ref, 
  get, 
  set, 
  child,
  serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";

import { auth, database } from "./firebase-config.js";

// متغيرات عامة للمستخدم
let currentUser = null;
let currentFarmId = null;
let currentUserRole = null;

/**
 * دالة تسجيل الدخول
 * @param {string} email - البريد الإلكتروني
 * @param {string} password - كلمة المرور
 * @returns {Promise<Object>} {success, user, farmId, error}
 */
async function loginUser(email, password) {
  try {
    // تسجيل الدخول مع Firebase
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // جلب بيانات المستخدم من قاعدة البيانات
    const userRef = ref(database, `users/${user.uid}`);
    const userSnapshot = await get(userRef);
    
    if (!userSnapshot.exists()) {
      throw new Error('بيانات المستخدم غير موجودة');
    }
    
    const userData = userSnapshot.val();
    
    // تحديث المتغيرات العامة
    currentUser = {
      uid: user.uid,
      email: user.email,
      name: userData.name,
      phone: userData.phone
    };
    
    currentFarmId = userData.farmId;
    currentUserRole = userData.role;
    
    // تحديث آخر وقت تسجيل دخول
    const now = new Date().toISOString();
    await set(ref(database, `users/${user.uid}/lastLogin`), now);
    
    // حفظ في localStorage للاستخدام اللاحق
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    localStorage.setItem('currentFarmId', currentFarmId);
    localStorage.setItem('currentUserRole', currentUserRole);
    
    Swal.fire({
      icon: 'success',
      title: 'تم تسجيل الدخول',
      text: `مرحباً ${userData.name}`,
      toast: true,
      position: 'bottom-end',
      timer: 3000
    });
    
    return { 
      success: true, 
      user: currentUser, 
      farmId: currentFarmId
    };
    
  } catch (error) {
    console.error('خطأ في تسجيل الدخول:', error);
    
    let errorMessage = 'فشل تسجيل الدخول';
    
    if (error.code === 'auth/user-not-found') {
      errorMessage = 'المستخدم غير موجود';
    } else if (error.code === 'auth/wrong-password') {
      errorMessage = 'كلمة المرور غير صحيحة';
    } else if (error.code === 'auth/too-many-requests') {
      errorMessage = 'محاولات كثيرة جداً. حاول لاحقاً';
    }
    
    Swal.fire({
      icon: 'error',
      title: 'خطأ',
      text: errorMessage
    });
    
    return { 
      success: false, 
      error: errorMessage 
    };
  }
}

/**
 * دالة تسجيل الخروج
 * @returns {Promise<Object>} {success}
 */
async function logoutUser() {
  try {
    await signOut(auth);
    
    // حذف المتغيرات العامة
    currentUser = null;
    currentFarmId = null;
    currentUserRole = null;
    
    // حذف من localStorage
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('currentFarmId');
    localStorage.removeItem('currentUserRole');
    
    Swal.fire({
      icon: 'success',
      title: 'تم تسجيل الخروج',
      toast: true,
      position: 'bottom-end',
      timer: 2000
    });
    
    // إعادة توجيه
    setTimeout(() => {
      window.location.href = '../index.html';
    }, 500);
    
    return { success: true };
    
  } catch (error) {
    console.error('خطأ في تسجيل الخروج:', error);
    return { success: false, error };
  }
}

/**
 * التحقق من حالة المصادقة
 * تُستدعى عند تحميل الصفحة
 */
function checkAuthStatus() {
  return new Promise((resolve) => {
    onAuthStateChanged(auth, async (user) => {
      if (user) {
        // هناك جلسة نشطة
        const isLoggedIn = localStorage.getItem('isLoggedIn');
        
        if (isLoggedIn) {
          // استرجاع من localStorage
          const userData = JSON.parse(localStorage.getItem('currentUser'));
          currentUser = userData;
          currentFarmId = localStorage.getItem('currentFarmId');
          currentUserRole = localStorage.getItem('currentUserRole');
          
          resolve({
            isAuthenticated: true,
            user: currentUser,
            farmId: currentFarmId,
            role: currentUserRole
          });
        } else {
          resolve({
            isAuthenticated: true,
            user: null,
            farmId: null
          });
        }
      } else {
        // لا توجد جلسة
        resolve({
          isAuthenticated: false,
          user: null,
          farmId: null
        });
      }
    });
  });
}

/**
 * التحقق من الصفحات المحمية
 * تُستدعى في بداية كل صفحة محمية
 */
async function verifyPageAccess() {
  const authStatus = await checkAuthStatus();
  
  if (!authStatus.isAuthenticated) {
    window.location.href = '../index.html';
    return false;
  }
  
  return true;
}

// تصدير
export { 
  loginUser, 
  logoutUser, 
  checkAuthStatus,
  verifyPageAccess,
  currentUser,
  currentFarmId,
  currentUserRole
};
```

---

## 💧 Step 3: التحكم في المضخات

### ملف: `firebase-pump-control.js`

```javascript
// firebase-pump-control.js
// التحكم في المضخات والأوامر

import { 
  ref, 
  set, 
  get, 
  update,
  serverTimestamp,
  push 
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";

import { database } from "./firebase-config.js";
import { currentUser, currentFarmId } from "./firebase-auth.js";

/**
 * تشغيل المضخة
 * @param {string} pumpId - معرف المضخة (مثل pump_001)
 * @param {string} reason - سبب التشغيل (manual / auto_threshold / manual_override)
 * @returns {Promise<Object>}
 */
async function turnOnPump(pumpId, reason = 'manual') {
  try {
    if (!currentFarmId || !currentUser) {
      throw new Error('بيانات المستخدم غير متوفرة');
    }
    
    const commandId = Date.now().toString();
    const commandData = {
      action: 'turn_on',
      reason: reason,
      issuedBy: currentUser.uid,
      issuedByName: currentUser.name,
      issuedAt: serverTimestamp(),
      acknowledged: false,
      status: 'pending'
    };
    
    // كتابة الأمر
    const commandRef = ref(database, `pumps/${currentFarmId}/${pumpId}/commands/${commandId}`);
    await set(commandRef, commandData);
    
    // تسجيل في السجل
    const logRef = ref(database, `irrigation/${currentFarmId}/logs/${commandId}`);
    await set(logRef, {
      action: 'pump_on',
      pumpId: pumpId,
      reason: reason,
      issuedBy: currentUser.uid,
      issuedByName: currentUser.name,
      timestamp: serverTimestamp()
    });
    
    console.log(`✓ تم تشغيل المضخة ${pumpId}`);
    
    return { success: true, commandId };
    
  } catch (error) {
    console.error('خطأ في تشغيل المضخة:', error);
    Swal.fire({
      icon: 'error',
      title: 'خطأ',
      text: 'فشل تشغيل المضخة'
    });
    return { success: false, error };
  }
}

/**
 * إيقاف المضخة
 * @param {string} pumpId - معرف المضخة
 * @param {string} reason - سبب الإيقاف
 * @param {number} duration - مدة التشغيل بالثواني
 * @returns {Promise<Object>}
 */
async function turnOffPump(pumpId, reason = 'manual', duration = 0) {
  try {
    if (!currentFarmId || !currentUser) {
      throw new Error('بيانات المستخدم غير متوفرة');
    }
    
    const commandId = Date.now().toString();
    const commandData = {
      action: 'turn_off',
      reason: reason,
      duration: duration,  // بالثواني
      issuedBy: currentUser.uid,
      issuedByName: currentUser.name,
      issuedAt: serverTimestamp(),
      acknowledged: false,
      status: 'pending'
    };
    
    // كتابة الأمر
    const commandRef = ref(database, `pumps/${currentFarmId}/${pumpId}/commands/${commandId}`);
    await set(commandRef, commandData);
    
    // تسجيل في السجل
    const logRef = ref(database, `irrigation/${currentFarmId}/logs/${commandId}`);
    await set(logRef, {
      action: 'pump_off',
      pumpId: pumpId,
      reason: reason,
      duration: duration,
      issuedBy: currentUser.uid,
      issuedByName: currentUser.name,
      timestamp: serverTimestamp()
    });
    
    console.log(`✓ تم إيقاف المضخة ${pumpId}`);
    
    return { success: true, commandId };
    
  } catch (error) {
    console.error('خطأ في إيقاف المضخة:', error);
    Swal.fire({
      icon: 'error',
      title: 'خطأ',
      text: 'فشل إيقاف المضخة'
    });
    return { success: false, error };
  }
}

/**
 * تغيير وضع التشغيل
 * @param {string} pumpId - معرف المضخة
 * @param {string} mode - الوضع (manual / auto)
 * @returns {Promise<Object>}
 */
async function setPumpMode(pumpId, mode) {
  try {
    if (!currentFarmId) {
      throw new Error('معرف المزرعة غير متوفر');
    }
    
    if (!['manual', 'auto'].includes(mode)) {
      throw new Error('وضع غير صحيح');
    }
    
    // تحديث الوضع
    const modeRef = ref(database, `pumps/${currentFarmId}/${pumpId}/status/mode`);
    await set(modeRef, mode);
    
    // تسجيل التغيير
    const logRef = ref(database, `irrigation/${currentFarmId}/logs/${Date.now().toString()}`);
    await set(logRef, {
      action: 'mode_change',
      pumpId: pumpId,
      newValue: mode,
      issuedBy: currentUser.uid,
      timestamp: serverTimestamp()
    });
    
    const modeText = mode === 'manual' ? 'يدوي' : 'تلقائي';
    console.log(`✓ تم تغيير الوضع إلى ${modeText}`);
    
    return { success: true };
    
  } catch (error) {
    console.error('خطأ في تغيير الوضع:', error);
    Swal.fire({
      icon: 'error',
      title: 'خطأ',
      text: 'فشل تغيير الوضع'
    });
    return { success: false, error };
  }
}

/**
 * الاستماع إلى حالة المضخة في الوقت الفعلي
 * @param {string} pumpId - معرف المضخة
 * @param {Function} callback - الدالة التي تُستدعى عند التحديث
 * @returns {Function} دالة لإلغاء الاستماع
 */
function listenToPumpStatus(pumpId, callback) {
  try {
    if (!currentFarmId) {
      console.error('معرف المزرعة غير متوفر');
      return () => {};
    }
    
    const statusRef = ref(database, `pumps/${currentFarmId}/${pumpId}/status`);
    
    const unsubscribe = database.ref(statusRef).on('value', (snapshot) => {
      if (snapshot.exists()) {
        const statusData = snapshot.val();
        callback({
          success: true,
          data: statusData
        });
      }
    });
    
    return unsubscribe;
    
  } catch (error) {
    console.error('خطأ في الاستماع إلى حالة المضخة:', error);
    return () => {};
  }
}

/**
 * الحصول على حالة المضخة الحالية
 * @param {string} pumpId - معرف المضخة
 * @returns {Promise<Object>}
 */
async function getPumpStatus(pumpId) {
  try {
    if (!currentFarmId) {
      throw new Error('معرف المزرعة غير متوفر');
    }
    
    const statusRef = ref(database, `pumps/${currentFarmId}/${pumpId}/status`);
    const snapshot = await get(statusRef);
    
    if (snapshot.exists()) {
      return { success: true, data: snapshot.val() };
    } else {
      return { success: false, error: 'لا توجد بيانات' };
    }
    
  } catch (error) {
    console.error('خطأ في جلب حالة المضخة:', error);
    return { success: false, error };
  }
}

/**
 * الحصول على قائمة جميع المضخات
 * @returns {Promise<Array>}
 */
async function getAllPumps() {
  try {
    if (!currentFarmId) {
      throw new Error('معرف المزرعة غير متوفر');
    }
    
    const pumpsRef = ref(database, `pumps/${currentFarmId}`);
    const snapshot = await get(pumpsRef);
    
    if (snapshot.exists()) {
      const pumpsData = snapshot.val();
      return Object.entries(pumpsData).map(([id, data]) => ({
        id,
        ...data
      }));
    }
    
    return [];
    
  } catch (error) {
    console.error('خطأ في جلب المضخات:', error);
    return [];
  }
}

export {
  turnOnPump,
  turnOffPump,
  setPumpMode,
  listenToPumpStatus,
  getPumpStatus,
  getAllPumps
};
```

---

## 📊 Step 4: قراءة الحساسات

### ملف: `firebase-sensor-reader.js`

```javascript
// firebase-sensor-reader.js
// قراءة وعرض بيانات الحساسات

import { 
  ref, 
  get, 
  query,
  orderByChild,
  limitToLast
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";

import { database } from "./firebase-config.js";
import { currentFarmId } from "./firebase-auth.js";

/**
 * الاستماع إلى قراءات الحساس الحالية
 * @param {string} sensorId - معرف الحساس
 * @param {Function} callback - دالة الاستدعاء
 * @returns {Function} دالة لإلغاء الاستماع
 */
function listenToSensorReading(sensorId, callback) {
  try {
    if (!currentFarmId) {
      console.error('معرف المزرعة غير متوفر');
      return () => {};
    }
    
    const readingRef = ref(database, `sensors/${currentFarmId}/${sensorId}/lastReading`);
    
    const unsubscribe = database.ref(readingRef).on('value', (snapshot) => {
      if (snapshot.exists()) {
        const reading = snapshot.val();
        callback({
          success: true,
          data: {
            moisture: reading.moisture,
            temperature: reading.temperature,
            humidity: reading.humidity,
            timestamp: new Date(reading.timestamp),
            signal: reading.signal || 'N/A'
          }
        });
      }
    });
    
    return unsubscribe;
    
  } catch (error) {
    console.error('خطأ في الاستماع للحساس:', error);
    return () => {};
  }
}

/**
 * جلب سجل القراءات التاريخية
 * @param {string} sensorId - معرف الحساس
 * @param {number} limit - عدد القراءات المطلوبة
 * @returns {Promise<Array>}
 */
async function getSensorHistory(sensorId, limit = 100) {
  try {
    if (!currentFarmId) {
      throw new Error('معرف المزرعة غير متوفر');
    }
    
    const readingsRef = ref(database, `sensors/${currentFarmId}/${sensorId}/readings`);
    const q = query(
      readingsRef,
      orderByChild('timestamp'),
      limitToLast(limit)
    );
    
    const snapshot = await get(q);
    
    if (snapshot.exists()) {
      const readings = [];
      snapshot.forEach((child) => {
        readings.push({
          id: child.key,
          ...child.val()
        });
      });
      
      // ترتيب من الأحدث للأقدم
      return readings.reverse();
    }
    
    return [];
    
  } catch (error) {
    console.error('خطأ في جلب السجل:', error);
    return [];
  }
}

/**
 * جلب معلومات الحساس الأساسية
 * @param {string} sensorId - معرف الحساس
 * @returns {Promise<Object>}
 */
async function getSensorInfo(sensorId) {
  try {
    if (!currentFarmId) {
      throw new Error('معرف المزرعة غير متوفر');
    }
    
    const sensorRef = ref(database, `sensors/${currentFarmId}/${sensorId}`);
    const snapshot = await get(sensorRef);
    
    if (snapshot.exists()) {
      return { success: true, data: snapshot.val() };
    }
    
    return { success: false };
    
  } catch (error) {
    console.error('خطأ في جلب معلومات الحساس:', error);
    return { success: false, error };
  }
}

/**
 * الحصول على جميع الحساسات في المزرعة
 * @returns {Promise<Array>}
 */
async function getAllSensors() {
  try {
    if (!currentFarmId) {
      throw new Error('معرف المزرعة غير متوفر');
    }
    
    const sensorsRef = ref(database, `sensors/${currentFarmId}`);
    const snapshot = await get(sensorsRef);
    
    if (snapshot.exists()) {
      const sensors = [];
      snapshot.forEach((child) => {
        sensors.push({
          id: child.key,
          ...child.val()
        });
      });
      return sensors;
    }
    
    return [];
    
  } catch (error) {
    console.error('خطأ في جلب الحساسات:', error);
    return [];
  }
}

/**
 * حساب المتوسط والإحصائيات
 * @param {Array} readings - قائمة القراءات
 * @returns {Object}
 */
function calculateStatistics(readings) {
  if (!readings || readings.length === 0) {
    return {
      avgMoisture: 0,
      avgTemperature: 0,
      minMoisture: 0,
      maxMoisture: 0,
      minTemperature: 0,
      maxTemperature: 0
    };
  }
  
  const moistures = readings.map(r => r.moisture || 0);
  const temperatures = readings.map(r => r.temperature || 0);
  
  return {
    avgMoisture: (moistures.reduce((a, b) => a + b, 0) / moistures.length).toFixed(1),
    avgTemperature: (temperatures.reduce((a, b) => a + b, 0) / temperatures.length).toFixed(1),
    minMoisture: Math.min(...moistures),
    maxMoisture: Math.max(...moistures),
    minTemperature: Math.min(...temperatures),
    maxTemperature: Math.max(...temperatures)
  };
}

export {
  listenToSensorReading,
  getSensorHistory,
  getSensorInfo,
  getAllSensors,
  calculateStatistics
};
```

---

## ⚙️ Step 5: إدارة الإعدادات

### ملف: `firebase-settings.js`

```javascript
// firebase-settings.js
// إدارة إعدادات نظام الري

import { 
  ref, 
  get, 
  set,
  update
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";

import { database } from "./firebase-config.js";
import { currentFarmId, currentUser } from "./firebase-auth.js";

/**
 * جلب إعدادات الري الحالية
 * @returns {Promise<Object>}
 */
async function getIrrigationSettings() {
  try {
    if (!currentFarmId) {
      throw new Error('معرف المزرعة غير متوفر');
    }
    
    const settingsRef = ref(database, `irrigation/${currentFarmId}/settings`);
    const snapshot = await get(settingsRef);
    
    if (snapshot.exists()) {
      return { 
        success: true, 
        data: snapshot.val() 
      };
    } else {
      // القيم الافتراضية
      const defaultSettings = {
        minMoistureThreshold: 40,
        maxMoistureThreshold: 80,
        irrigationDuration: 30,
        checkInterval: 60
      };
      return { 
        success: true, 
        data: defaultSettings 
      };
    }
    
  } catch (error) {
    console.error('خطأ في جلب الإعدادات:', error);
    return { success: false, error };
  }
}

/**
 * حفظ إعدادات الري
 * @param {Object} settings - الإعدادات الجديدة
 * @returns {Promise<Object>}
 */
async function updateIrrigationSettings(settings) {
  try {
    if (!currentFarmId) {
      throw new Error('معرف المزرعة غير متوفر');
    }
    
    // التحقق من الصحة
    if (settings.minMoistureThreshold > settings.maxMoistureThreshold) {
      throw new Error('الحد الأدنى أكبر من الحد الأقصى');
    }
    
    const settingsRef = ref(database, `irrigation/${currentFarmId}/settings`);
    await set(settingsRef, settings);
    
    // تسجيل التحديث
    const logRef = ref(database, `irrigation/${currentFarmId}/logs/${Date.now().toString()}`);
    await set(logRef, {
      action: 'settings_update',
      previousSettings: await getIrrigationSettings(),
      newSettings: settings,
      updatedBy: currentUser.uid,
      timestamp: new Date().getTime()
    });
    
    Swal.fire({
      icon: 'success',
      title: 'تم الحفظ',
      text: 'تم حفظ الإعدادات بنجاح',
      toast: true,
      position: 'bottom-end'
    });
    
    return { success: true };
    
  } catch (error) {
    console.error('خطأ في حفظ الإعدادات:', error);
    Swal.fire({
      icon: 'error',
      title: 'خطأ',
      text: error.message || 'فشل حفظ الإعدادات'
    });
    return { success: false, error };
  }
}

/**
 * الاستماع إلى تغييرات الإعدادات
 * @param {Function} callback - دالة الاستدعاء
 * @returns {Function}
 */
function listenToSettingsChanges(callback) {
  try {
    if (!currentFarmId) {
      console.error('معرف المزرعة غير متوفر');
      return () => {};
    }
    
    const settingsRef = ref(database, `irrigation/${currentFarmId}/settings`);
    
    const unsubscribe = database.ref(settingsRef).on('value', (snapshot) => {
      if (snapshot.exists()) {
        callback({ success: true, data: snapshot.val() });
      }
    });
    
    return unsubscribe;
    
  } catch (error) {
    console.error('خطأ في الاستماع للإعدادات:', error);
    return () => {};
  }
}

/**
 * تحديث إعداد واحد فقط
 * @param {string} settingKey - مفتاح الإعداد
 * @param {any} value - القيمة الجديدة
 * @returns {Promise<Object>}
 */
async function updateSingleSetting(settingKey, value) {
  try {
    if (!currentFarmId) {
      throw new Error('معرف المزرعة غير متوفر');
    }
    
    const settingsRef = ref(database, `irrigation/${currentFarmId}/settings/${settingKey}`);
    await set(settingsRef, value);
    
    return { success: true };
    
  } catch (error) {
    console.error('خطأ في تحديث الإعداد:', error);
    return { success: false, error };
  }
}

export {
  getIrrigationSettings,
  updateIrrigationSettings,
  listenToSettingsChanges,
  updateSingleSetting
};
```

---

## 📈 Step 6: التقارير والسجلات

### ملف: `firebase-reports.js`

```javascript
// firebase-reports.js
// جلب وعرض التقارير والسجلات

import { 
  ref, 
  get, 
  query,
  orderByChild,
  limitToLast,
  startAt
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";

import { database } from "./firebase-config.js";
import { currentFarmId } from "./firebase-auth.js";

/**
 * جلب السجلات الكاملة
 * @param {number} limit - عدد السجلات
 * @returns {Promise<Array>}
 */
async function getIrrigationLogs(limit = 200) {
  try {
    if (!currentFarmId) {
      throw new Error('معرف المزرعة غير متوفر');
    }
    
    const logsRef = ref(database, `irrigation/${currentFarmId}/logs`);
    const q = query(
      logsRef,
      orderByChild('timestamp'),
      limitToLast(limit)
    );
    
    const snapshot = await get(q);
    
    if (snapshot.exists()) {
      const logs = [];
      snapshot.forEach((child) => {
        logs.push({
          id: child.key,
          ...child.val()
        });
      });
      
      return logs.reverse(); // من الأحدث للأقدم
    }
    
    return [];
    
  } catch (error) {
    console.error('خطأ في جلب السجلات:', error);
    return [];
  }
}

/**
 * جلب السجلات حسب التاريخ
 * @param {Date} startDate - تاريخ البداية
 * @param {Date} endDate - تاريخ النهاية
 * @returns {Promise<Array>}
 */
async function getLogsByDateRange(startDate, endDate) {
  try {
    if (!currentFarmId) {
      throw new Error('معرف المزرعة غير متوفر');
    }
    
    const logsRef = ref(database, `irrigation/${currentFarmId}/logs`);
    const q = query(
      logsRef,
      orderByChild('timestamp'),
      startAt(startDate.getTime()),
      limitToLast(1000)
    );
    
    const snapshot = await get(q);
    
    if (snapshot.exists()) {
      const logs = [];
      snapshot.forEach((child) => {
        const log = child.val();
        if (log.timestamp <= endDate.getTime()) {
          logs.push({
            id: child.key,
            ...log
          });
        }
      });
      
      return logs.reverse();
    }
    
    return [];
    
  } catch (error) {
    console.error('خطأ في جلب السجلات:', error);
    return [];
  }
}

/**
 * تصفية السجلات حسب معايير
 * @param {Array} logs - السجلات الكاملة
 * @param {Object} filters - معايير التصفية
 * @returns {Array}
 */
function filterLogs(logs, filters = {}) {
  return logs.filter(log => {
    // تصفية حسب نوع الإجراء
    if (filters.action && log.action !== filters.action) {
      return false;
    }
    
    // تصفية حسب معرف المضخة
    if (filters.pumpId && log.pumpId !== filters.pumpId) {
      return false;
    }
    
    // تصفية حسب السبب
    if (filters.reason && log.reason !== filters.reason) {
      return false;
    }
    
    return true;
  });
}

/**
 * حساب إحصائيات الاستخدام اليومية
 * @param {Array} logs - السجلات
 * @returns {Object}
 */
function calculateDailyStatistics(logs) {
  const stats = {
    totalIrrigationTime: 0,    // بالدقائق
    numberOfSessions: 0,        // عدد جلسات الري
    totalWaterUsed: 0,          // لتر (افتراضي: 50 لتر/دقيقة)
    averageSessionDuration: 0   // دقيقة
  };
  
  let totalDuration = 0;
  let sessionCount = 0;
  
  logs.forEach(log => {
    if (log.action === 'pump_off' && log.duration) {
      const durationInMinutes = log.duration / 60;
      totalDuration += durationInMinutes;
      sessionCount++;
    }
  });
  
  stats.totalIrrigationTime = totalDuration.toFixed(2);
  stats.numberOfSessions = sessionCount;
  stats.totalWaterUsed = (totalDuration * 50).toFixed(0); // 50 لتر/دقيقة
  stats.averageSessionDuration = sessionCount > 0 ? (totalDuration / sessionCount).toFixed(1) : 0;
  
  return stats;
}

/**
 * حساب استهلاك المياه
 * @param {Array} logs - السجلات
 * @param {number} flowRate - معدل التدفق (لتر/دقيقة)
 * @returns {Object}
 */
function calculateWaterUsage(logs, flowRate = 50) {
  let totalWater = 0;
  let dailyUsage = {};
  
  logs.forEach(log => {
    if (log.action === 'pump_off' && log.duration) {
      const durationInMinutes = log.duration / 60;
      const water = durationInMinutes * flowRate;
      totalWater += water;
      
      // تجميع حسب اليوم
      const date = new Date(log.timestamp).toLocaleDateString('ar-IQ');
      dailyUsage[date] = (dailyUsage[date] || 0) + water;
    }
  });
  
  return {
    totalWater: totalWater.toFixed(0),
    dailyUsage: dailyUsage,
    unit: 'لتر'
  };
}

export {
  getIrrigationLogs,
  getLogsByDateRange,
  filterLogs,
  calculateDailyStatistics,
  calculateWaterUsage
};
```

---

## 🔔 Step 7: النتبيهات

### ملف: `firebase-notifications.js`

```javascript
// firebase-notifications.js
// إدارة النتبيهات والتنويهات

import { 
  ref, 
  set,
  get,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";

import { database } from "./firebase-config.js";
import { currentFarmId, currentUser } from "./firebase-auth.js";

/**
 * إنشاء تنبيه جديد
 * @param {Object} notification - بيانات التنبيه
 * @returns {Promise<Object>}
 */
async function createNotification(notification) {
  try {
    if (!currentFarmId) {
      throw new Error('معرف المزرعة غير متوفر');
    }
    
    const notifId = Date.now().toString();
    const notifRef = ref(database, `notifications/${currentFarmId}/${notifId}`);
    
    const notifData = {
      type: notification.type,  // sensor_critical, pump_error, auto_irrigation, manual_action
      title: notification.title,
      message: notification.message,
      severity: notification.severity,  // critical, warning, info
      plotId: notification.plotId || null,
      pumpId: notification.pumpId || null,
      read: false,
      createdAt: serverTimestamp(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).getTime()  // تنتهي بعد 24 ساعة
    };
    
    await set(notifRef, notifData);
    
    // عرض الإشعار على الواجهة
    showNotificationToast(notifData);
    
    return { success: true, id: notifId };
    
  } catch (error) {
    console.error('خطأ في إنشاء التنبيه:', error);
    return { success: false, error };
  }
}

/**
 * عرض تنبيه على شكل Toast
 * @param {Object} notification - بيانات التنبيه
 */
function showNotificationToast(notification) {
  const iconMap = {
    'sensor_critical': 'error',
    'pump_error': 'error',
    'auto_irrigation': 'info',
    'manual_action': 'success'
  };
  
  const titleMap = {
    'critical': '⚠️ تنبيه حرج',
    'warning': '⚠️ تحذير',
    'info': 'ℹ️ معلومة'
  };
  
  Swal.fire({
    icon: iconMap[notification.type] || 'info',
    title: titleMap[notification.severity] || 'تنبيه',
    text: notification.message,
    toast: true,
    position: 'top-end',
    timer: 5000,
    timerProgressBar: true
  });
}

/**
 * تنبيه: رطوبة التربة منخفضة جداً
 * @param {string} plotId - معرف القطعة
 * @param {number} moisture - قيمة الرطوبة الحالية
 * @returns {Promise<Object>}
 */
async function notifyLowMoisture(plotId, moisture) {
  return createNotification({
    type: 'sensor_critical',
    title: 'تنبيه: رطوبة منخفضة',
    message: `رطوبة التربة في القطعة ${plotId} منخفضة جداً: ${moisture}%`,
    severity: 'critical',
    plotId: plotId
  });
}

/**
 * تنبيه: مشكلة في المضخة
 * @param {string} pumpId - معرف المضخة
 * @param {string} problem - وصف المشكلة
 * @returns {Promise<Object>}
 */
async function notifyPumpError(pumpId, problem) {
  return createNotification({
    type: 'pump_error',
    title: 'خطأ: مشكلة في المضخة',
    message: `المضخة ${pumpId}: ${problem}`,
    severity: 'critical',
    pumpId: pumpId
  });
}

/**
 * تنبيه: تشغيل تلقائي للري
 * @param {string} plotId - معرف القطعة
 * @returns {Promise<Object>}
 */
async function notifyAutoIrrigation(plotId) {
  return createNotification({
    type: 'auto_irrigation',
    title: 'تشغيل تلقائي',
    message: `تم تشغيل الري تلقائياً للقطعة ${plotId}`,
    severity: 'info',
    plotId: plotId
  });
}

export {
  createNotification,
  showNotificationToast,
  notifyLowMoisture,
  notifyPumpError,
  notifyAutoIrrigation
};
```

---

## 📖 الخطوة التالية: الاستخدام في الصفحات

### مثال في `pages/Home.html`:

```html
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <!-- ... رأس الصفحة ... -->
    <script type="module">
        import { verifyPageAccess, logoutUser } from '../assets/js/firebase-auth.js';
        import { getAllPumps, listenToPumpStatus } from '../assets/js/firebase-pump-control.js';
        import { getAllSensors, listenToSensorReading } from '../assets/js/firebase-sensor-reader.js';
        
        // التحقق من الدخول عند تحميل الصفحة
        document.addEventListener('DOMContentLoaded', async () => {
            const isAuthorized = await verifyPageAccess();
            if (!isAuthorized) return;
            
            // جلب البيانات
            const pumps = await getAllPumps();
            const sensors = await getAllSensors();
            
            // عرض البيانات وبدء الاستماع
            pumps.forEach(pump => {
                listenToPumpStatus(pump.id, (status) => {
                    updatePumpUI(pump.id, status.data);
                });
            });
            
            sensors.forEach(sensor => {
                listenToSensorReading(sensor.id, (reading) => {
                    updateSensorUI(sensor.id, reading.data);
                });
            });
        });
        
        // زر تسجيل الخروج
        document.getElementById('logoutBtn').addEventListener('click', logoutUser);
    </script>
</head>
<body>
    <!-- محتوى الصفحة -->
</body>
</html>
```

---

**الملفات الستة الأساسية جاهزة الآن للاستخدام!**
