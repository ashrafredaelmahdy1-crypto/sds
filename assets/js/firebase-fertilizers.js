// ====================================
// Firebase Fertilizers Management Module
// إدارة الأسمدة والجداول الدورية
// ====================================

import {
  database,
  ref,
  set,
  update,
  get,
  remove,
  onValue,
  push
} from './firebase-config.js';

import { getCurrentUserId } from './firebase-auth.js';

// ====================================
// 📍 المسارات المساعدة
// ====================================

function getFertilizersRef(userId, plotId) {
  return ref(database, `users/${userId}/farms/main/plots/${plotId}/fertilizers`);
}

function getFertilizerRef(userId, plotId, recordId) {
  return ref(database, `users/${userId}/farms/main/plots/${plotId}/fertilizers/${recordId}`);
}

function getFertilizerScheduleRef(userId) {
  return ref(database, `users/${userId}/farms/main/fertilizers/schedule`);
}

// ====================================
// ➕ إضافة سجل أسمدة جديد
// ====================================

export async function addFertilizerRecord(plotId, fertilizerData) {
  try {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('المستخدم غير مسجل');

    const recordId = Date.now();
    const fertilizerRef = getFertilizerRef(userId, plotId, recordId);

    await set(fertilizerRef, {
      id: recordId,
      name: fertilizerData.name,
      quantity: parseFloat(fertilizerData.quantity),
      price: parseFloat(fertilizerData.price) || 0,
      unit: fertilizerData.unit || 'كغ',
      date: new Date(fertilizerData.date).getTime(),
      notes: fertilizerData.notes || '',
      createdAt: Date.now()
    });

    console.log('✓ تم إضافة سجل الأسمدة:', recordId);
    return recordId;
  } catch (error) {
    console.error('❌ خطأ في إضافة سجل الأسمدة:', error.message);
    throw error;
  }
}

// ====================================
// 📖 قراءة جميع سجلات الأسمدة للقطعة
// ====================================

export async function getFertilizerRecords(plotId) {
  try {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('المستخدم غير مسجل');

    const fertilizersRef = getFertilizersRef(userId, plotId);
    const snapshot = await get(fertilizersRef);

    if (snapshot.exists()) {
      return snapshot.val();
    }
    return {};
  } catch (error) {
    console.error('❌ خطأ في قراءة سجلات الأسمدة:', error.message);
    return {};
  }
}

// ====================================
// 📡 الاستماع لسجلات الأسمدة في الوقت الفعلي
// ====================================

export function listenToFertilizerRecords(plotId, callback) {
  try {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('المستخدم غير مسجل');

    const fertilizersRef = getFertilizersRef(userId, plotId);

    const unsubscribe = onValue(fertilizersRef, (snapshot) => {
      if (snapshot.exists()) {
        console.log('📡 تحديث سجلات الأسمدة:', plotId);
        callback(snapshot.val());
      } else {
        callback({});
      }
    });

    return unsubscribe;
  } catch (error) {
    console.error('❌ خطأ في الاستماع لسجلات الأسمدة:', error.message);
    return () => {};
  }
}

// ====================================
// ✏️ تحديث سجل أسمدة
// ====================================

export async function updateFertilizerRecord(plotId, recordId, updates) {
  try {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('المستخدم غير مسجل');

    const fertilizerRef = getFertilizerRef(userId, plotId, recordId);

    const updateData = {};
    if (updates.name) updateData.name = updates.name;
    if (updates.quantity) updateData.quantity = parseFloat(updates.quantity);
    if (updates.price) updateData.price = parseFloat(updates.price);
    if (updates.unit) updateData.unit = updates.unit;
    if (updates.date) updateData.date = new Date(updates.date).getTime();
    if (updates.notes) updateData.notes = updates.notes;

    await update(fertilizerRef, updateData);

    console.log('✓ تم تحديث سجل الأسمدة:', recordId);
    return true;
  } catch (error) {
    console.error('❌ خطأ في تحديث سجل الأسمدة:', error.message);
    throw error;
  }
}

// ====================================
// 🗑️ حذف سجل أسمدة
// ====================================

export async function deleteFertilizerRecord(plotId, recordId) {
  try {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('المستخدم غير مسجل');

    const fertilizerRef = getFertilizerRef(userId, plotId, recordId);
    await remove(fertilizerRef);

    console.log('✓ تم حذف سجل الأسمدة:', recordId);
    return true;
  } catch (error) {
    console.error('❌ خطأ في حذف سجل الأسمدة:', error.message);
    throw error;
  }
}

// ====================================
// 📊 حساب الاستهلاك الشهري للأسمدة
// ====================================

