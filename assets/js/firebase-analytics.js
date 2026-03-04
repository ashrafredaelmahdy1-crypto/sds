// ====================================
// Firebase Analytics & Reports Module
// التقارير والإحصائيات
// ====================================

import {
  database,
  ref,
  set,
  get,
  onValue
} from './firebase-config.js';

import { getCurrentUserId } from './firebase-auth.js';
import { getPumpEvents } from './firebase-pump.js';
import { getFertilizerRecords } from './firebase-fertilizers.js';

// ====================================
// 📍 المسارات المساعدة
// ====================================

function getAnalyticsRef(userId) {
  return ref(database, `users/${userId}/farms/main/analytics`);
}

function getWaterUsageRef(userId) {
  return ref(database, `users/${userId}/farms/main/analytics/waterUsage`);
}

function getFertilizerUsageRef(userId) {
  return ref(database, `users/${userId}/farms/main/analytics/fertilizerUsage`);
}

// ====================================
// 💧 حساب استهلاك المياه الشهري
// ====================================

export async function calculateMonthlyWaterUsage(plotId) {
  try {
    const events = await getPumpEvents(plotId, 10000);
    const currentDate = new Date();
    const currentMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;

    let monthlyUsage = 0;
    let eventCount = 0;

    events.forEach((event) => {
      const eventDate = new Date(event.timestamp);
      const eventMonth = `${eventDate.getFullYear()}-${String(eventDate.getMonth() + 1).padStart(2, '0')}`;

      if (eventMonth === currentMonth && event.duration) {
        monthlyUsage += event.duration * 0.1; // 0.1 لتر/ثانية
        eventCount++;
      }
    });

    return {
      month: currentMonth,
      totalUsage: monthlyUsage.toFixed(2),
      eventCount,
      averagePerEvent: eventCount > 0 ? (monthlyUsage / eventCount).toFixed(2) : 0
    };
  } catch (error) {
    console.error('❌ خطأ في حساب استهلاك المياه:', error.message);
    return { month: '', totalUsage: '0', eventCount: 0, averagePerEvent: 0 };
  }
}

// ====================================
// 📅 حساب استهلاك المياه السنوي
// ====================================

export async function calculateYearlyWaterUsage(plotId) {
  try {
    const events = await getPumpEvents(plotId, 10000);
    const currentYear = new Date().getFullYear();
    const yearlyData = {};

    events.forEach((event) => {
      const eventDate = new Date(event.timestamp);

      if (eventDate.getFullYear() === currentYear && event.duration) {
        const month = String(eventDate.getMonth() + 1).padStart(2, '0');

        if (!yearlyData[month]) {
          yearlyData[month] = { usage: 0, eventCount: 0 };
        }

        yearlyData[month].usage += event.duration * 0.1;
        yearlyData[month].eventCount++;
      }
    });

    return yearlyData;
  } catch (error) {
    console.error('❌ خطأ في حساب الاستهلاك السنوي:', error.message);
    return {};
  }
}

// ====================================
// 🧪 حساب استهلاك الأسمدة الشهري
// ====================================

export async function calculateMonthlyFertilizerUsage(plotId) {
  try {
    const records = await getFertilizerRecords(plotId);
    const currentDate = new Date();
    const currentMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;

    const monthlyUsage = {};
    let totalQuantity = 0;

    Object.values(records).forEach((record) => {
      const recordDate = new Date(record.date);
      const recordMonth = `${recordDate.getFullYear()}-${String(recordDate.getMonth() + 1).padStart(2, '0')}`;

      if (recordMonth === currentMonth) {
        const fertilizer = record.name;
        monthlyUsage[fertilizer] = (monthlyUsage[fertilizer] || 0) + record.quantity;
        totalQuantity += record.quantity;
      }
    });

    return {
      month: currentMonth,
      totalQuantity,
      byType: monthlyUsage
    };
  } catch (error) {
    console.error('❌ خطأ في حساب استهلاك الأسمدة:', error.message);
    return { month: '', totalQuantity: 0, byType: {} };
  }
}

// ====================================
// 📊 الحصول على ملخص الإحصائيات
// ====================================

export async function getAnalyticsSummary(plotId) {
  try {
    const waterData = await calculateMonthlyWaterUsage(plotId);
    const fertilizerData = await calculateMonthlyFertilizerUsage(plotId);

    return {
      water: waterData,
      fertilizer: fertilizerData,
      timestamp: Date.now()
    };
  } catch (error) {
    console.error('❌ خطأ في الحصول على ملخص الإحصائيات:', error.message);
    return {};
  }
}

