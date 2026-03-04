// ====================================
// صفحة التقارير - مزرعة الأمل
// ====================================

export let consumptionChart = null;

import { getPumpEvents } from './firebase-pump.js';

// ==== دالة تصدير التقرير كـ PDF ====
// دالة عامة لتصدير أي عنصر كـ PDF
function exportElementPDF(elementSelector, filePrefix) {
    const element = document.querySelector(elementSelector);
    if (!element) {
        Swal.fire({
            title: 'خطأ!',
            text: 'العنصر المحدد غير موجود',
            icon: 'error',
            confirmButtonColor: '#4CAF50'
        });
        return;
    }

    // أضف كلاس مؤقت للتصدير
    document.documentElement.classList.add('pdf-export');

    const options = {
        margin: 10,
        filename: `${filePrefix}_${new Date().toLocaleDateString('ar-EG')}.pdf`,
        image: { type: 'jpeg', quality: 1.0 },
        html2canvas: { scale: 5, useCORS: true, backgroundColor: '#ffffff' },
        jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
    };

    Swal.fire({
        title: 'جاري تصدير التقرير...',
        text: 'يرجى الانتظار',
        icon: 'info',
        didOpen: () => Swal.showLoading(),
        allowOutsideClick: false,
        allowEscapeKey: false
    });

    window.scrollTo(0, 0);

    setTimeout(async () => {
        try {
            await html2pdf().set(options).from(element).save();
            Swal.fire({
                title: 'تم بنجاح!',
                text: 'تم تحميل التقرير بنجاح',
                icon: 'success',
                confirmButtonColor: '#4CAF50'
            });
        } catch (err) {
            console.error('خطأ في التصدير:', err);
            Swal.fire({
                title: 'خطأ!',
                text: 'حدث خطأ أثناء تصدير التقرير',
                icon: 'error',
                confirmButtonColor: '#4CAF50'
            });
        } finally {
            document.documentElement.classList.remove('pdf-export');
        }
    }, 300);
}

// دالة تصدير تقرير المضخات (يشمل العنوان + المحتوى)
function exportPumpReportPDF() {
    exportElementPDF('#pumpSection', 'تقرير_المضخات');
}

// دالة تصدير تقرير الأسمدة (يشمل العنوان + المحتوى)
function exportFertilizerReportPDF() {
    exportElementPDF('#fertilizerSection', 'تقرير_الأسمدة');
}


// ==== عرض جداول أحداث المضخات لكل قطعة حصراً من Firebase ====
async function renderPumpEvents(plots) {
    const container = document.getElementById('pumpEventsContainer');
    if (!container) return;
    container.innerHTML = '<div style="text-align:center; padding:20px; color:#999;"><i class="fas fa-spinner fa-spin"></i> جاري التحميل ...</div>';

    // Since in the new architecture all logs are under farm_001, we just do one call.
    let events = [];
    try {
        events = await getPumpEvents('farm_001', 100);
    } catch (e) {
        console.error('Error fetching pump events', e);
        container.innerHTML = '<div class="empty-message"><p>خطأ في جلب بيانات المضخة</p></div>';
        return;
    }

    container.innerHTML = '';

    const section = document.createElement('div');
    section.className = 'plot-events-section';
    section.innerHTML = `<h3 style="margin-top: var(--spacing-md);">سجل تشغيل وإيقاف المضخة</h3>`;

    const tableWrap = document.createElement('div');
    tableWrap.className = 'table-responsive';

    const table = document.createElement('table');
    table.className = 'reports-table';

    const thead = document.createElement('thead');
    thead.innerHTML = `
        <tr>
            <th>التاريخ</th>
            <th>الوقت</th>
            <th>العملية</th>
            <th>السبب / النمط</th>
            <th>مدة التشغيل</th>
            <th>رطوبة التربة وقتها</th>
        </tr>
    `;
    table.appendChild(thead);

    const tbody = document.createElement('tbody');

    if (!events || events.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6"><div class="empty-message"><i class="fas fa-inbox"></i><p>لا توجد سجلات تشغيل للمضخة</p></div></td></tr>`;
    } else {
        events.forEach(ev => {
            const tr = document.createElement('tr');

            const timestamp = ev.timestamp || Date.now();
            const dateObj = new Date(timestamp);

            const dateText = dateObj.toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });
            const timeText = dateObj.toLocaleTimeString('ar-EG');

            let actionText = ev.action === 'pump_on' ? '🟢 تشغيل' : (ev.action === 'pump_off' ? '🔴 إيقاف' : ev.action);
            let reasonText = ev.reason === 'manual' ? 'يدوي' : (ev.reason === 'auto_threshold' ? 'تلقائي (تغيّر الرطوبة)' : ev.reason);
            let durationText = (ev.duration && ev.duration > 0) ? formatDuration(ev.duration * 1000) : '--';
            let moistureText = ev.moisture !== undefined ? ev.moisture + '%' : '--';

            tr.innerHTML = `
                <td>${dateText}</td>
                <td>${timeText}</td>
                <td><strong>${actionText}</strong></td>
                <td>${reasonText}</td>
                <td>${durationText}</td>
                <td>${moistureText}</td>
            `;

            tbody.appendChild(tr);
        });
    }

    table.appendChild(tbody);
    tableWrap.appendChild(table);
    section.appendChild(tableWrap);
    container.appendChild(section);
}

