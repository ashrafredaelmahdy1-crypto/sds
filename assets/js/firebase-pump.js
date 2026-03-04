// ====================================
// Firebase Pump Control Module
// إدارة المضخة والري
//
// ⚙️ التعديلات الأخيرة: واجهة المبنى تم تبسيطها لتتوافق مع متطلبات المستخدم
// 1. IMPROVEMENT: Stopped listening to the root node. Used targeted reads for status and mode.
// 2. IMPROVEMENT: Replaced heavy reads with targeted get calls.
// 3. IMPROVEMENT: Added local state cache `pumpState` to avoid redundant memory states.
// 4. IMPROVEMENT: Added `executeWithLock` for command locking (anti-spam) to protect ESP32.
// 5. IMPROVEMENT: Added `withTimeout` to wrap `get()` calls for timeout protection.
// 6. IMPROVEMENT: Handled multiple writes using `update()` on the pump root.
// 7. IMPROVEMENT: Centralized Path Config in `PATHS`.
// 8. IMPROVEMENT: Centralized normalizations, unified error logging, and fallback returns.
// 9. IMPROVEMENT: Modernized command payloads with versioning (`state`, `timestamp`).
// 10. IMPROVEMENT: Minimized Data payload for maximum ESP32 safety.
//
// 🚀 ADVANCED UPGRADES ADDED:
// 11. Added DEBOUNCE (`notifyUI`) to prevent duplicate UI executions on rapid state/mode changes.
// 12. Added LISTENER TRACKING to avoid memory leaks + `clearAllListeners()`.
// 13. Added `cmdId` to command payload for safer ESP32 processing.
// 14. Added CONNECTION MONITOR (`.info/connected`) for reliability.
// 15. Added `DEBUG` flag for logging capability.
// 16. Optimized `getPumpEvents` to use Firebase query for large datasets.
// 17. Return `Object.freeze` on all state returned to UI to prevent accidental mutations.
// ====================================

import {
  database,
  ref,
  set,
  get,
  onValue,
  update, // 6. Use update() when writing multiple fields
  query,  // 16. Used for optimal data fetching
  limitToLast,
  orderByChild
} from './firebase-config.js';

import { getCurrentUserId } from './firebase-auth.js';

// ====================================
// 15. ADD DEBUG MODE FLAG
// ====================================
const DEBUG = false;
const log = (...args) => { if (DEBUG) console.log(...args); };

// ====================================
// 7. CENTRALIZE PATH CONFIG
// ====================================
const CONFIG = {
  FARM_ID: "farm_001",
  PUMP_ID: "pump_001",
  SENSOR_ID: "sensor_001"
};

const PATHS = {
  pumpRoot: `pumps/${CONFIG.FARM_ID}/${CONFIG.PUMP_ID}`,
  status: `pumps/${CONFIG.FARM_ID}/${CONFIG.PUMP_ID}/status`,
  mode: `pumps/${CONFIG.FARM_ID}/${CONFIG.PUMP_ID}/mode`,
  control: `pumps/${CONFIG.FARM_ID}/${CONFIG.PUMP_ID}/control`,
  events: `irrigation/${CONFIG.FARM_ID}/logs`,
  sensor: `sensors/${CONFIG.FARM_ID}/${CONFIG.SENSOR_ID}/lastReading`,
  connected: '.info/connected' // 14. Connection monitor path
};

// ====================================
// 3. ADD LOCAL STATE CACHE
// ====================================
let pumpState = {
  status: "off",
  mode: "manual"
};

// ====================================
// 12. PREVENT MEMORY LEAKS FROM MULTIPLE LISTENERS
// ====================================
const activeListeners = [];

export function clearAllListeners() {
  log(`🧹 Clearing ${activeListeners.length} active listeners`);
  activeListeners.forEach(unsubscribe => {
    try {
      if (typeof unsubscribe === 'function') unsubscribe();
    } catch (e) {
      console.error('❌ خطأ في إزالة المستمع:', e.message || e);
    }
  });
  activeListeners.length = 0; // Clear the array
}

// ====================================
// 14. ADD FIREBASE CONNECTION MONITOR
// ====================================
const connectedRef = ref(database, PATHS.connected);
const unsubConnected = onValue(connectedRef, (snap) => {
  if (snap.val() === true) {
    log("🟢 Firebase Connected");
  } else {
    console.warn("🔴 Firebase Disconnected - Waiting for reconnection...");
  }
});
activeListeners.push(unsubConnected);

// 8. IMPROVE ERROR HANDLING - Extract normalization logic
function normalizeStatus(val) {
  if (typeof val === 'object' && val !== null && val.state) {
    return val.state === 'on' ? 'on' : 'off';
  }
  return val === 'on' ? 'on' : 'off';
}

function normalizeMode(val) {
  return val === 'auto' ? 'auto' : 'manual';
}

// ====================================
// 5. ADD TIMEOUT PROTECTION
// ====================================
const withTimeout = (promise, ms = 5000) => {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('انتهى وقت طلب البيانات (Timeout)')), ms))
  ]);
};

