// ====================================
// Firebase Plots Management Module
// إدارة القطع الزراعية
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

function getPlotsRef(userId) {
  return ref(database, `users/${userId}/farms/main/plots`);
}

function getPlotRef(userId, plotId) {
  return ref(database, `users/${userId}/farms/main/plots/${plotId}`);
}

// ====================================
// ➕ إضافة قطعة جديدة
// ====================================

export async function addNewPlot(plotData) {
  try {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('المستخدم غير مسجل');

    const plotId = Date.now();
    const plotRef = getPlotRef(userId, plotId);

    await set(plotRef, {
      id: plotId,
      name: plotData.name,
      area: parseInt(plotData.area),
      crop: plotData.crop,
      harvestDate: plotData.harvestDate || null,
      targetHumidity: parseInt(plotData.targetHumidity) || 60,
      createdAt: Date.now(),
      farmId: 'farm_001',
      pumpId: 'pump_001',
      fertilizers: {}
    });

    console.log('✓ تم إضافة قطعة جديدة:', plotId);
    return plotId;
  } catch (error) {
    console.error('❌ خطأ في إضافة القطعة:', error.message);
    throw error;
  }
}

// ====================================
// 📖 قراءة جميع القطع
// ====================================

export async function getAllPlots() {
  try {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('المستخدم غير مسجل');

    const plotsRef = getPlotsRef(userId);
    const snapshot = await get(plotsRef);

    if (snapshot.exists()) {
      return snapshot.val();
    }
    return {};
  } catch (error) {
    console.error('❌ خطأ في قراءة القطع:', error.message);
    return {};
  }
}

// ====================================
// 📖 الاستماع للقطع في الوقت الفعلي
// ====================================

export function listenToPlots(callback) {
  try {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('المستخدم غير مسجل');

    const plotsRef = getPlotsRef(userId);

    const unsubscribe = onValue(plotsRef, (snapshot) => {
      if (snapshot.exists()) {
        console.log('📡 تحديث القطع من Firebase');
        callback(snapshot.val());
      } else {
        console.log('⚠ لا توجد قطع');
        callback({});
      }
    });

    return unsubscribe;
  } catch (error) {
    console.error('❌ خطأ في الاستماع للقطع:', error.message);
    return () => { };
  }
}

// ====================================
// 🔍 الحصول على قطعة واحدة
// ====================================

export async function getPlot(plotId) {
  try {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('المستخدم غير مسجل');

    const plotRef = getPlotRef(userId, plotId);
    const snapshot = await get(plotRef);

    if (snapshot.exists()) {
      return snapshot.val();
    }
    return null;
  } catch (error) {
    console.error('❌ خطأ في قراءة القطعة:', error.message);
    return null;
  }
}

// ====================================
// ✏️ تحديث قطعة
// ====================================

export async function updatePlot(plotId, updates) {
  try {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('المستخدم غير مسجل');

    const plotRef = getPlotRef(userId, plotId);

    // تحضير البيانات المحدثة
    const updateData = {};
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.area !== undefined) updateData.area = parseInt(updates.area);
    if (updates.crop) updateData.crop = updates.crop;
    if (updates.harvestDate) updateData.harvestDate = updates.harvestDate;
    if (updates.targetHumidity) updateData.targetHumidity = parseInt(updates.targetHumidity);

    await update(plotRef, updateData);

    console.log('✓ تم تحديث القطعة:', plotId);
    return true;
  } catch (error) {
    console.error('❌ خطأ في تحديث القطعة:', error.message);
    throw error;
  }
}

// ====================================
// 🗑️ حذف قطعة
// ====================================

export async function deletePlotFromFirebase(plotId) {
  try {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('المستخدم غير مسجل');

    const plotRef = getPlotRef(userId, plotId);
    await remove(plotRef);

    console.log('✓ تم حذف القطعة:', plotId);
    return true;
  } catch (error) {
    console.error('❌ خطأ في حذف القطعة:', error.message);
    throw error;
  }
}

// ====================================
// 🎯 عد القطع
// ====================================