// ==== دالة تحميل سجلات الأسمدة من Firebase أو localStorage ====
function loadFertilizerRecords() {
    if (window.getFertilizerRecords) {
        return window.getFertilizerRecords();
    }
    try {
        const saved = localStorage.getItem('fertilizersData');
        if (saved) return JSON.parse(saved);
    } catch (e) { }
    return [];
}

// ==== دالة تحميل بيانات القطع من Firebase أو localStorage ====
function loadPlotsData() {
    if (window.getPlotsData) {
        return window.getPlotsData();
    }
    try {
        const s = localStorage.getItem('plotsData');
        if (s) {
            const parsed = JSON.parse(s);
            if (Array.isArray(parsed)) return parsed;
        }
    } catch (e) { }
    return [
        { id: 1, name: 'قطعة الطماطم' },
        { id: 2, name: 'قطعة الخيار' }
    ];
}

// document.addEventListener('DOMContentLoaded', function() {
//     // التحقق من المصادقة
//     checkAuthenticationStatus();

//     // تحميل التقارير
//     generateReports();

//     // زر تسجيل الخروج
//     const logoutBtn = document.getElementById('logoutBtn');
//     if (logoutBtn) {
//         logoutBtn.addEventListener('click', handleLogout);
//     }
// });

// ==== دالة إنشاء التقارير ====
function generateReports() {
    const records = loadFertilizerRecords();
    const plots = loadPlotsData();

    // حساب البيانات للشهر الحالي والسابق
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();

    const currentMonthData = getMonthData(records, currentYear, currentMonth);
    const previousMonthData = getMonthData(records, currentYear, currentMonth - 1);

    // تحديث تقرير المضخات
    updatePumpStatusReport(plots);

    // تحديث جداول أحداث المضخات لكل قطعة
    renderPumpEvents(plots);

    // تحديث تقارير الأسمدة حسب الشهرين
    updateFertilizerMonthlyReport(records, plots, currentYear, currentMonth);

    // تحديث ملخص الاستهلاك
    updateSummaryCards(currentMonthData, previousMonthData, currentMonth, currentYear);
}

// ==== دالة تحويل الملي ثانية إلى صيغة ساعات:دقائق:ثواني ====
function formatDuration(milliseconds) {
    if (!milliseconds || milliseconds <= 0) return '--';

    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
        return `${hours}س ${minutes}د ${seconds}ث`;
    } else if (minutes > 0) {
        return `${minutes}د ${seconds}ث`;
    } else {
        return `${seconds}ث`;
    }
}

