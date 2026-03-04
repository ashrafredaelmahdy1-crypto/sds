#!/usr/bin/env node

/**
 * 🧪 سكريبت اختبار تكامل Firebase مع واجهة إدارة القطع
 * يتحقق من:
 * 1. وجود جميع الملفات المطلوبة
 * 2. صيغة الملفات صحيحة
 * 3. جميع الدوال المطلوبة موجودة
 */

const fs = require('fs');
const path = require('path');

// الألوان للطباعة
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

// إحصائيات الاختبار
let testsPassed = 0;
let testsFailed = 0;

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function testFileExists(filePath, description) {
  const fullPath = path.join(__dirname, filePath);
  if (fs.existsSync(fullPath)) {
    log(`✅ ${description}`, 'green');
    testsPassed++;
  } else {
    log(`❌ ${description} - لم يتم العثور على الملف`, 'red');
    testsFailed++;
  }
}

function testFunctionExists(filePath, functionName, description) {
  const fullPath = path.join(__dirname, filePath);
  try {
    const content = fs.readFileSync(fullPath, 'utf8');
    const functionRegex = new RegExp(`export\\s+(async\\s+)?function\\s+${functionName}\\s*\\(|export\\s+const\\s+${functionName}\\s*=`, 'g');
    
    if (functionRegex.test(content)) {
      log(`✅ ${description}`, 'green');
      testsPassed++;
    } else {
      log(`❌ ${description} - لم تجد الدالة`, 'red');
      testsFailed++;
    }
  } catch (error) {
    log(`❌ ${description} - خطأ في قراءة الملف: ${error.message}`, 'red');
    testsFailed++;
  }
}

function testHtmlElement(filePath, elementId, description) {
  const fullPath = path.join(__dirname, filePath);
  try {
    const content = fs.readFileSync(fullPath, 'utf8');
    if (content.includes(`id="${elementId}"`) || content.includes(`id='${elementId}'`)) {
      log(`✅ ${description}`, 'green');
      testsPassed++;
    } else {
      log(`❌ ${description} - العنصر غير موجود`, 'red');
      testsFailed++;
    }
  } catch (error) {
    log(`❌ ${description} - خطأ في قراءة الملف: ${error.message}`, 'red');
    testsFailed++;
  }
}

// بدء الاختبارات
log('\n' + '='.repeat(50), 'cyan');
log('🧪 اختبار تكامل Firebase مع إدارة القطع', 'cyan');
log('='.repeat(50) + '\n', 'cyan');

// 1. اختبار وجود الملفات
log('1️⃣ التحقق من وجود الملفات', 'blue');
log('-'.repeat(40), 'blue');
testFileExists('assets/js/firebase-plots.js', 'ملف firebase-plots.js');
testFileExists('assets/js/firebase-config.js', 'ملف firebase-config.js');
testFileExists('assets/js/firebase-auth.js', 'ملف firebase-auth.js');
testFileExists('pages/plots.html', 'ملف الواجهة plots.html');
testFileExists('docs/PLOTS_INTEGRATION_GUIDE.md', 'دليل التكامل');
testFileExists('docs/PLOTS_QUICK_START.md', 'دليل البدء السريع');
log('');

// 2. اختبار الدوال الأساسية
log('2️⃣ التحقق من وجود دوال Firebase الأساسية', 'blue');
log('-'.repeat(40), 'blue');
testFunctionExists('assets/js/firebase-plots.js', 'addNewPlot', 'دالة addNewPlot');
testFunctionExists('assets/js/firebase-plots.js', 'updatePlot', 'دالة updatePlot');
testFunctionExists('assets/js/firebase-plots.js', 'deletePlotFromFirebase', 'دالة deletePlotFromFirebase');
testFunctionExists('assets/js/firebase-plots.js', 'listenToPlots', 'دالة listenToPlots');
testFunctionExists('assets/js/firebase-plots.js', 'getPlotsStats', 'دالة getPlotsStats');
testFunctionExists('assets/js/firebase-plots.js', 'getPlotsByCrop', 'دالة getPlotsByCrop');
log('');

// 3. اختبار دوال الواجهة الجديدة
log('3️⃣ التحقق من دوال الواجهة الجديدة', 'blue');
log('-'.repeat(40), 'blue');
testFunctionExists('assets/js/firebase-plots.js', 'initializePlotsUI', 'دالة initializePlotsUI');
testFunctionExists('assets/js/firebase-plots.js', 'handleAddPlot', 'دالة handleAddPlot');
testFunctionExists('assets/js/firebase-plots.js', 'handleEditPlot', 'دالة handleEditPlot');
testFunctionExists('assets/js/firebase-plots.js', 'handleDeletePlot', 'دالة handleDeletePlot');
testFunctionExists('assets/js/firebase-plots.js', 'renderPlotsTable', 'دالة renderPlotsTable');
testFunctionExists('assets/js/firebase-plots.js', 'updatePlotsStatsDisplay', 'دالة updatePlotsStatsDisplay');
testFunctionExists('assets/js/firebase-plots.js', 'startPlotsListener', 'دالة startPlotsListener');
testFunctionExists('assets/js/firebase-plots.js', 'handleCropSearch', 'دالة handleCropSearch');
log('');