export async function getPlotCount() {
  try {
    const plots = await getAllPlots();
    return Object.keys(plots).length;
  } catch (error) {
    console.error('❌ خطأ في عد القطع:', error.message);
    return 0;
  }
}

// ====================================
// 📊 الحصول على إحصائيات القطع
// ====================================

export async function getPlotsStats() {
  try {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('المستخدم غير مسجل');

    const plots = await getAllPlots();
    const stats = {
      totalCount: Object.keys(plots).length,
      totalArea: 0,
      crops: {}
    };

    Object.values(plots).forEach((plot) => {
      stats.totalArea += plot.area || 0;
      if (plot.crop) {
        stats.crops[plot.crop] = (stats.crops[plot.crop] || 0) + 1;
      }
    });

    return stats;
  } catch (error) {
    console.error('❌ خطأ في الحصول على الإحصائيات:', error.message);
    return { totalCount: 0, totalArea: 0, crops: {} };
  }
}

// ====================================
// 📦 البحث عن قطع بالمحصول
// ====================================

export async function getPlotsByCrop(cropName) {
  try {
    const plots = await getAllPlots();
    const filtered = {};

    Object.entries(plots).forEach(([key, plot]) => {
      if (plot.crop === cropName) {
        filtered[key] = plot;
      }
    });

    return filtered;
  } catch (error) {
    console.error('❌ خطأ في البحث عن القطع:', error.message);
    return {};
  }
}

// ====================================
// 🎨 ربط واجهة المستخدم بـ Firebase
// ====================================

/**
 * تهيئة جميع مستمعي الواجهة والأحداث
 */
export function initializePlotsUI() {
  try {
    console.log('🔧 تهيئة واجهة إدارة القطع...');

    // ربط زر إضافة قطعة جديدة
    const addPlotForm = document.getElementById('addPlotForm');
    const addPlotBtn = document.getElementById('addPlotBtn');

    if (addPlotForm) {
      addPlotForm.addEventListener('submit', handleAddPlot);
    }

    if (addPlotBtn) {
      addPlotBtn.addEventListener('click', toggleAddPlotForm);
    }

    // البدء في الاستماع للقطع من Firebase
    startPlotsListener();

    // تحديث الإحصائيات
    updatePlotsStatsDisplay();

    // ربط حقل البحث عن المحصول
    const cropSearchInput = document.getElementById('cropSearch');
    if (cropSearchInput) {
      cropSearchInput.addEventListener('input', handleCropSearch);
    }

    console.log('✓ تم تهيئة واجهة القطع بنجاح');
  } catch (error) {
    console.error('❌ خطأ في تهيئة الواجهة:', error.message);
  }
}

/**
 * معالج إضافة قطعة جديدة من النموذج
 */