// ==== دالة تقرير المضخات ====
function updatePumpStatusReport(plots) {
    const tbody = document.getElementById('pumpStatusTable');
    if (!tbody) return;

    tbody.innerHTML = '';

    // عرض حالة المضخات لكل قطعة من بيانات admin
    plots.forEach(plot => {
        const row = document.createElement('tr');
        // الحصول على حالة المضخة من بيانات admin
        const pumpStatus = plot.pumpStatus || 'off';

        // محاولة قراءة أزمنة المضخة من localStorage باستخدام مفاتيح متعددة
        const candidates = [];
        if (plot.id !== undefined && plot.id !== null) candidates.push(String(plot.id));
        if (plot.key) candidates.push(String(plot.key));
        if (plot.slug) candidates.push(String(plot.slug));
        if (plot.name) candidates.push(String(plot.name));
        if (plot.title) candidates.push(String(plot.title));

        let startMs = null;
        let stopMs = null;
        let lastDuration = null;

        for (const c of candidates) {
            const s = localStorage.getItem(c + 'PumpStartTime');
            const st = localStorage.getItem(c + 'PumpStopTime');
            const ld = localStorage.getItem(c + 'PumpLastDuration');
            if (s) startMs = parseInt(s);
            if (st) stopMs = parseInt(st);
            if (ld) lastDuration = parseInt(ld);
            if (startMs || (stopMs && lastDuration)) break;
        }

        // إذا لم نجد startMs مباشرة، حاول حسابه من stopMs - lastDuration
        if (!startMs && stopMs && lastDuration) {
            startMs = stopMs - lastDuration;
        }

        // تنسيق التاريخ والوقت من وقت البدء إن وجد
        let dateText = '--';
        let timeText = '--';
        let durationText = '--';

        if (startMs && !isNaN(startMs)) {
            const startDate = new Date(startMs);
            dateText = startDate.toLocaleDateString('ar-EG', { year: 'numeric', month: 'numeric', day: 'numeric' });
            timeText = startDate.toLocaleTimeString('ar-EG');

            // مدة التشغيل: إذا توفر lastDuration استخدمه، وإلا إذا المضخة تعمل الآن فاحسب حتى الآن
            if (lastDuration && !isNaN(lastDuration) && lastDuration > 0) {
                durationText = formatDuration(lastDuration);
            } else if (pumpStatus === 'on') {
                const now = Date.now();
                durationText = formatDuration(now - startMs);
            } else {
                durationText = '--';
            }
        } else if (lastDuration && !isNaN(lastDuration)) {
            // في حال لم نجد وقت البدء، لكن لدينا مدة محفوظة
            durationText = formatDuration(lastDuration);
        }

        row.innerHTML = `
            <td><strong>${plot.name || plot.title || 'غير معروفة'}</strong></td>
            <td>${dateText}</td>
            <td>${timeText}</td>
            <td>${durationText}</td>
        `;

        tbody.appendChild(row);
    });

    if (plots.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4"><div class="empty-message"><i class="fas fa-inbox"></i><p>لا توجد قطع زراعية</p></div></td></tr>';
    }
}

// ==== دالة تقرير الأسمدة الشهري ====
function updateFertilizerMonthlyReport(records, plots, currentYear, currentMonth) {
    const currentMonthRecords = getMonthRecords(records, currentYear, currentMonth);

    // جمع سجلات آخر 6 شهور سابقة
    const previousMonthsRecords = [];
    for (let i = 1; i <= 6; i++) {
        let month = currentMonth - i;
        let year = currentYear;
        if (month < 0) {
            month += 12;
            year -= 1;
        }
        const monthRecords = getMonthRecords(records, year, month);
        previousMonthsRecords.push(...monthRecords);
    }

    // ملء جدول الشهر الحالي
    updateFertilizerMonthTable('fertilizerCurrentMonthTable', currentMonthRecords, plots);

    // ملء جدول الشهور السابقة
    updateFertilizerMonthTable('fertilizerPreviousMonthsTable', previousMonthsRecords, plots);
}

// ==== دالة الحصول على سجلات الشهر ====
function getMonthRecords(records, year, month) {
    return records.filter(record => {
        let recordDate;
        // جرّب حقول التاريخ المختلفة من admin و fertilizers
        if (record.dateISO) recordDate = new Date(record.dateISO);
        else if (record.date) recordDate = new Date(record.date);
        else if (record.recordDateISO) recordDate = new Date(record.recordDateISO);
        else recordDate = new Date('');

        if (isNaN(recordDate)) return false;

        const recordYear = recordDate.getFullYear();
        const recordMonth = recordDate.getMonth();

        return recordYear === year && recordMonth === month;
    });
}