// 4. اختبار عناصر HTML
log('4️⃣ التحقق من عناصر الواجهة HTML', 'blue');
log('-'.repeat(40), 'blue');
testHtmlElement('pages/plots.html', 'addPlotBtn', 'زر إضافة قطعة');
testHtmlElement('pages/plots.html', 'addPlotForm', 'نموذج الإضافة');
testHtmlElement('pages/plots.html', 'editPlotForm', 'نموذج التعديل');
testHtmlElement('pages/plots.html', 'cropSearch', 'حقل البحث');
testHtmlElement('pages/plots.html', 'plotsTableBody', 'جسم الجدول');
testHtmlElement('pages/plots.html', 'plotsCount', 'عرض عدد القطع');
testHtmlElement('pages/plots.html', 'totalArea', 'عرض المساحة الإجمالية');
testHtmlElement('pages/plots.html', 'cropsStats', 'عرض إحصائيات المحاصيل');
log('');

// 5. اختبار التكامل
log('5️⃣ التحقق من التكامل', 'blue');
log('-'.repeat(40), 'blue');

// تحقق من أن firebase-auth يتم استيراده
const plotsContent = fs.readFileSync(path.join(__dirname, 'assets/js/firebase-plots.js'), 'utf8');
if (plotsContent.includes("import { getCurrentUserId }")) {
  log(`✅ تم استيراد دالة getCurrentUserId من firebase-auth`, 'green');
  testsPassed++;
} else {
  log(`❌ لم يتم العثور على استيراد getCurrentUserId`, 'red');
  testsFailed++;
}

// تحقق من أن firebase-config يتم استيراده
if (plotsContent.includes("import { database")) {
  log(`✅ تم استيراد Firebase modules`, 'green');
  testsPassed++;
} else {
  log(`❌ لم يتم العثور على استيراد Firebase modules`, 'red');
  testsFailed++;
}

// تحقق من استخدام localStorage في firebase-plots
if (plotsContent.includes("getCurrentUserId()")) {
  log(`✅ يتم استخدام getCurrentUserId للحصول على المستخدم`, 'green');
  testsPassed++;
} else {
  log(`❌ لم يتم العثور على استخدام getCurrentUserId`, 'red');
  testsFailed++;
}

log('');

// 6. اختبار الأمان
log('6️⃣ اختبارات الأمان', 'blue');
log('-'.repeat(40), 'blue');

// تحقق من وجود معالجة الأخطاء
let errorHandlingCount = (plotsContent.match(/try \{/g) || []).length;
if (errorHandlingCount > 5) {
  log(`✅ تم العثور على معالجة الأخطاء (${errorHandlingCount} كتل try-catch)`, 'green');
  testsPassed++;
} else {
  log(`⚠️ عدد كتل معالجة الأخطاء قد يكون غير كافي (${errorHandlingCount})`, 'yellow');
}

// تحقق من عدم استخدام localStorage للبيانات
if (!plotsContent.includes("localStorage.setItem('plots'") && 
    !plotsContent.includes("localStorage.getItem('plots'") &&
    !plotsContent.includes("localStorage.setItem('allPlots'")) {
  log(`✅ البيانات لا تُحفظ في localStorage (آمن)`, 'green');
  testsPassed++;
} else {
  log(`⚠️ تم العثور على استخدام localStorage للبيانات`, 'yellow');
}

log('');

// 7. النتائج النهائية
log('=' .repeat(50), 'cyan');
log(`\n📊 النتائج النهائية:\n`, 'cyan');
log(`✅ اختبارات نجحت: ${testsPassed}`, 'green');
log(`❌ اختبارات فشلت: ${testsFailed}`, testsFailed > 0 ? 'red' : 'green');

const successRate = Math.round((testsPassed / (testsPassed + testsFailed)) * 100);
log(`📈 نسبة النجاح: ${successRate}%`, successRate === 100 ? 'green' : 'yellow');

if (testsFailed === 0) {
  log('\n✨ جميع الاختبارات نجحت! النظام جاهز للاستخدام! ✨\n', 'green');
  process.exit(0);
} else {
  log('\n⚠️ يوجد بعض المشاكل التي تحتاج إلى معالجة\n', 'yellow');
  process.exit(1);
}