// ====================================
// 📈 حفظ الإحصائيات في Firebase
// ====================================

export async function saveAnalytics(plotId, analyticsData) {
  try {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('المستخدم غير مسجل');

    const analyticsRef = ref(database, `users/${userId}/farms/main/plots/${plotId}/analytics`);
    await set(analyticsRef, {
      ...analyticsData,
      lastUpdated: Date.now()
    });

    console.log('✓ تم حفظ الإحصائيات');
    return true;
  } catch (error) {
    console.error('❌ خطأ في حفظ الإحصائيات:', error.message);
    throw error;
  }
}

// ====================================
// 📖 الاستماع للإحصائيات في الوقت الفعلي
// ====================================

export function listenToAnalytics(plotId, callback) {
  try {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('المستخدم غير مسجل');

    const analyticsRef = ref(database, `users/${userId}/farms/main/plots/${plotId}/analytics`);

    const unsubscribe = onValue(analyticsRef, (snapshot) => {
      if (snapshot.exists()) {
        console.log('📡 تحديث الإحصائيات:', plotId);
        callback(snapshot.val());
      }
    });

    return unsubscribe;
  } catch (error) {
    console.error('❌ خطأ في الاستماع للإحصائيات:', error.message);
    return () => {};
  }
}

// ====================================
// 📅 تقرير الفترة الزمنية
// ====================================

export async function getReportByDateRange(plotId, startDate, endDate) {
  try {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('المستخدم غير مسجل');

    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();

    const events = await getPumpEvents(plotId, 10000);
    const records = await getFertilizerRecords(plotId);

    const filteredEvents = events.filter(e => e.timestamp >= start && e.timestamp <= end);
    const filteredRecords = Object.values(records).filter(r => r.date >= start && r.date <= end);

    let waterUsage = 0;
    filteredEvents.forEach(e => {
      if (e.duration) waterUsage += e.duration * 0.1;
    });

    let fertilizerUsage = {};
    filteredRecords.forEach(r => {
      fertilizerUsage[r.name] = (fertilizerUsage[r.name] || 0) + r.quantity;
    });

    return {
      startDate: new Date(startDate).toLocaleDateString('ar-SA'),
      endDate: new Date(endDate).toLocaleDateString('ar-SA'),
      waterUsage: waterUsage.toFixed(2),
      waterEvents: filteredEvents.length,
      fertilizerRecords: filteredRecords.length,
      fertilizerUsage,
      averageWaterPerEvent: filteredEvents.length > 0 ? (waterUsage / filteredEvents.length).toFixed(2) : 0
    };
  } catch (error) {
    console.error('❌ خطأ في إنشاء التقرير:', error.message);
    return {};
  }
}

// ====================================
// 📊 الحصول على أعلى الأيام استهلاكاً
// ====================================

export async function getTopConsumptionDays(plotId, limit = 7) {
  try {
    const events = await getPumpEvents(plotId, 10000);
    const dayData = {};

    events.forEach((event) => {
      const eventDate = new Date(event.timestamp).toLocaleDateString('ar-SA');

      if (!dayData[eventDate]) {
        dayData[eventDate] = { usage: 0, eventCount: 0 };
      }

      if (event.duration) {
        dayData[eventDate].usage += event.duration * 0.1;
        dayData[eventDate].eventCount++;
      }
    });

    const sorted = Object.entries(dayData)
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => b.usage - a.usage)
      .slice(0, limit);

    return sorted;
  } catch (error) {
    console.error('❌ خطأ في الحصول على أيام الاستهلاك:', error.message);
    return [];
  }
}

// ====================================
// 📊 مقارنة شهري/سنوي
// ====================================

export async function compareMonthlyUsage(plotId, months = 12) {
  try {
    const events = await getPumpEvents(plotId, 10000);
    const comparison = {};

    events.forEach((event) => {
      const eventDate = new Date(event.timestamp);
      const monthKey = `${eventDate.getFullYear()}-${String(eventDate.getMonth() + 1).padStart(2, '0')}`;

      if (!comparison[monthKey]) {
        comparison[monthKey] = { usage: 0, eventCount: 0 };
      }

      if (event.duration) {
        comparison[monthKey].usage += event.duration * 0.1;
        comparison[monthKey].eventCount++;
      }
    });

    return comparison;
  } catch (error) {
    console.error('❌ خطأ في المقارنة الشهرية:', error.message);
    return {};
  }
}

console.log('✓ Firebase Analytics Module Loaded');