// ==== دالة ملء جدول الأسمدة الشهري ====
function updateFertilizerMonthTable(tableId, records, plots) {
    const tbody = document.getElementById(tableId);
    if (!tbody) return;

    tbody.innerHTML = '';

    if (records.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4"><div class="empty-message"><i class="fas fa-inbox"></i><p>لا توجد سجلات أسمدة لهذا الشهر</p></div></td></tr>';
        return;
    }

    records.forEach(record => {
        const row = document.createElement('tr');

        // البحث عن اسم القطعة من بيانات admin
        let plotName = 'غير معروفة';
        if (record.plotId && Array.isArray(plots)) {
            const plot = plots.find(p => p.id == record.plotId);
            if (plot) plotName = plot.name || plot.title || 'غير معروفة';
        }

        // تنسيق التاريخ من حقول admin
        let dateText = '---';
        if (record.dateISO) {
            dateText = new Date(record.dateISO).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });
        } else if (record.date) {
            dateText = new Date(record.date).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });
        }

        // اسم السماد من حقول admin
        const fertilizerName = record.name || record.quantity || '---';
        const quantity = record.quantity || '---';
        const price = record.price || 0;
        const totalPrice = (parseFloat(quantity) * parseFloat(price)).toFixed(2);

        row.innerHTML = `
            <td>${plotName}</td>
            <td>${fertilizerName}</td>
            <td>${quantity}</td>
            <td>${dateText}</td>
            <td>${totalPrice} ريال</td>
        `;

        tbody.appendChild(row);
    });
}

// ==== دالة الحصول على بيانات الشهر ====
function getMonthData(records, year, month) {
    const data = {
        totalQuantity: 0,
        byType: {},
        byPlot: {},
        count: 0
    };

    const monthRecords = getMonthRecords(records, year, month);

    monthRecords.forEach(record => {
        // استخدم حقل quantity من بيانات admin
        const qty = parseFloat(record.quantity || 0);

        data.totalQuantity += qty;
        data.count++;

        // حسب نوع السماد (name من admin)
        const fertType = record.name || 'عام';
        if (!data.byType[fertType]) {
            data.byType[fertType] = 0;
        }
        data.byType[fertType] += qty;
    });

    return data;
}

// ==== دالة تحديث بطاقات الملخص ====
function updateSummaryCards(currentMonth, previousMonth, currentMonthNum, currentYear) {
    const monthNames = [
        'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
        'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
    ];

    // الشهر الحالي
    document.getElementById('currentMonthTotal').textContent = `${currentMonth.totalQuantity.toFixed(1)} كغ`;
    document.getElementById('currentMonthLabel').textContent = `${monthNames[currentMonthNum]} ${currentYear}`;

    // الشهر السابق
    document.getElementById('previousMonthTotal').textContent = `${previousMonth.totalQuantity.toFixed(1)} كغ`;
    const prevMonth = currentMonthNum === 0 ? 11 : currentMonthNum - 1;
    const prevYear = currentMonthNum === 0 ? currentYear - 1 : currentYear;
    document.getElementById('previousMonthLabel').textContent = `${monthNames[prevMonth]} ${prevYear}`;

    // المقارنة
    const comparisonValue = document.getElementById('comparisonValue');
    const comparisonText = document.getElementById('comparisonText');

    if (previousMonth.totalQuantity === 0) {
        comparisonValue.textContent = '--';
        comparisonText.textContent = 'لا يوجد بيانات الشهر السابق';
    } else {
        const difference = currentMonth.totalQuantity - previousMonth.totalQuantity;
        const percentage = ((difference / previousMonth.totalQuantity) * 100).toFixed(1);

        if (difference > 0) {
            comparisonValue.textContent = `↑ ${percentage}%`;
            comparisonValue.style.color = '#FF9800';
        } else if (difference < 0) {
            comparisonValue.textContent = `↓ ${Math.abs(percentage)}%`;
            comparisonValue.style.color = '#4CAF50';
        } else {
            comparisonValue.textContent = '=';
            comparisonValue.style.color = '#666';
        }

        comparisonText.textContent = `الفرق: ${Math.abs(difference).toFixed(1)} كغ`;
    }
}

// ==== دالة تحديث جدول نوع السماد ====
function updateFertilizerTypesTable(records, currentYear, currentMonth) {
    // دالة محذوفة - لم تعد مستخدمة في التقرير الجديد
}

// ==== دالة تحديث جدول المنطقة ====
function updatePlotsTable(records, currentYear, currentMonth) {
    // دالة محذوفة - لم تعد مستخدمة في التقرير الجديد
}

// ==== دالة تحديث جدول آخر 12 شهر ====
function updateLast12MonthsTable(records, currentYear) {
    // دالة محذوفة - لم تعد مستخدمة في التقرير الجديد
}

// ==== دالة رسم المخطط البياني ====
function generateConsumptionChart(records, currentYear, currentMonth) {
    // دالة محذوفة - لم تعد مستخدمة في التقرير الجديد
}

export { exportElementPDF, exportPumpReportPDF, exportFertilizerReportPDF, renderPumpEvents, generateReports, updateFertilizerMonthlyReport, updateSummaryCards };