async function handleAddPlot(e) {
  e.preventDefault();

  try {
    const form = e.target;
    const plotData = {
      name: document.getElementById('plotName')?.value,
      area: document.getElementById('plotArea')?.value,
      crop: document.getElementById('plotCrop')?.value,
      harvestDate: document.getElementById('plotHarvestDate')?.value,
      targetHumidity: document.getElementById('plotTargetHumidity')?.value
    };

    // التحقق من البيانات المطلوبة
    if (!plotData.name || !plotData.area || !plotData.crop) {
      alert('⚠️ يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    // إضافة القطعة إلى Firebase
    await addNewPlot(plotData);

    // عرض رسالة النجاح
    showNotification('✓ تم إضافة القطعة بنجاح', 'success');

    // تنظيف النموذج
    form.reset();

    // إغلاق النموذج إن أمكن
    const formContainer = document.getElementById('addPlotFormContainer');
    if (formContainer) {
      formContainer.style.display = 'none';
    }
  } catch (error) {
    showNotification(`❌ خطأ: ${error.message}`, 'error');
  }
}

/**
 * معالج تعديل قطعة موجودة
 */
export async function handleEditPlot(plotId) {
  try {
    const plot = await getPlot(plotId);
    if (!plot) {
      showNotification('❌ لم يتم العثور على القطعة', 'error');
      return;
    }

    // ملء النموذج ببيانات القطعة
    const form = document.getElementById('editPlotForm');
    if (form) {
      document.getElementById('editPlotId')?.setAttribute('value', plotId);
      document.getElementById('editPlotName')?.setAttribute('value', plot.name);
      document.getElementById('editPlotArea')?.setAttribute('value', plot.area);
      document.getElementById('editPlotCrop')?.setAttribute('value', plot.crop);
      document.getElementById('editPlotHarvestDate')?.setAttribute('value', plot.harvestDate || '');
      document.getElementById('editPlotTargetHumidity')?.setAttribute('value', plot.targetHumidity);

      // إظهار النموذج
      const editContainer = document.getElementById('editPlotFormContainer');
      if (editContainer) {
        editContainer.style.display = 'block';
      }
    }
  } catch (error) {
    showNotification(`❌ خطأ: ${error.message}`, 'error');
  }
}

/**
 * حفظ التعديلات على القطعة
 */
async function handleSaveEditPlot(e) {
  e.preventDefault();

  try {
    const plotId = document.getElementById('editPlotId')?.value;
    const updates = {
      name: document.getElementById('editPlotName')?.value,
      area: document.getElementById('editPlotArea')?.value,
      crop: document.getElementById('editPlotCrop')?.value,
      harvestDate: document.getElementById('editPlotHarvestDate')?.value,
      targetHumidity: document.getElementById('editPlotTargetHumidity')?.value
    };

    await updatePlot(plotId, updates);
    showNotification('✓ تم تحديث القطعة بنجاح', 'success');

    // إغلاق النموذج
    const editContainer = document.getElementById('editPlotFormContainer');
    if (editContainer) {
      editContainer.style.display = 'none';
    }
  } catch (error) {
    showNotification(`❌ خطأ: ${error.message}`, 'error');
  }
}

/**
 * معالج حذف قطعة
 */
export async function handleDeletePlot(plotId) {
  try {
    const confirm = window.confirm('هل أنت متأكد من حذف هذه القطعة؟');
    if (!confirm) return;

    await deletePlotFromFirebase(plotId);
    showNotification('✓ تم حذف القطعة بنجاح', 'success');
  } catch (error) {
    showNotification(`❌ خطأ: ${error.message}`, 'error');
  }
}

/**
 * بدء الاستماع للقطع من Firebase وتحديث الواجهة مباشرة
 */
function startPlotsListener() {
  try {
    listenToPlots((plots) => {
      renderPlotsTable(plots);
      updatePlotsStatsDisplay();
    });
    console.log('✓ تم بدء الاستماع للقطع من Firebase');
  } catch (error) {
    console.error('❌ خطأ في بدء الاستماع:', error.message);
  }
}

/**
 * عرض القطع في جدول (أو بطاقات)
 */
function renderPlotsTable(plots) {
  try {
    const tableBody = document.getElementById('plotsTableBody');
    const cardsContainer = document.getElementById('plotsCardsContainer');

    if (!plots || Object.keys(plots).length === 0) {
      if (tableBody) tableBody.innerHTML = '<tr><td colspan="6" style="text-align:center">لا توجد قطع</td></tr>';
      if (cardsContainer) cardsContainer.innerHTML = '<p style="text-align:center">لا توجد قطع</p>';
      return;
    }

    let html = '';
    Object.entries(plots).forEach(([id, plot]) => {
      html += `
        <tr>
          <td>${plot.name}</td>
          <td>${plot.crop}</td>
          <td>${plot.area} متر²</td>
          <td>${plot.targetHumidity}%</td>
          <td>${plot.harvestDate || 'غير محدد'}</td>
          <td>
            <button onclick="editPlot('${id}')" style="background:#FFC107; color:black; padding:5px 10px; border:none; cursor:pointer; margin-right:5px;">✏️ تعديل</button>
            <button onclick="deletePlot('${id}')" style="background:#F44336; color:white; padding:5px 10px; border:none; cursor:pointer;">🗑️ حذف</button>
          </td>
        </tr>
      `;
    });

    if (tableBody) {
      tableBody.innerHTML = html;
    }

    // إذا كان هناك حاوية البطاقات، عرضها بشكل مختلف
    if (cardsContainer) {
      let cardsHtml = '';
      Object.entries(plots).forEach(([id, plot]) => {
        cardsHtml += `
          <div style="border:1px solid #ddd; padding:15px; margin:10px; border-radius:8px; background:#f9f9f9;">
            <h3>${plot.name}</h3>
            <p><strong>المحصول:</strong> ${plot.crop}</p>
            <p><strong>المساحــــة:</strong> ${plot.area} متر²</p>
            <p><strong>الرطوبة المستهدفة:</strong> ${plot.targetHumidity}%</p>
            <p><strong>موعد الحصاد:</strong> ${plot.harvestDate || 'غير محدد'}</p>
            <button onclick="editPlot('${id}')" style="background:#FFC107; color:black; padding:8px 15px; border:none; cursor:pointer; margin-right:5px; border-radius:4px;">✏️ تعديل</button>
            <button onclick="deletePlot('${id}')" style="background:#F44336; color:white; padding:8px 15px; border:none; cursor:pointer; border-radius:4px;">🗑️ حذف</button>
          </div>
        `;
      });
      cardsContainer.innerHTML = cardsHtml;
    }

    console.log('✓ تم تحديث عرض القطع');
  } catch (error) {
    console.error('❌ خطأ في عرض القطع:', error.message);
  }
}

/**
 * تحديث عرض الإحصائيات
 */
async function updatePlotsStatsDisplay() {
  try {
    const stats = await getPlotsStats();

    // تحديث عدد القطع
    const countElement = document.getElementById('plotsCount');
    if (countElement) {
      countElement.textContent = stats.totalCount;
    }

    // تحديث المساحة الإجمالية
    const areaElement = document.getElementById('totalArea');
    if (areaElement) {
      areaElement.textContent = `${stats.totalArea} متر²`;
    }

    // تحديث عدد كل محصول
    const cropsStatsElement = document.getElementById('cropsStats');
    if (cropsStatsElement) {
      let cropsHtml = '';
      Object.entries(stats.crops).forEach(([crop, count]) => {
        cropsHtml += `<p><strong>${crop}:</strong> ${count} قطعة</p>`;
      });
      cropsStatsElement.innerHTML = cropsHtml || '<p>لا توجد محاصيل</p>';
    }

    console.log('✓ تم تحديث الإحصائيات');
  } catch (error) {
    console.error('❌ خطأ في تحديث الإحصائيات:', error.message);
  }
}

/**
 * البحث عن قطع بالمحصول
 */
async function handleCropSearch(e) {
  try {
    const cropName = e.target.value.trim();

    if (!cropName) {
      // إذا كان الحقل فارغ، عرض جميع القطع
      startPlotsListener();
      return;
    }

    const filtered = await getPlotsByCrop(cropName);
    renderPlotsTable(filtered);
    console.log(`✓ تم البحث عن القطع التي محصولها: ${cropName}`);
  } catch (error) {
    showNotification(`❌ خطأ: ${error.message}`, 'error');
  }
}

/**
 * دالة مساعدة: إظهار/إخفاء نموذج إضافة قطعة
 */
function toggleAddPlotForm() {
  const container = document.getElementById('addPlotFormContainer');
  if (container) {
    container.style.display = container.style.display === 'none' ? 'block' : 'none';
  }
}

/**
 * دالة مساعدة: عرض الإشعارات
 */
function showNotification(message, type = 'info') {
  console.log(message);

  // محاولة استخدام SweetAlert2 إن كان متاحاً
  if (typeof Swal !== 'undefined') {
    const icon = type === 'success' ? 'success' : type === 'error' ? 'error' : 'info';
    Swal.fire({
      icon: icon,
      title: message,
      timer: 2000,
      showConfirmButton: false
    });
  } else {
    // بديل بسيط إذا لم يكن SweetAlert2 متاحاً
    alert(message);
  }
}

// ====================================
// 🌐 ربط الدوال بـ window للوصول منالـ HTML
// ====================================

window.editPlot = handleEditPlot;
window.deletePlot = handleDeletePlot;
window.savePlot = handleSaveEditPlot;

console.log('✓ Firebase Plots Module Loaded');