// ====================================
// 4. ADD COMMAND LOCK (ANTI-SPAM)
// ====================================
let isCommandLocked = false;
const LOCK_DURATION = 1000;

async function executeWithLock(operation) {
  if (isCommandLocked) {
    throw new Error('الرجاء الانتظار، جاري تنفيذ أمر سابق (منع التكرار)');
  }
  isCommandLocked = true;
  try {
    return await operation();
  } finally {
    // Ensures lock auto-releases even if error occurs
    setTimeout(() => { isCommandLocked = false; }, LOCK_DURATION);
  }
}

// ====================================
// 1. PREVENT DUPLICATE UI CALLBACK EXECUTIONS (DEBOUNCE)
// ====================================
let debounceTimer = null;
function notifyUI(callback) {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    // 17. Return frozen state to prevent UI mutation
    callback(Object.freeze({ ...pumpState }));
    debounceTimer = null;
  }, 40); // 40ms debounce merges rapid status & mode updates
}

// ====================================
// 💧 تشغيل المضخة - يدير الحقل control فقط إذا كان الوضع يدوي
// ====================================

export async function turnOnPump(plotId) {
  return executeWithLock(async () => {
    try {
      const userId = getCurrentUserId();
      if (!userId) throw new Error('المستخدم غير مسجل');

      // 5. Timeout protection & 2. Replace heavy reads
      const modeSnap = await withTimeout(get(ref(database, PATHS.mode)));
      const mode = modeSnap.exists() ? normalizeMode(modeSnap.val()) : 'manual';

      if (mode !== 'manual') {
        throw new Error('لا يمكن تشغيل المضخة في الوضع التلقائي');
      }

      // 6. Use update() & 13. Strengthen Command Safety with cmdId
      await update(ref(database, PATHS.pumpRoot), {
        'control/state': 'on',
        'control/timestamp': Date.now(),
        'control/cmdId': crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)
      });

      log('✓ تم وضع أمر تشغيل المضخة (control = on)');
      return true;
    } catch (error) {
      console.error('❌ خطأ في تشغيل المضخة:', error.message || error);
      throw error;
    }
  });
}

// ====================================
// 🛑 إيقاف المضخة - يكتب فقط إلى حقل control إذا الوضع يدوي
// ====================================

export async function turnOffPump(plotId) {
  return executeWithLock(async () => {
    try {
      const userId = getCurrentUserId();
      if (!userId) throw new Error('المستخدم غير مسجل');

      const modeSnap = await withTimeout(get(ref(database, PATHS.mode)));
      const mode = modeSnap.exists() ? normalizeMode(modeSnap.val()) : 'manual';

      if (mode !== 'manual') {
        throw new Error('لا يمكن إيقاف المضخة في الوضع التلقائي');
      }

      // 6. Use update() & 13. Strengthen Command Safety with cmdId
      await update(ref(database, PATHS.pumpRoot), {
        'control/state': 'off',
        'control/timestamp': Date.now(),
        'control/cmdId': crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)
      });

      log('✓ تم وضع أمر إيقاف المضخة (control = off)');
      return true;
    } catch (error) {
      console.error('❌ خطأ في إيقاف المضخة:', error.message || error);
      throw error;
    }
  });
}

// ====================================
// 🔄 الحصول على حالة المضخة
// ====================================

export async function getPumpStatus(plotId) {
  try {
    // 2. Replace heavy reads: Query node subdirectories separately
    // 5. Timeout Protection applied
    const [statusSnap, modeSnap] = await Promise.all([
      withTimeout(get(ref(database, PATHS.status))),
      withTimeout(get(ref(database, PATHS.mode)))
    ]);

    pumpState.status = statusSnap.exists() ? normalizeStatus(statusSnap.val()) : 'off';
    pumpState.mode = modeSnap.exists() ? normalizeMode(modeSnap.val()) : 'manual';

    // 17. Return Object.freeze
    return Object.freeze({ ...pumpState });
  } catch (error) {
    console.error('❌ خطأ في قراءة حالة المضخة:', error.message || error);
    // 8. Safe fallback values
    return Object.freeze({ ...pumpState });
  }
}

// ====================================
// 📡 الاستماع لحالة المضخة في الوقت الفعلي
// ====================================

export function listenToPumpStatus(plotId, callback) {
  try {
    // 1. STOP LISTENING TO ROOT NODE: Listens exclusively to respective endpoints
    const statusRef = ref(database, PATHS.status);
    const modeRef = ref(database, PATHS.mode);

    const unsubscribeStatus = onValue(statusRef, (snapshot) => {
      pumpState.status = snapshot.exists() ? normalizeStatus(snapshot.val()) : 'off';
      log('📡 تحديث حالة المضخة (status):', pumpState.status);
      notifyUI(callback); // 1. Uses debounce function
    });

    const unsubscribeMode = onValue(modeRef, (snapshot) => {
      pumpState.mode = snapshot.exists() ? normalizeMode(snapshot.val()) : 'manual';
      log('📡 تحديث نمط الري (mode):', pumpState.mode);
      notifyUI(callback); // 1. Uses debounce function
    });

    const combinedUnsubscribe = () => {
      unsubscribeStatus();
      unsubscribeMode();
    };

    // 12. Track listener
    activeListeners.push(combinedUnsubscribe);

    return combinedUnsubscribe;
  } catch (error) {
    console.error('❌ خطأ في الاستماع للمضخة:', error.message || error);
    return () => { };
  }
}