export async function getMonthlyFertilizerConsumption(plotId) {
  try {
    const records = await getFertilizerRecords(plotId);
    const currentDate = new Date();
    const currentMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;

    const monthlyData = {};

    Object.values(records).forEach((record) => {
      const recordDate = new Date(record.date);
      const recordMonth = `${recordDate.getFullYear()}-${String(recordDate.getMonth() + 1).padStart(2, '0')}`;

      if (recordMonth === currentMonth) {
        const fertilizer = record.name;
        monthlyData[fertilizer] = (monthlyData[fertilizer] || 0) + record.quantity;
      }
    });

    return monthlyData;
  } catch (error) {
    console.error('❌ خطأ في حساب الاستهلاك الشهري:', error.message);
    return {};
  }
}

// ====================================
// 📅 الحصول على الجدول الدوري
// ====================================

export async function getFertilizerSchedule() {
  try {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('المستخدم غير مسجل');

    const scheduleRef = getFertilizerScheduleRef(userId);
    const snapshot = await get(scheduleRef);

    if (snapshot.exists()) {
      return snapshot.val();
    }
    return {};
  } catch (error) {
    console.error('❌ خطأ في قراءة الجدول الدوري:', error.message);
    return {};
  }
}

// ====================================
// ➕ إضافة عنصر للجدول الدوري
// ====================================

export async function addScheduleItem(scheduleItem) {
  try {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('المستخدم غير مسجل');

    const itemId = Date.now();
    const scheduleRef = ref(database, `users/${userId}/farms/main/fertilizers/schedule/${itemId}`);

    await set(scheduleRef, {
      id: itemId,
      name: scheduleItem.name,
      frequency: scheduleItem.frequency, // 'weekly', 'biweekly', 'monthly'
      nextDate: new Date(scheduleItem.nextDate).getTime(),
      quantity: parseFloat(scheduleItem.quantity),
      createdAt: Date.now()
    });

    console.log('✓ تم إضافة عنصر للجدول الدوري:', itemId);
    return itemId;
  } catch (error) {
    console.error('❌ خطأ في إضافة عنصر للجدول:', error.message);
    throw error;
  }
}

// ====================================
// 📊 إحصائيات الأسمدة الكلية
// ====================================

export async function getFertilizerStatistics(plotId) {
  try {
    const records = await getFertilizerRecords(plotId);
    const stats = {
      totalRecords: 0,
      totalQuantity: 0,
      fertilizers: {}
    };

    Object.values(records).forEach((record) => {
      stats.totalRecords++;
      stats.totalQuantity += record.quantity;

      if (!stats.fertilizers[record.name]) {
        stats.fertilizers[record.name] = { count: 0, quantity: 0 };
      }
      stats.fertilizers[record.name].count++;
      stats.fertilizers[record.name].quantity += record.quantity;
    });

    return stats;
  } catch (error) {
    console.error('❌ خطأ في حساب إحصائيات الأسمدة:', error.message);
    return { totalRecords: 0, totalQuantity: 0, fertilizers: {} };
  }
}

// ====================================
// 🔍 البحث عن السجلات حسب الفترة الزمنية
// ====================================

export async function getFertilizerRecordsByDateRange(plotId, startDate, endDate) {
  try {
    const records = await getFertilizerRecords(plotId);
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();

    const filtered = {};

    Object.entries(records).forEach(([key, record]) => {
      if (record.date >= start && record.date <= end) {
        filtered[key] = record;
      }
    });

    return filtered;
  } catch (error) {
    console.error('❌ خطأ في البحث حسب الفترة الزمنية:', error.message);
    return {};
  }
}

// ====================================
// 📈 الحصول على الأسمدة الأكثر استخداماً
// ====================================

export async function getMostUsedFertilizers(plotId, limit = 5) {
  try {
    const stats = await getFertilizerStatistics(plotId);
    const sorted = Object.entries(stats.fertilizers)
      .sort((a, b) => b[1].quantity - a[1].quantity)
      .slice(0, limit)
      .map(([name, data]) => ({ name, ...data }));

    return sorted;
  } catch (error) {
    console.error('❌ خطأ في الحصول على الأسمدة الأكثر استخداماً:', error.message);
    return [];
  }
}

// ====================================
// 📡 الاستماع لجميع سجلات الأسمدة من جميع القطع
// ====================================

export function listenToAllFertilizerRecords(callback) {
  try {
    const userId = getCurrentUserId();
    if (!userId) {
      console.error('❌ المستخدم غير مسجل');
      return () => {};
    }

    const fertilizersRef = ref(database, `users/${userId}/farms/main/plots`);

    const unsubscribe = onValue(fertilizersRef, (snapshot) => {
      const allFertilizers = {};
      if (snapshot.exists()) {
        const plots = snapshot.val();
        Object.keys(plots).forEach(plotId => {
          if (plots[plotId].fertilizers) {
            allFertilizers[plotId] = plots[plotId].fertilizers;
          }
        });
      }
      console.log('📡 تحديث جميع سجلات الأسمدة');
      callback(allFertilizers);
    });

    return unsubscribe;
  } catch (error) {
    console.error('❌ خطأ في الاستماع لجميع سجلات الأسمدة:', error.message);
    return () => {};
  }
}

console.log('✓ Firebase Fertilizers Module Loaded');