// ====================================
// 🔀 تعيين نمط الري (يدوي/تلقائي)
// ====================================

export async function setIrrigationMode(plotId, mode) {
  return executeWithLock(async () => {
    try {
      const userId = getCurrentUserId();
      if (!userId) throw new Error('المستخدم غير مسجل');

      const safeMode = normalizeMode(mode);
      if (!['manual', 'auto'].includes(safeMode)) {
        throw new Error('النمط يجب أن يكون "manual" أو "auto"');
      }

      await set(ref(database, PATHS.mode), safeMode);

      log('✓ تم تعيين نمط الري:', safeMode);
      return true;
    } catch (error) {
      console.error('❌ خطأ في تعيين نمط الري:', error.message || error);
      throw error;
    }
  });
}

// ====================================
// الاستماع لبيانات الحساسات (ESP32)
// ====================================

export function listenToSensors(callback) {
  try {
    const sensorRef = ref(database, PATHS.sensor);
    const unsubscribe = onValue(sensorRef, (snapshot) => {
      if (snapshot.exists()) {
        callback(Object.freeze(snapshot.val())); // 17. Return frozen state
      }
    });

    // 12. Track listener
    activeListeners.push(unsubscribe);

    return unsubscribe;
  } catch (error) {
    console.error('❌ خطأ في متابعة الحساسات:', error.message || error);
    return () => { };
  }
}

// ====================================
// 📖 الحصول على أحداث المضخة
// ====================================

export async function getPumpEvents(plotId, limitRows = 50) {
  try {
    // 16. OPTIMIZE FOR LARGE DATASETS: using Firebase Query
    const eventsQuery = query(
      ref(database, PATHS.events),
      orderByChild('timestamp'),
      limitToLast(limitRows)
    );

    // 5. Timeout protection wrapper applied
    const snapshot = await withTimeout(get(eventsQuery));

    if (snapshot.exists()) {
      const events = snapshot.val();
      const eventArray = Object.values(events)
        .sort((a, b) => b.timestamp - a.timestamp); // Maintain UI structure by array conversion and sort

      return eventArray; // Already limited by limitToLast
    }
    return [];
  } catch (error) {
    console.error('❌ خطأ في قراءة أحداث المضخة:', error.message || error);
    return []; // 8. Safe fallback values
  }
}

// ====================================
// 📊 إحصائيات المضخة (الاستهلاك المائي)
// ====================================

export async function getPumpStatistics(plotId) {
  try {
    const events = await getPumpEvents(plotId, 1000);

    let totalRunTime = 0;
    let eventCount = 0;

    events.forEach((event) => {
      if (event.duration) {
        totalRunTime += event.duration;
        eventCount++;
      }
    });

    const estimatedWaterUsage = totalRunTime * 0.1; // 0.1 لتر/ثانية (قابل للتعديل)

    return Object.freeze({ // 17. Freeze state returned to UI
      totalRunTime,
      eventCount,
      estimatedWaterUsage: estimatedWaterUsage.toFixed(2),
      averageRunTime: eventCount > 0 ? (totalRunTime / eventCount).toFixed(2) : 0
    });
  } catch (error) {
    console.error('❌ خطأ في حساب إحصائيات المضخة:', error.message || error);
    // 8. Safe fallback values
    return Object.freeze({ // 17. Freeze state returned to UI
      totalRunTime: 0,
      eventCount: 0,
      estimatedWaterUsage: '0',
      averageRunTime: 0
    });
  }
}

// ====================================
// 🔔 الاستماع لأحداث المضخة
// ====================================

export function listenToPumpEvents(plotId, callback) {
  try {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('المستخدم غير مسجل');

    const eventsQuery = query(
      ref(database, PATHS.events),
      orderByChild('timestamp'),
      limitToLast(100)
    );

    const unsubscribe = onValue(eventsQuery, (snapshot) => {
      if (snapshot.exists()) {
        const events = Object.values(snapshot.val())
          .sort((a, b) => b.timestamp - a.timestamp);
        log('📡 تحديث أحداث المضخة:', plotId);
        callback(Object.freeze(events)); // 17. Return frozen state
      } else {
        callback([]);
      }
    });

    // 12. Track listener
    activeListeners.push(unsubscribe);

    return unsubscribe;
  } catch (error) {
    console.error('❌ خطأ في الاستماع لأحداث المضخة:', error.message || error);
    return () => { };
  }
}

log('✓ Firebase Pump Module Loaded');
