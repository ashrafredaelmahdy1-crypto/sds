// ====================================
// مزرعة الأمل - نظام إدارة مياه الري
// JavaScript - الوظائف والتفاعلات
// ====================================

// ==== دوال المصادقة والتسجيل ====
function checkAuthenticationStatus() {
    // التحقق من وجود جلسة مفتوحة
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const currentPage = window.location.pathname;

    // // إذا كانت الصفحة محمية وليس هناك جلسة، أعد التوجيه إلى تسجيل الدخول
    // if (!isLoggedIn && currentPage.includes('pages/')) {
    //     window.location.href = '../index.html';
    // }
}

// ====== Admin overlay (floating admin page) ======
function createAdminOverlayIfNeeded() {
    if (document.getElementById('adminOverlay')) return;

    // inject styles
    const style = document.createElement('style');
    style.id = 'adminOverlayStyles';
    style.textContent = `
    #adminOverlay{position:fixed;inset:0;display:none;z-index:9999;align-items:center;justify-content:center}
    #adminOverlay.open{display:flex}
    #adminOverlay .overlay-backdrop{position:absolute;inset:0;background:rgba(0,0,0,0.5)}
    #adminOverlay .overlay-frame{position:relative;width:95%;height:90%;max-width:1200px;border-radius:12px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,0.45);background:#fff}
    #adminOverlay .overlay-frame iframe{width:100%;height:100%;border:0;display:block}
    #adminOverlay .overlay-close{position:absolute;top:10px;left:10px;z-index:1010;background:var(--white);border-radius:8px;padding:8px 10px;border:2px solid var(--border-color);cursor:pointer}
    `;
    document.head.appendChild(style);

    const wrap = document.createElement('div');
    wrap.id = 'adminOverlay';
    wrap.innerHTML = `
        <div class="overlay-backdrop" id="adminOverlayBackdrop"></div>
        <div class="overlay-frame">
            <button class="overlay-close" id="adminOverlayClose"><i class="fas fa-times"></i></button>
            <iframe id="adminOverlayFrame" src="" title="لوحة التحكم الرئيسية"></iframe>
        </div>
    `;
    document.body.appendChild(wrap);

    // close handlers
    document.getElementById('adminOverlayClose').addEventListener('click', closeAdminOverlay);
    document.getElementById('adminOverlayBackdrop').addEventListener('click', closeAdminOverlay);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAdminOverlay(); });
}

function openAdminOverlay() {
    createAdminOverlayIfNeeded();
    const overlay = document.getElementById('adminOverlay');
    const iframe = document.getElementById('adminOverlayFrame');
    // choose path depending on current location
    const src = window.location.pathname.includes('/pages/') ? 'admin.html' : 'pages/admin.html';
    iframe.src = src + (src.indexOf('?') === -1 ? '' : '');
    overlay.classList.add('open');
}

function closeAdminOverlay() {
    const overlay = document.getElementById('adminOverlay');
    if (!overlay) return;
    const iframe = document.getElementById('adminOverlayFrame');
    // clear iframe src to stop any activity
    iframe.src = 'about:blank';
    overlay.classList.remove('open');
}

// delegate clicks to open admin as overlay instead of navigation
document.addEventListener('click', function (e) {
    const a = e.target.closest && e.target.closest('a[href*="admin.html"]');
    if (a) {
        // only intercept internal admin links
        const href = a.getAttribute('href');
        if (!href) return;
        // allow ctrl/cmd+click to open in new tab
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
        e.preventDefault();
        openAdminOverlay();
    }
});

function handleLogin() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const rememberCheckbox = document.getElementById('remember');

    // التحقق من المدخلات
    if (!username || !password) {
        Swal.fire({
            icon: 'error',
            title: 'خطأ!',
            text: 'من فضلك أدخل اسم المستخدم وكلمة المرور',
            confirmButtonColor: '#4CAF50'
        });
        return;
    }

    // حفظ بيانات التسجيل
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('currentUser', username);

    // حفظ خيار التذكر
    if (rememberCheckbox && rememberCheckbox.checked) {
        localStorage.setItem('username', username);
    } else {
        localStorage.removeItem('username');
    }

    // إظهار إشعار النجاح
    Swal.fire({
        icon: 'success',
        title: 'مرحباً!',
        text: `مرحباً ${username}! تم تسجيل الدخول بنجاح`,
        confirmButtonColor: '#4CAF50',
        timer: 1500
    }).then(() => {
        // إعادة التوجيه إلى الصفحة الرئيسية
        window.location.href = 'pages/Home.html';
    });
}

function handleLogout() {
    Swal.fire({
        title: 'تسجيل الخروج',
        text: 'هل تريد حقاً تسجيل الخروج؟',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#4CAF50',
        cancelButtonColor: '#d33',
        confirmButtonText: 'نعم ',
        cancelButtonText: 'إلغاء',
        backdrop: true,
        allowOutsideClick: false
    }).then((result) => {
        if (result.isConfirmed) {
            // مسح بيانات الجلسة
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('currentUser');

            // عرض إشعار النجاح
            Swal.fire({
                title: 'تم بنجاح!',
                text: 'تم تسجيل الخروج بنجاح',
                icon: 'success',
                confirmButtonColor: '#4CAF50',
                confirmButtonText: 'حسناً',
                timer: 1500
            }).then(() => {
                // إعادة التوجيه إلى صفحة تسجيل الدخول
                window.location.href = '../index.html';
            });
        }
    });
}

// ==== معالج تسجيل الدخول ====
document.addEventListener('DOMContentLoaded', function () {
    // التحقق من حالة التسجيل عند الدخول للصفحات المحمية
    checkAuthenticationStatus();

    // نموذج تسجيل الدخول
    const loginForm = document.getElementById('loginForm');
    if (loginForm && !(loginForm.dataset && loginForm.dataset.skipDefaultLogin === 'true')) {
        loginForm.addEventListener('submit', function (e) {
            e.preventDefault();
            handleLogin();
        });
    }

    // زر تسجيل الخروج
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn && !(logoutBtn.dataset && logoutBtn.dataset.skipDefaultLogout === 'true')) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    // تحديث التاريخ الحالي ديناميكياً مع الإنترنت
    startDateUpdater();

    // البحث في السجلات
    const searchRecords = document.getElementById('searchRecords');
    if (searchRecords) {
        searchRecords.addEventListener('keyup', filterRecords);
    }

    // تحميل القطع المخصصة
    loadCustomPlots();

    // ===== إدارة سجلات الأسمدة =====
    // عرض سجلات الأسمدة عند تحميل الصفحة
    displayFertilizerRecords();
    updateNextScheduleCard();
    updateMonthlyConsumption();

    // زر فتح نموذج إضافة السجل
    const btnAddRecord = document.getElementById('btnAddRecord');
    if (btnAddRecord) {
        btnAddRecord.addEventListener('click', openAddRecordModal);
    }

    // نموذج حفظ السجل
    const recordForm = document.getElementById('recordForm');
    if (recordForm) {
        recordForm.addEventListener('submit', saveFertilizerRecord);
    }

    // إغلاق النموذج
    const btnCloseModal = document.getElementById('btnCloseModal');
    const btnCancelModal = document.getElementById('btnCancelModal');
    const modal = document.getElementById('recordModal');

    if (btnCloseModal) {
        btnCloseModal.addEventListener('click', closeRecordModal);
    }

    if (btnCancelModal) {
        btnCancelModal.addEventListener('click', closeRecordModal);
    }

    // إغلاق النموذج عند الضغط خارجه
    if (modal) {
        modal.addEventListener('click', function (e) {
            if (e.target === modal) {
                closeRecordModal();
            }
        });
    }

    // حفظ بيانات تذكرني
    const username = localStorage.getItem('username');
    if (username) {
        const usernameInput = document.getElementById('username');
        const rememberCheckbox = document.getElementById('remember');

        if (usernameInput) {
            usernameInput.value = username;
        }
        if (rememberCheckbox) {
            rememberCheckbox.checked = true;
        }
    }
});

// ==== وظائف الري ====
function setIrrigationMode(button, mode) {
    console.log('setIrrigationMode called with mode:', mode);
    try {
        // التحقق من أن الزر موجود
        if (!button) {
            console.error('الزر غير موجود');
            return false;
        }

        // إيجاد حاوية الأزرار
        const parent = button.closest('.plot-actions');
        if (!parent) {
            console.error('لم يتم العثور على حاوية الأزرار');
            return false;
        }

        // إزالة الحالة النشطة من جميع الأزرار
        const buttons = parent.querySelectorAll('.btn-irrigation');
        buttons.forEach(btn => {
            btn.classList.remove('active');
            btn.style.background = '';
            btn.style.color = '';
        });

        // تفعيل الزر الحالي
        button.classList.add('active');
        if (mode === 'manual') {
            button.style.background = '#f0f0f0';
            button.style.color = '#4CAF50';
        } else {
            button.style.background = '#f0f0f0';
            button.style.color = '#00BCD4';
        }

        // إظهار إشعار النجاح
        const modeText = mode === 'manual' ? 'يدوي' : 'تلقائي';
        console.log('عرض الإشعار:', modeText);
        showNotification(`تم تبديل الري إلى الوضع ${modeText}`, 'success');

        return false;
    } catch (error) {
        console.error('خطأ في setIrrigationMode:', error);
        Swal.fire({
            icon: 'error',
            title: 'خطأ!',
            text: 'حدث خطأ في معالجة الطلب: ' + error.message,
            confirmButtonColor: '#4CAF50'
        });
        return false;
    }
}

// ==== دالة التحكم بالمضخة اليدوي ====
let currentPumpStatus = 'off'; // الحالة الحالية للمضخة
let isAutoMode = false; // هل الوضع التلقائي مفعل

function controlPump(action) {
    try {
        console.log('controlPump called with action:', action);

        // التحقق من تفعيل الوضع اليدوي
        if (!isManualModeEnabled) {
            showNotification('الوضع اليدوي معطل - يرجى تفعيله أولاً', 'warning');
            console.warn('محاولة استخدام المضخة بينما الوضع اليدوي معطل');
            return false;
        }

        const pumpOnBtn = document.getElementById('pumpOnBtn');
        const pumpOffBtn = document.getElementById('pumpOffBtn');

        if (!pumpOnBtn || !pumpOffBtn) {
            console.error('لم يتم العثور على أزرار المضخة');
            return false;
        }

        // إزالة الحالة النشطة من كلا الزرين
        pumpOnBtn.classList.remove('active');
        pumpOffBtn.classList.remove('active');

        // الحصول على القطعة الحالية
        const urlParams = new URLSearchParams(window.location.search);
        const currentPlot = urlParams.get('plot') || 'rice';

        // تفعيل الزر المناسب
        if (action === 'on') {
            pumpOnBtn.classList.add('active');
            currentPumpStatus = 'on';
            // حفظ في localStorage مع الوقت
            localStorage.setItem(currentPlot + 'CurrentPumpStatus', 'on');
            localStorage.setItem(currentPlot + 'PumpStartTime', new Date().getTime());
            // إضافة سجل الري
            addIrrigationRecord(currentPlot, 'ري يدوي');
            showNotification('تم تشغيل المضخة بنجاح', 'success');
            console.log('المضخة: تشغيل');
        } else if (action === 'off') {
            pumpOffBtn.classList.add('active');
            currentPumpStatus = 'off';
            // حفظ في localStorage مع الوقت
            localStorage.setItem(currentPlot + 'CurrentPumpStatus', 'off');
            const startTime = localStorage.getItem(currentPlot + 'PumpStartTime');
            if (startTime) {
                const stopTimeMs = new Date().getTime();
                const duration = stopTimeMs - parseInt(startTime);
                localStorage.setItem(currentPlot + 'PumpLastDuration', duration);
                localStorage.setItem(currentPlot + 'PumpStopTime', stopTimeMs);

                // حفظ في سجلات المضخة للتقارير
                try {
                    let events = JSON.parse(localStorage.getItem(currentPlot + '_pumpEvents')) || [];
                    events.push({
                        start: parseInt(startTime),
                        stop: stopTimeMs,
                        duration: duration
                    });
                    localStorage.setItem(currentPlot + '_pumpEvents', JSON.stringify(events));
                } catch (e) { console.error('Error saving events', e); }
            }
            showNotification('تم إيقاف المضخة بنجاح', 'success');
            console.log('المضخة: إيقاف');
        }

        // تحديث السجلات الديناميكية
        updateIrrigationRecords(currentPlot);

        // إذا كنا في الوضع التلقائي، تحديث الحالة
        if (isAutoMode) {
            updateAutoModeStatus();
        }

        return false;
    } catch (error) {
        console.error('خطأ في controlPump:', error);
        Swal.fire({
            icon: 'error',
            title: 'خطأ!',
            text: 'حدث خطأ في التحكم بالمضخة: ' + error.message,
            confirmButtonColor: '#4CAF50'
        });
        return false;
    }
}

// ==== متغيرات التحكم في الأوضاع ====
let isManualModeEnabled = true;  // الوضع اليدوي مفعل افتراضياً
let isAutoModeEnabled = false;   // الوضع التلقائي معطل افتراضياً

// ==== دالة تبديل الوضع اليدوي ====
function toggleManualMode() {
    try {
        console.log('toggleManualMode called');

        const manualToggleBtn = document.getElementById('manualModeToggle');
        const manualControlDiv = document.getElementById('manualControlDiv');

        if (!manualToggleBtn || !manualControlDiv) {
            console.error('عناصر الوضع اليدوي غير موجودة');
            return false;
        }

        isManualModeEnabled = !isManualModeEnabled;

        if (isManualModeEnabled) {
            manualToggleBtn.classList.remove('inactive');
            manualControlDiv.style.opacity = '1';
            manualControlDiv.style.pointerEvents = 'auto';
            manualToggleBtn.innerHTML = '<i class="fas fa-toggle-on"></i><span>تفعيل</span>';
            showNotification('تم تفعيل الوضع اليدوي', 'success');
            console.log('الوضع اليدوي: مفعل');
        } else {
            manualToggleBtn.classList.add('inactive');
            manualControlDiv.style.opacity = '0.5';
            manualControlDiv.style.pointerEvents = 'none';
            manualToggleBtn.innerHTML = '<i class="fas fa-toggle-off"></i><span>معطل</span>';
            showNotification('تم تعطيل الوضع اليدوي', 'warning');
            console.log('الوضع اليدوي: معطل');
        }

        return false;
    } catch (error) {
        console.error('خطأ في toggleManualMode:', error);
        Swal.fire({
            icon: 'error',
            title: 'خطأ!',
            text: 'حدث خطأ في تبديل الوضع اليدوي: ' + error.message,
            confirmButtonColor: '#4CAF50'
        });
        return false;
    }
}

// ==== دالة تبديل الوضع التلقائي ====
function toggleAutoMode() {
    try {
        console.log('toggleAutoMode called');

        const autoToggleBtn = document.getElementById('autoModeToggle');
        const autoControlDiv = document.getElementById('autoControlDiv');

        if (!autoToggleBtn || !autoControlDiv) {
            console.error('عناصر الوضع التلقائي غير موجودة');
            return false;
        }

        isAutoModeEnabled = !isAutoModeEnabled;

        if (isAutoModeEnabled) {
            autoToggleBtn.classList.remove('inactive');
            autoControlDiv.style.opacity = '1';
            autoControlDiv.style.pointerEvents = 'auto';
            autoToggleBtn.innerHTML = '<i class="fas fa-toggle-on"></i><span>تفعيل</span>';
            showNotification('تم تفعيل الوضع التلقائي', 'success');
            console.log('الوضع التلقائي: مفعل');
        } else {
            autoToggleBtn.classList.add('inactive');
            autoControlDiv.style.opacity = '0.5';
            autoControlDiv.style.pointerEvents = 'none';
            autoToggleBtn.innerHTML = '<i class="fas fa-toggle-off"></i><span>معطل</span>';
            showNotification('تم تعطيل الوضع التلقائي', 'warning');
            console.log('الوضع التلقائي: معطل');
            isAutoMode = false;  // إيقاف الوضع التلقائي الفعلي
        }

        return false;
    } catch (error) {
        console.error('خطأ في toggleAutoMode:', error);
        Swal.fire({
            icon: 'error',
            title: 'خطأ!',
            text: 'حدث خطأ في تبديل الوضع التلقائي: ' + error.message,
            confirmButtonColor: '#4CAF50'
        });
        return false;
    }
}

// ==== دالة تفعيل الوضع التلقائي ====
function activateAutoMode() {
    try {
        console.log('activateAutoMode called');

        // التحقق من تفعيل الوضع التلقائي
        if (!isAutoModeEnabled) {
            showNotification('الوضع التلقائي معطل - يرجى تفعيله أولاً عبر زر التبديل', 'warning');
            console.warn('محاولة تفعيل الوضع التلقائي بينما هو معطل');
            return false;
        }

        const autoStatusDiv = document.getElementById('autoStatus');
        const autoBtn = event.target.closest('.mode-select-btn');

        if (!autoStatusDiv || !autoBtn) {
            console.error('عناصر الوضع التلقائي غير موجودة');
            return false;
        }

        isAutoMode = !isAutoMode;

        if (isAutoMode) {
            autoBtn.classList.add('active');
            showNotification('تم تفعيل الوضع التلقائي - سيتم الري تلقائياً', 'success');
            console.log('الوضع التلقائي: مفعل');
        } else {
            autoBtn.classList.remove('active');
            showNotification('تم تعطيل الوضع التلقائي', 'info');
            console.log('الوضع التلقائي: معطل');
        }

        updateAutoModeStatus();

        return false;
    } catch (error) {
        console.error('خطأ في activateAutoMode:', error);
        Swal.fire({
            icon: 'error',
            title: 'خطأ!',
            text: 'حدث خطأ في تفعيل الوضع التلقائي: ' + error.message,
            confirmButtonColor: '#4CAF50'
        });
        return false;
    }
}

// ==== دالة تحديث حالة الوضع التلقائي بناءً على الرطوبة ====
function updateAutoModeStatus() {
    try {
        const autoStatusDiv = document.getElementById('autoStatus');
        const autoStatusText = document.getElementById('autoStatusText');

        if (!autoStatusDiv || !autoStatusText) {
            console.error('عناصر الحالة غير موجودة');
            return;
        }

        if (!isAutoMode) {
            autoStatusDiv.classList.remove('running', 'stopped');
            autoStatusText.textContent = 'الوضع التلقائي معطل';
            return;
        }

        // الحصول على قيمة الرطوبة الحالية
        let humidityValue = 65; // قيمة افتراضية

        // محاولة الحصول على الرطوبة من الصفحة
        const humidityElement = document.querySelector('.gauge-value');
        if (humidityElement) {
            const text = humidityElement.textContent;
            const match = text.match(/\d+/);
            if (match) {
                humidityValue = parseInt(match[0]);
            }
        }

        // الحصول على عتبة الرطوبة المطلوبة
        const thresholdValue = parseInt(document.getElementById('humidityThreshold').value) || 45;

        // تحديد ما إذا كانت المضخة يجب أن تعمل
        if (humidityValue < thresholdValue) {
            // الرطوبة منخفضة - تشغيل المضخة
            autoStatusDiv.classList.remove('stopped');
            autoStatusDiv.classList.add('running');
            autoStatusText.textContent = `الرطوبة منخفضة (${humidityValue}%) - المضخة تعمل`;
            currentPumpStatus = 'on';
            console.log('الوضع التلقائي: المضخة تعمل');
        } else {
            // الرطوبة كافية - إيقاف المضخة
            autoStatusDiv.classList.remove('running');
            autoStatusDiv.classList.add('stopped');
            autoStatusText.textContent = `الرطوبة كافية (${humidityValue}%) - المضخة متوقفة`;
            currentPumpStatus = 'off';
            console.log('الوضع التلقائي: المضخة متوقفة');
        }
    } catch (error) {
        console.error('خطأ في updateAutoModeStatus:', error);
    }
}

// ==== دالة تعيين وضع القطعة (الحفاظ عليها للتوافقية) ====
function setPlotMode(mode) {
    try {
        console.log('setPlotMode called with mode:', mode);

        // العثور على جميع أزرار الوضع
        const buttons = document.querySelectorAll('.mode-btn');
        if (buttons.length === 0) {
            console.error('لم يتم العثور على أزرار الوضع');
            return false;
        }

        // إزالة الحالة النشطة من جميع الأزرار
        buttons.forEach(btn => {
            btn.classList.remove('active');
        });

        // تفعيل الزر المناسب
        buttons.forEach(btn => {
            if ((mode === 'manual' && btn.textContent.includes('يدوي')) ||
                (mode === 'auto' && btn.textContent.includes('تلقائي'))) {
                btn.classList.add('active');
                console.log('تم تفعيل الزر:', mode);
            }
        });

        const modeText = mode === 'manual' ? 'يدوي' : 'تلقائي';
        showNotification(`تم تبديل وضع التشغيل إلى ${modeText}`, 'success');

        return false;
    } catch (error) {
        console.error('خطأ في setPlotMode:', error);
        Swal.fire({
            icon: 'error',
            title: 'خطأ!',
            text: 'حدث خطأ في معالجة الطلب: ' + error.message,
            confirmButtonColor: '#4CAF50'
        });
        return false;
    }
}

// ==== دالة عرض الإشعارات ====
function showNotification(message, type = 'info') {
    try {
        // إنشاء عنصر الإشعار
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;

        // تحديد الألوان بناءً على النوع
        let bgColor = '#2196F3'; // أزرق افتراضي
        if (type === 'success') {
            bgColor = '#4CAF50'; // أخضر
        } else if (type === 'error') {
            bgColor = '#F44336'; // أحمر
        } else if (type === 'warning') {
            bgColor = '#FFC107'; // أصفر
        }

        // إضافة الأنماط
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${bgColor};
            color: white;
            padding: 16px 24px;
            border-radius: 8px;
            font-family: 'Cairo', sans-serif;
            font-weight: 600;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 1000;
            animation: slideInRight 0.3s ease-out;
            max-width: 400px;
            word-wrap: break-word;
        `;

        document.body.appendChild(notification);

        // إزالة الإشعار بعد 3 ثوانٍ
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    } catch (error) {
        console.error('خطأ في showNotification:', error);
        console.log('الرسالة:', message, 'النوع:', type);
    }
}

// ==== دالة تحديث التاريخ الحالي ====
function updateCurrentDate() {
    let dateElement = document.querySelector('.header-info span');

    // إذا لم نجد span، حاول العثور على العنصر الذي يحتوي على id currentDate
    if (!dateElement) {
        dateElement = document.getElementById('currentDate');
    }

    if (dateElement) {
        // جلب التاريخ من API خدمة الويب
        fetch('https://worldtimeapi.org/api/timezone/Africa/Cairo')
            .then(response => response.json())
            .then(data => {
                const datetime = new Date(data.datetime);
                const options = {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                };
                const formattedDate = datetime.toLocaleDateString('ar-SA', options);
                dateElement.textContent = formattedDate;
            })
            .catch(error => {
                // في حالة فشل الاتصال بالإنترنت، استخدم التاريخ المحلي
                console.warn('لم يتمكن من الاتصال بخادم الوقت، استخدام التاريخ المحلي');
                const options = {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                };
                const today = new Date();
                const formattedDate = today.toLocaleDateString('ar-SA', options);
                dateElement.textContent = formattedDate;
            });
    }
}

// ==== دالة تحديث التاريخ ديناميكياً كل دقيقة ====
function startDateUpdater() {
    // تحديث التاريخ مباشرة عند التحميل
    updateCurrentDate();

    // تحديث التاريخ كل دقيقة
    setInterval(updateCurrentDate, 60000);
}

// ==== دالة البحث في السجلات ====
function filterRecords() {
    const searchInput = document.getElementById('searchRecords').value.toLowerCase();
    const tableRows = document.querySelectorAll('.fertilizer-table tbody tr');

    tableRows.forEach(row => {
        const text = row.textContent.toLowerCase();
        if (text.includes(searchInput)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// ==== الرسوم المتحركة ====
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(30px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(30px);
        }
    }
`;
document.head.appendChild(style);

// ==== الشريط الجانبي التجاوبي ====
function setupResponsiveSidebar() {
    const sidebar = document.querySelector('.sidebar');
    if (!sidebar) return;

    // إنشاء زر toggle للشريط الجانبي على الأجهزة الصغيرة
    if (!document.querySelector('.mobile-menu-toggle')) {
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'mobile-menu-toggle';
        toggleBtn.innerHTML = '<i class="fas fa-bars"></i>';
        toggleBtn.style.cssText = 'background:var(--primary-green-dark);border:none;color:white;font-size:24px;cursor:pointer;padding:8px 12px;border-radius:6px;position:fixed;top:15px;right:15px;z-index:1001;box-shadow:0 2px 5px rgba(0,0,0,0.2);display:none;';

        document.body.appendChild(toggleBtn);

        toggleBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            sidebar.classList.toggle('expanded');
        });

        // إغلاق القائمة عند النقر خارجها
        document.addEventListener('click', function (e) {
            if (window.innerWidth < 768 && sidebar.classList.contains('expanded')) {
                if (!sidebar.contains(e.target) && e.target !== toggleBtn && !toggleBtn.contains(e.target)) {
                    sidebar.classList.remove('expanded');
                }
            }
        });
    }

    const toggleBtn = document.querySelector('.mobile-menu-toggle');
    if (window.innerWidth < 768) {
        if (toggleBtn) toggleBtn.style.display = 'block';
    } else {
        if (toggleBtn) toggleBtn.style.display = 'none';
        sidebar.classList.remove('expanded');
    }
}

window.addEventListener('resize', setupResponsiveSidebar);
setupResponsiveSidebar();

// ==== معالجة عمليات الري التلقائية ====
function simulateAutoIrrigation() {
    // محاكاة نظام الري التلقائي
    const plotCards = document.querySelectorAll('.plot-card');

    plotCards.forEach(card => {
        const humidityPercent = parseInt(card.querySelector('.percent').textContent);

        // إذا انخفضت الرطوبة عن 45%، يتم تفعيل الري التلقائي
        if (humidityPercent < 45) {
            // يمكن إضافة منطق الري هنا
            console.log('تفعيل الري التلقائي - الرطوبة منخفضة');
        }
    });
}

// تشغيل محاكاة الري التلقائية كل 5 دقائق
setInterval(simulateAutoIrrigation, 5 * 60 * 1000);

// ==== ملخص البيانات والإحصائيات ====
function generateDashboardSummary() {
    // جمع بيانات حالة المزرعة
    const summary = {
        totalPlots: document.querySelectorAll('.plot-card').length,
        activeAlerts: document.querySelectorAll('.schedule-status.pending').length,
        totalConsumption: 450, // كغ
        lastRaining: 'منذ يومين'
    };

    return summary;
}

// ==== معالج البحث المتقدم ====
function advancedSearch(query) {
    const allText = document.body.innerText.toLowerCase();

    if (allText.includes(query.toLowerCase())) {
        return true;
    }

    return false;
}

// ==== تحميل البيانات من التخزين المحلي ====
function loadUserPreferences() {
    const preferences = localStorage.getItem('userPreferences');

    if (preferences) {
        const parsed = JSON.parse(preferences);
        // تطبيق التفضيلات
        if (parsed.theme) {
            // تطبيق المظهر
        }
    }
}

// ==== حفظ بيانات الجلسة ====
function saveSessionData() {
    const sessionData = {
        lastLogin: new Date().toISOString(),
        currentPage: window.location.pathname
    };

    sessionStorage.setItem('sessionData', JSON.stringify(sessionData));
}

document.addEventListener('beforeunload', saveSessionData);

// ==== وظائف تحسين الأداء ====
// تقليل استهلاك الذاكرة للرسوم المتحركة
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = '';
        }
    });
});

document.querySelectorAll('[class*="card"]').forEach(el => {
    observer.observe(el);
});


// ==== تحسين الأداء للأجهزة الضعيفة ====
if ('requestIdleCallback' in window) {
    requestIdleCallback(() => {
        // تحميل العناصر الثقيلة
        loadHeavyContent();
    });
}

function loadHeavyContent() {
    // يمكن تحميل المحتوى الثقيل هنا
}

// ==== معالج التمرير الناعم ====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// ==== تسجيل استخدام الصفحة ====
document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
        console.log('الصفحة مخفية الآن');
    } else {
        console.log('الصفحة مرئية الآن');
    }
});

// ==== تحديث البيانات في الوقت الفعلي (محاكاة) ====
function simulateRealtimeUpdate() {
    const humidityElements = document.querySelectorAll('.progress-fill');

    humidityElements.forEach(element => {
        const parent = element.parentElement;
        const currentValue = parseInt(element.style.width);
        const randomChange = (Math.random() - 0.5) * 5;
        const newValue = Math.min(100, Math.max(0, currentValue + randomChange));
        element.style.width = newValue + '%';
    });

    // تحديث حالة الوضع التلقائي إذا كان مفعلاً
    if (isAutoMode) {
        updateAutoModeStatus();
    }
}

// تحديث البيانات كل 30 ثانية
setInterval(simulateRealtimeUpdate, 30000);

// ==== دعم الوضع المظلم (اختياري) ====
function toggleDarkMode() {
    const isDarkMode = localStorage.getItem('darkMode') === 'true';

    if (isDarkMode) {
        document.body.classList.add('dark-mode');
    }
}

// toggleDarkMode(); // فعّل هذا إذا أردت دعم الوضع المظلم

// ==== اختبارات الأداء (تطوير) ====
if (typeof performance !== 'undefined') {
    window.addEventListener('load', function () {
        const perfData = performance.timing;
        const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
        console.log('وقت تحميل الصفحة: ' + pageLoadTime + 'ms');
    });
}

// ==== معالج لوحة المفاتيح ====
document.addEventListener('keydown', function (e) {
    // Ctrl + / لعرض اختصارات لوحة المفاتيح
    if (e.ctrlKey && e.key === '/') {
        e.preventDefault();
        showNotification('اختصارات لوحة المفاتيح: (قريباً)', 'info');
    }
});

// ==== بيانات القطع الزراعية ====
const plotsData = {
    rice: {
        title: 'القطعة رقم 1 – الأرز',
        humidity: '72%',
        irrigationTimes: '3 مرات يومياً',
        irrigationDuration: '45 دقيقة',
        fertilizer: 'NPK 20-20-20',
        harvestDate: '15 ديسمبر'
    },
    potato: {
        title: 'القطعة رقم 2 – البطاطس',
        humidity: '58%',
        irrigationTimes: '2 مرة يومياً',
        irrigationDuration: '35 دقيقة',
        fertilizer: 'يوريا + بوتاسيوم',
        harvestDate: '20 نوفمبر'
    },
    corn: {
        title: 'القطعة رقم 3 – الذرة',
        humidity: '65%',
        irrigationTimes: '2 مرة يومياً',
        irrigationDuration: '40 دقيقة',
        fertilizer: 'NPK 15-15-15',
        harvestDate: '25 ديسمبر'
    }
};

// تحميل القطع المضافة من localStorage
function loadCustomPlots() {
    const customPlots = localStorage.getItem('customPlots');
    if (customPlots) {
        const customPlotsData = JSON.parse(customPlots);
        Object.assign(plotsData, customPlotsData);
        updatePlotSelector();
    }
}

// تحميل بطاقات القطع المخصصة في لوحة التحكم
function loadCustomPlotCardsInDashboard() {
    const customPlots = localStorage.getItem('customPlots');
    if (customPlots) {
        try {
            const customPlotsData = JSON.parse(customPlots);
            // إضافة كل قطعة مخصصة إلى لوحة التحكم
            Object.entries(customPlotsData).forEach(([key, data]) => {
                if (data && data.name) {
                    addPlotCardToDashboard(key, data, data.name);
                }
            });
        } catch (error) {
            console.error('خطأ في تحميل القطع المخصصة:', error);
        }
    }

    // تحديث حالات المضخات في لوحة التحكم
    updateDashboardPumpStatuses();
}

// ==== تحديث حالات المضخات في لوحة التحكم ====
function updateDashboardPumpStatuses() {
    try {
        // الحصول على حالات المضخات من localStorage
        const riceStatus = localStorage.getItem('riceCurrentPumpStatus') || currentPumpStatus;
        const potatoStatus = localStorage.getItem('potatoCurrentPumpStatus') || currentPumpStatus;
        const cornStatus = localStorage.getItem('cornCurrentPumpStatus') || currentPumpStatus;

        // تحديث عناصر لوحة التحكم
        updatePumpStatusElement('riceStatus', riceStatus);
        updatePumpStatusElement('potatoStatus', potatoStatus);
        updatePumpStatusElement('cornStatus', cornStatus);

        console.log('تم تحديث حالات المضخات في لوحة التحكم');
    } catch (error) {
        console.error('خطأ في تحديث حالات المضخات:', error);
    }
}

// ==== تحديث عنصر حالة المضخة ====
function updatePumpStatusElement(elementId, status) {
    const element = document.getElementById(elementId);
    if (!element) return;

    const greenColor = '#4CAF50';
    const redColor = '#F44336';

    if (status === 'on') {
        element.textContent = '✓ تعمل';
        element.style.color = greenColor;
        element.parentElement.style.borderColor = greenColor;
    } else {
        element.textContent = '✗ مغلقة';
        element.style.color = redColor;
        element.parentElement.style.borderColor = redColor;
    }
}

// تحديث قائمة اختيار القطع
function updatePlotSelector() {
    const selector = document.getElementById('plotSelect');
    if (!selector) return;

    // حفظ القيمة الحالية
    const currentValue = selector.value;

    // حذف الخيارات القديمة (ما عدا الثلاثة الأساسية)
    const optionsToRemove = Array.from(selector.querySelectorAll('option')).filter((_, i) => i > 2);
    optionsToRemove.forEach(opt => opt.remove());

    // إضافة القطع المخصصة
    Object.keys(plotsData).forEach(key => {
        if (!['rice', 'potato', 'corn'].includes(key)) {
            const option = document.createElement('option');
            option.value = key;
            option.textContent = plotsData[key].title;
            selector.appendChild(option);
        }
    });
}

// دالة إظهار/إخفاء نموذج إضافة قطعة
function toggleAddPlotForm() {
    const form = document.getElementById('addPlotForm');
    if (form) {
        form.style.display = form.style.display === 'none' ? 'block' : 'none';
    }
}

// دالة تحديث البطاقة في dashboard
function updateDashboardPlotCard(plotKey, plotData, name) {
    // البحث عن البطاقة في dashboard
    const plotCard = document.querySelector(`a[href="plot.html?plot=${plotKey}"] .plot-card`);
    if (!plotCard) return;

    const humidity = parseInt(plotData.humidity);

    // تحديث العنوان
    const titleElement = plotCard.querySelector('.plot-header h3');
    if (titleElement) titleElement.textContent = name;

    // تحديث الرطوبة
    const progressFill = plotCard.querySelector('.progress-fill');
    const percentElement = plotCard.querySelector('.percent');
    if (progressFill) progressFill.style.width = humidity + '%';
    if (percentElement) percentElement.textContent = humidity + '%';

    // تحديث البيانات الأخرى
    const items = plotCard.querySelectorAll('.info-item');
    if (items.length >= 4) {
        items[1].querySelector('.value').textContent = plotData.irrigationTimes;
        items[2].querySelector('.value').textContent = plotData.irrigationDuration;
        items[3].querySelector('.value').textContent = plotData.fertilizer;
        items[4].querySelector('.value').textContent = plotData.harvestDate;
    }
}

// دالة حذف بطاقة من dashboard
function removePlotCardFromDashboard(plotKey) {
    const plotCard = document.querySelector(`a[href="plot.html?plot=${plotKey}"]`);
    if (plotCard) {
        plotCard.remove();
    }
}

// ==== دالة تغيير القطعة ====
function changePlot() {
    const selector = document.getElementById('plotSelect');
    if (!selector) return;

    const selectedPlot = selector.value;
    const plotData = plotsData[selectedPlot];

    if (!plotData) {
        showNotification('بيانات القطعة غير موجودة', 'error');
        return;
    }

    // تحديث العنوان والبيانات
    const plotTitle = document.getElementById('plotTitle');
    const humidityStatus = document.getElementById('humidityStatus');
    if (plotTitle) plotTitle.textContent = plotData.title;
    if (humidityStatus) humidityStatus.textContent = 'الرطوبة: ' + plotData.humidity;

    // تحديث قيمة الرطوبة الحالية
    const humidityValue = parseInt(plotData.humidity);
    const gaugeValue = document.querySelector('.gauge-value');
    if (gaugeValue) {
        gaugeValue.innerHTML = humidityValue + '<span class="percent">%</span>';
    }

    // تحديث عتبة الرطوبة المثالية
    const humidityThreshold = document.getElementById('humidityThreshold');
    if (humidityThreshold) {
        const thresholdVal = Math.max(30, humidityValue - 15);
        humidityThreshold.value = thresholdVal;
        const thresholdValue = document.getElementById('thresholdValue');
        if (thresholdValue) thresholdValue.textContent = thresholdVal;
    }

    // تحميل حالة المضخة المحفوظة
    loadPumpStatus(selectedPlot);

    // إظهار أزرار التعديل والحذف لجميع القطع
    const editBtn = document.getElementById('editPlotBtn');
    const deleteBtn = document.getElementById('deletePlotBtn');
    if (editBtn && deleteBtn) {
        editBtn.style.display = 'flex';
        deleteBtn.style.display = 'flex';
    }
}

// ==== دالة تحميل حالة المضخة المحفوظة ====
function loadPumpStatus(plotName) {
    try {
        const savedStatus = localStorage.getItem(plotName + 'CurrentPumpStatus') || 'off';
        const pumpOnBtn = document.getElementById('pumpOnBtn');
        const pumpOffBtn = document.getElementById('pumpOffBtn');

        if (!pumpOnBtn || !pumpOffBtn) return;

        // إزالة الحالة النشطة من كلا الزرين
        pumpOnBtn.classList.remove('active');
        pumpOffBtn.classList.remove('active');

        // تفعيل الزر المناسب
        if (savedStatus === 'on') {
            pumpOnBtn.classList.add('active');
            currentPumpStatus = 'on';
        } else {
            pumpOffBtn.classList.add('active');
            currentPumpStatus = 'off';
        }

        // تحديث السجلات الديناميكية
        updateFertilizerRecords(plotName);
        updateIrrigationRecords(plotName);

        console.log('تم تحميل حالة المضخة:', savedStatus);
    } catch (error) {
        console.error('خطأ في تحميل حالة المضخة:', error);
    }
}

// ==== دالة إضافة سجل الري ====
function addIrrigationRecord(plotName, recordType) {
    try {
        const recordsKey = plotName + 'IrrigationRecords';
        let records = JSON.parse(localStorage.getItem(recordsKey)) || [];

        // الحصول على الوقت الحالي
        const now = new Date();
        const date = now.toLocaleDateString('ar-EG');
        const time = now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });

        // الحصول على مدة الري من بيانات القطعة
        const duration = plotsData[plotName]?.irrigationDuration || '30 دقيقة';

        // إضافة السجل الجديد
        const newRecord = {
            name: recordType,
            date: date + ' - ' + time,
            duration: duration + ' دقيقة'
        };

        records.unshift(newRecord); // إضافة في البداية

        // حفظ في localStorage
        localStorage.setItem(recordsKey, JSON.stringify(records));

        console.log('تم إضافة سجل ري:', newRecord);
    } catch (error) {
        console.error('خطأ في إضافة سجل الري:', error);
    }
}

// ==== دالة تحديث سجل الأسمدة ديناميكياً ====
function updateFertilizerRecords(plotName) {
    try {
        const recordsList = document.getElementById('fertilizerRecordsList');
        if (!recordsList) return;

        // الحصول على بيانات السماد من localStorage
        const fertilizerKey = plotName + 'Fertilizer';
        const savedFertilizer = localStorage.getItem(fertilizerKey) || plotsData[plotName]?.fertilizer || 'بدون سماد';

        // الحصول على السجلات المحفوظة أو إنشاء سجلات افتراضية
        const recordsKey = plotName + 'FertilizerRecords';
        let records = JSON.parse(localStorage.getItem(recordsKey)) || [];

        // إذا لم توجد سجلات، أضف السماد الحالي
        if (records.length === 0 && savedFertilizer !== 'بدون سماد') {
            const today = new Date();
            const formattedDate = today.toLocaleDateString('ar-EG');
            records.push({
                name: savedFertilizer,
                date: formattedDate,
                amount: '100 كغ'
            });
        }

        // مسح السجلات السابقة
        recordsList.innerHTML = '';

        // إضافة السجلات الجديدة
        if (records.length === 0) {
            recordsList.innerHTML = '<p style="text-align: center; color: #999; padding: 20px;">لا توجد سجلات</p>';
        } else {
            records.forEach(record => {
                const recordItem = document.createElement('div');
                recordItem.className = 'record-item';
                recordItem.innerHTML = `
                    <div class="record-icon">
                        <i class="fas fa-flask"></i>
                    </div>
                    <div class="record-info">
                        <p class="record-name">${record.name}</p>
                        <p class="record-date">${record.date}</p>
                    </div>
                    <p class="record-amount">${record.amount}</p>
                `;
                recordsList.appendChild(recordItem);
            });
        }

        console.log('تم تحديث سجل الأسمدة');
    } catch (error) {
        console.error('خطأ في تحديث سجل الأسمدة:', error);
    }
}

// ==== دالة تحديث سجل الري ديناميكياً ====
function updateIrrigationRecords(plotName) {
    try {
        const recordsList = document.getElementById('irrigationRecordsList');
        if (!recordsList) return;

        // الحصول على السجلات المحفوظة من localStorage
        const recordsKey = plotName + 'IrrigationRecords';
        let records = JSON.parse(localStorage.getItem(recordsKey)) || [];

        // إذا لم توجد سجلات، أضف سجل افتراضي
        if (records.length === 0) {
            const today = new Date();
            const formattedDate = today.toLocaleDateString('ar-EG');
            records.push({
                name: 'ري يدوي',
                date: formattedDate + ' - 06:00',
                duration: plotsData[plotName]?.irrigationDuration || '30 دقيقة'
            });
        }

        // مسح السجلات السابقة
        recordsList.innerHTML = '';

        // إضافة السجلات الجديدة
        if (records.length === 0) {
            recordsList.innerHTML = '<p style="text-align: center; color: #999; padding: 20px;">لا توجد سجلات</p>';
        } else {
            records.forEach(record => {
                const recordItem = document.createElement('div');
                recordItem.className = 'record-item';
                recordItem.innerHTML = `
                    <div class="record-icon">
                        <i class="fas fa-water"></i>
                    </div>
                    <div class="record-info">
                        <p class="record-name">${record.name}</p>
                        <p class="record-date">${record.date}</p>
                    </div>
                    <p class="record-amount">${record.duration}</p>
                `;
                recordsList.appendChild(recordItem);
            });
        }

        console.log('تم تحديث سجل الري');
    } catch (error) {
        console.error('خطأ في تحديث سجل الري:', error);
    }
}

// ==== دالة إظهار/إخفاء نموذج التعديل ====
function toggleEditPlotForm() {
    const form = document.getElementById('editPlotForm');
    const selector = document.getElementById('plotSelect');

    if (form.style.display === 'none') {
        // ملء النموذج بالبيانات الحالية
        const selectedPlot = selector.value;
        const plotData = plotsData[selectedPlot];

        if (plotData) {
            const title = plotData.title.replace('القطعة – ', '').replace('القطعة رقم \d+ – ', '');
            document.getElementById('editPlotName').value = title;
            document.getElementById('editPlotHumidity').value = parseInt(plotData.humidity);
            document.getElementById('editPlotFertilizer').value = plotData.fertilizer;
            document.getElementById('editPlotIrrigationTimes').value = parseInt(plotData.irrigationTimes);
            document.getElementById('editPlotIrrigationDuration').value = parseInt(plotData.irrigationDuration);
            document.getElementById('editPlotHarvestDate').value = plotData.harvestDate;
        }

        form.style.display = 'block';
    } else {
        form.style.display = 'none';
    }
}

// ==== دالة حفظ التعديلات ====
function saveEditedPlot() {
    const selector = document.getElementById('plotSelect');
    const selectedPlot = selector.value;

    const name = document.getElementById('editPlotName').value.trim();
    const humidity = document.getElementById('editPlotHumidity').value;
    const fertilizer = document.getElementById('editPlotFertilizer').value.trim();
    const irrigationTimes = document.getElementById('editPlotIrrigationTimes').value;
    const irrigationDuration = document.getElementById('editPlotIrrigationDuration').value;
    const harvestDate = document.getElementById('editPlotHarvestDate').value.trim();

    // التحقق من البيانات
    if (!name || !fertilizer || !harvestDate) {
        showNotification('يرجى ملء جميع الحقول المطلوبة', 'error');
        return;
    }

    // تحديث البيانات
    plotsData[selectedPlot] = {
        title: selectedPlot.startsWith('custom_') ? 'القطعة – ' + name : plotsData[selectedPlot].title,
        humidity: humidity + '%',
        irrigationTimes: irrigationTimes + ' مرة يومياً',
        irrigationDuration: irrigationDuration + ' دقيقة',
        fertilizer: fertilizer,
        harvestDate: harvestDate
    };

    // حفظ التعديلات في localStorage
    if (selectedPlot.startsWith('custom_')) {
        const customPlots = {};
        Object.keys(plotsData).forEach(key => {
            if (key.startsWith('custom_')) {
                customPlots[key] = plotsData[key];
            }
        });
        localStorage.setItem('customPlots', JSON.stringify(customPlots));
    }

    // تحديث البطاقة في dashboard
    const nameForDisplay = name;
    updateDashboardPlotCard(selectedPlot, plotsData[selectedPlot], nameForDisplay);

    // تحديث الصفحة
    toggleEditPlotForm();
    changePlot();

    showNotification('تم تحديث القطعة بنجاح!', 'success');
}

// ==== دالة حذف قطعة ====
function deletePlot() {
    const selector = document.getElementById('plotSelect');
    const selectedPlot = selector.value;

    // تأكيد الحذف
    if (confirm('هل أنت متأكد من رغبتك في حذف هذه القطعة؟')) {
        const plotName = plotsData[selectedPlot].title;

        // حذف القطعة
        delete plotsData[selectedPlot];

        // تحديث localStorage إذا كانت قطعة مخصصة
        if (selectedPlot.startsWith('custom_')) {
            const customPlots = {};
            Object.keys(plotsData).forEach(key => {
                if (key.startsWith('custom_')) {
                    customPlots[key] = plotsData[key];
                }
            });
            localStorage.setItem('customPlots', JSON.stringify(customPlots));
        }

        // حذف البطاقة من dashboard
        removePlotCardFromDashboard(selectedPlot);

        // تحديث قائمة الاختيار
        updatePlotSelector();

        // الانتقال للقطعة الأولى
        selector.value = 'rice';
        changePlot();

        showNotification(plotName + ' تم حذفها بنجاح!', 'success');
    }
}

// ==== دوال dashboard ====

// دالة إظهار/إخفاء نموذج إضافة قطعة في dashboard
function toggleDashboardAddPlotForm() {
    const form = document.getElementById('dashboardAddPlotForm');
    if (form) {
        form.style.display = form.style.display === 'none' ? 'block' : 'none';
    }
}

// دالة إضافة قطعة من dashboard
function addNewPlotFromDashboard() {
    const name = document.getElementById('dashboardNewPlotName').value.trim();
    const humidity = document.getElementById('dashboardNewPlotHumidity').value;
    const fertilizer = document.getElementById('dashboardNewPlotFertilizer').value.trim();
    const irrigationTimes = document.getElementById('dashboardNewPlotIrrigationTimes').value;
    const irrigationDuration = document.getElementById('dashboardNewPlotIrrigationDuration').value;
    const harvestDate = document.getElementById('dashboardNewPlotHarvestDate').value.trim();

    // التحقق من البيانات
    if (!name || !fertilizer || !harvestDate) {
        showNotification('يرجى ملء جميع الحقول المطلوبة', 'error');
        return;
    }

    // إنشاء مفتاح فريد للقطعة
    const plotKey = 'custom_' + Date.now();

    // إضافة البيانات
    plotsData[plotKey] = {
        title: 'القطعة – ' + name,
        humidity: humidity + '%',
        irrigationTimes: irrigationTimes + ' مرة يومياً',
        irrigationDuration: irrigationDuration + ' دقيقة',
        fertilizer: fertilizer,
        harvestDate: harvestDate
    };

    // حفظ القطع المخصصة في localStorage
    const customPlots = {};
    Object.keys(plotsData).forEach(key => {
        if (key.startsWith('custom_')) {
            customPlots[key] = plotsData[key];
        }
    });
    localStorage.setItem('customPlots', JSON.stringify(customPlots));

    // إغلاق النموذج وتفريغ الحقول
    toggleDashboardAddPlotForm();
    document.getElementById('dashboardNewPlotName').value = '';
    document.getElementById('dashboardNewPlotHumidity').value = 50;
    document.getElementById('dashboardNewPlotFertilizer').value = '';
    document.getElementById('dashboardNewPlotIrrigationTimes').value = 2;
    document.getElementById('dashboardNewPlotIrrigationDuration').value = 30;
    document.getElementById('dashboardNewPlotHarvestDate').value = '';

    // إضافة البطاقة الجديدة إلى dashboard
    addPlotCardToDashboard(plotKey, plotsData[plotKey], name);

    showNotification('تم إضافة القطعة "' + name + '" بنجاح!', 'success');
}

// دالة إضافة بطاقة قطعة إلى dashboard
function addPlotCardToDashboard(plotKey, plotData, name) {
    const plotsGrid = document.querySelector('.plots-grid');
    if (!plotsGrid) return;

    const humidity = parseInt(plotData.humidity);
    const plotCard = document.createElement('a');
    plotCard.href = 'plot.html?plot=' + plotKey;
    plotCard.style.textDecoration = 'none';
    plotCard.style.color = 'inherit';

    plotCard.innerHTML = `
        <div class="plot-card" style="cursor: pointer;">
            <div class="plot-header">
                <h3>${name}</h3>
                <span class="plot-status active">نشطة</span>
            </div>
            
            <div class="plot-content">
                <div class="plot-info">
                    <div class="info-item">
                        <label>نسبة الرطوبة</label>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${humidity}%"></div>
                        </div>
                        <span class="percent">${humidity}%</span>
                    </div>
                    
                    <div class="info-item">
                        <label>عدد مرات الري</label>
                        <p class="value">${plotData.irrigationTimes}</p>
                    </div>
                    
                    <div class="info-item">
                        <label>مدة الري</label>
                        <p class="value">${plotData.irrigationDuration}</p>
                    </div>
                    
                    <div class="info-item">
                        <label>نوع السماد</label>
                        <p class="value">${plotData.fertilizer}</p>
                    </div>
                    
                    <div class="info-item">
                        <label>الحصاد المتوقع</label>
                        <p class="value">${plotData.harvestDate}</p>
                    </div>
                </div>
            </div>
            
            <div class="plot-actions">
                <button class="btn-irrigation manual" onclick="setIrrigationMode(this, 'manual'); event.stopPropagation(); return false;">
                    <i class="fas fa-hand-paper"></i> يدوي
                </button>
                <button class="btn-irrigation auto" onclick="setIrrigationMode(this, 'auto'); event.stopPropagation(); return false;">
                    <i class="fas fa-robot"></i> تلقائي
                </button>
                <button class="btn-edit-plot" onclick="toggleDashboardEditPlotForm('${plotKey}'); event.stopPropagation(); return false;">
                    <i class="fas fa-edit"></i> تعديل
                </button>
                <button class="btn-delete-plot" onclick="deletePlotFromDashboard('${plotKey}'); event.stopPropagation(); return false;">
                    <i class="fas fa-trash"></i> حذف
                </button>
            </div>
        </div>
    `;

    plotsGrid.appendChild(plotCard);
}

// دالة إظهار/إخفاء نموذج التعديل في dashboard
function toggleDashboardEditPlotForm(plotKey) {
    const form = document.getElementById('dashboardEditPlotForm');

    if (!plotKey) {
        form.style.display = form.style.display === 'none' ? 'block' : 'none';
        return;
    }

    if (form.style.display === 'none' || !form.dataset.currentPlot) {
        // ملء النموذج بالبيانات الحالية
        const plotData = plotsData[plotKey];

        if (plotData) {
            const title = plotData.title.replace('القطعة – ', '').replace(/القطعة رقم \d+ – /, '');
            document.getElementById('dashboardEditPlotName').value = title;
            document.getElementById('dashboardEditPlotHumidity').value = parseInt(plotData.humidity);
            document.getElementById('dashboardEditPlotFertilizer').value = plotData.fertilizer;
            document.getElementById('dashboardEditPlotIrrigationTimes').value = parseInt(plotData.irrigationTimes);
            document.getElementById('dashboardEditPlotIrrigationDuration').value = parseInt(plotData.irrigationDuration);
            document.getElementById('dashboardEditPlotHarvestDate').value = plotData.harvestDate;

            form.dataset.currentPlot = plotKey;
        }

        form.style.display = 'block';
    } else {
        form.style.display = 'none';
    }
}

// دالة حفظ التعديلات من dashboard
function saveDashboardEditedPlot() {
    const form = document.getElementById('dashboardEditPlotForm');
    const plotKey = form.dataset.currentPlot;

    const name = document.getElementById('dashboardEditPlotName').value.trim();
    const humidity = document.getElementById('dashboardEditPlotHumidity').value;
    const fertilizer = document.getElementById('dashboardEditPlotFertilizer').value.trim();
    const irrigationTimes = document.getElementById('dashboardEditPlotIrrigationTimes').value;
    const irrigationDuration = document.getElementById('dashboardEditPlotIrrigationDuration').value;
    const harvestDate = document.getElementById('dashboardEditPlotHarvestDate').value.trim();

    // التحقق من البيانات
    if (!name || !fertilizer || !harvestDate) {
        showNotification('يرجى ملء جميع الحقول المطلوبة', 'error');
        return;
    }

    // تحديث البيانات
    plotsData[plotKey] = {
        title: plotKey.startsWith('custom_') ? 'القطعة – ' + name : plotsData[plotKey].title,
        humidity: humidity + '%',
        irrigationTimes: irrigationTimes + ' مرة يومياً',
        irrigationDuration: irrigationDuration + ' دقيقة',
        fertilizer: fertilizer,
        harvestDate: harvestDate
    };

    // حفظ التعديلات في localStorage
    if (plotKey.startsWith('custom_')) {
        const customPlots = {};
        Object.keys(plotsData).forEach(key => {
            if (key.startsWith('custom_')) {
                customPlots[key] = plotsData[key];
            }
        });
        localStorage.setItem('customPlots', JSON.stringify(customPlots));
    }

    // تحديث البطاقة في dashboard
    updatePlotCardInDashboard(plotKey, plotsData[plotKey], name);

    // تحديث الصفحة
    toggleDashboardEditPlotForm();

    showNotification('تم تحديث القطعة بنجاح!', 'success');
}

// دالة تحديث بطاقة القطعة في dashboard
function updatePlotCardInDashboard(plotKey, plotData, name) {
    const plotCard = document.querySelector(`a[href="plot.html?plot=${plotKey}"] .plot-card`);
    if (!plotCard) return;

    const humidity = parseInt(plotData.humidity);

    // تحديث العنوان
    plotCard.querySelector('.plot-header h3').textContent = name;

    // تحديث الرطوبة
    plotCard.querySelector('.progress-fill').style.width = humidity + '%';
    plotCard.querySelector('.percent').textContent = humidity + '%';

    // تحديث البيانات
    const items = plotCard.querySelectorAll('.info-item');
    if (items.length >= 4) {
        items[1].querySelector('.value').textContent = plotData.irrigationTimes;
        items[2].querySelector('.value').textContent = plotData.irrigationDuration;
        items[3].querySelector('.value').textContent = plotData.fertilizer;
        items[4].querySelector('.value').textContent = plotData.harvestDate;
    }
}

// دالة حذف قطعة من dashboard
function deletePlotFromDashboard(plotKey) {
    if (!plotKey.startsWith('custom_')) {
        showNotification('لا يمكن حذف القطع الأساسية', 'error');
        return;
    }

    if (confirm('هل أنت متأكد من رغبتك في حذف هذه القطعة؟')) {
        const plotName = plotsData[plotKey].title;

        // حذف القطعة
        delete plotsData[plotKey];

        // تحديث localStorage
        const customPlots = {};
        Object.keys(plotsData).forEach(key => {
            if (key.startsWith('custom_')) {
                customPlots[key] = plotsData[key];
            }
        });
        localStorage.setItem('customPlots', JSON.stringify(customPlots));

        // حذف البطاقة من dashboard
        const plotCard = document.querySelector(`a[href="plot.html?plot=${plotKey}"]`);
        if (plotCard) {
            plotCard.remove();
        }

        showNotification(plotName + ' تم حذفها بنجاح!', 'success');
    }
}

// ==== دالة ملء الجدول الزمني من سجل الأسمدة ====
let currentSchedulePage = 1;
const SCHEDULE_ITEMS_PER_PAGE = 8;

function updateFertilizerSchedule() {
    const scheduleList = document.querySelector('.schedule-list');
    if (!scheduleList) return;

    const records = loadFertilizerRecords();

    // ترتيب السجلات حسب التاريخ (من الأقدم إلى الأحدث)
    const sortedRecords = [...records].sort((a, b) => {
        return new Date(a.date) - new Date(b.date);
    });

    // حساب التقسيم الصفحات
    const totalPages = Math.ceil(sortedRecords.length / SCHEDULE_ITEMS_PER_PAGE);
    const startIndex = (currentSchedulePage - 1) * SCHEDULE_ITEMS_PER_PAGE;
    const endIndex = startIndex + SCHEDULE_ITEMS_PER_PAGE;
    const pageRecords = sortedRecords.slice(startIndex, endIndex);

    // تفريغ الجدول الزمني
    scheduleList.innerHTML = '';

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    pageRecords.forEach(record => {
        const recordDate = new Date(record.date);
        recordDate.setHours(0, 0, 0, 0);

        // حساب الفرق بالأيام
        const daysFromNow = Math.floor((recordDate - today) / (1000 * 60 * 60 * 24));

        // تحديد الحالة والألوان
        let status = 'scheduled';
        let statusText = 'مجدول';
        let iconClass = 'fas fa-list';
        let statusClass = 'scheduled';

        if (daysFromNow < 0) {
            // التاريخ مضى - أخضر
            status = 'completed';
            statusText = 'مكتمل';
            iconClass = 'fas fa-check-circle';
            statusClass = 'completed';
        } else if (daysFromNow <= 5) {
            // قريب جداً - أصفر
            status = 'pending';
            statusText = 'قادم';
            iconClass = 'fas fa-clock';
            statusClass = 'pending';
        }

        // تنسيق التاريخ
        const formattedDate = new Date(record.date).toLocaleDateString('ar-SA');

        const scheduleItem = document.createElement('div');
        scheduleItem.className = `schedule-item ${status}`;
        scheduleItem.innerHTML = `
            <div class="schedule-icon">
                <i class="${iconClass}"></i>
            </div>
            <div class="schedule-info">
                <h3>${record.type}</h3>
                <p class="schedule-date">
                    <i class="fas fa-calendar"></i> ${formattedDate}
                </p>
                <p class="schedule-quantity" style="color: var(--text-light); font-size: 13px; margin-top: 4px;">
                    الكمية: ${record.quantity} كغ
                </p>
            </div>
            <span class="schedule-status ${statusClass}">${statusText}</span>
        `;

        scheduleList.appendChild(scheduleItem);
    });

    // تحديث pagination
    updateSchedulePagination(totalPages);
}

function updateSchedulePagination(totalPages) {
    const paginationContainer = document.querySelector('.schedule-pagination');
    const pageInfo = document.getElementById('schedulePageInfo');
    const prevBtn = document.getElementById('prevSchedulePage');
    const nextBtn = document.getElementById('nextSchedulePage');

    if (!paginationContainer || totalPages <= 1) {
        if (paginationContainer) {
            paginationContainer.style.display = 'none';
        }
        return;
    }

    paginationContainer.style.display = 'flex';
    paginationContainer.style.justifyContent = 'center';
    paginationContainer.style.alignItems = 'center';

    pageInfo.textContent = `الصفحة ${currentSchedulePage} من ${totalPages}`;
    prevBtn.disabled = currentSchedulePage === 1;
    nextBtn.disabled = currentSchedulePage === totalPages;

    // إضافة مستمعي الأحداث
    prevBtn.onclick = () => {
        if (currentSchedulePage > 1) {
            currentSchedulePage--;
            updateFertilizerSchedule();
        }
    };

    nextBtn.onclick = () => {
        if (currentSchedulePage < totalPages) {
            currentSchedulePage++;
            updateFertilizerSchedule();
        }
    };
}

// ==== دالة تحديث بطاقة الموعد القادم ====
function updateNextScheduleCard() {
    const nextDateElement = document.getElementById('nextScheduleDate');
    const nextInfoElement = document.getElementById('nextScheduleInfo');

    if (!nextDateElement || !nextInfoElement) return;

    const records = loadFertilizerRecords();
    if (records.length === 0) {
        nextDateElement.textContent = '--';
        nextInfoElement.textContent = 'لا توجد أسمدة مجدولة';
        return;
    }

    // البحث عن أقرب تاريخ في المستقبل
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const futureRecords = records.filter(record => {
        const recordDate = new Date(record.date);
        recordDate.setHours(0, 0, 0, 0);
        return recordDate >= today;
    });

    if (futureRecords.length === 0) {
        // لا توجد مواعيد في المستقبل
        nextDateElement.textContent = '--';
        nextInfoElement.textContent = 'لا توجد أسمدة مجدولة';
        return;
    }

    // ترتيب السجلات حسب التاريخ واختيار الأقرب
    const sortedFuture = futureRecords.sort((a, b) => {
        return new Date(a.date) - new Date(b.date);
    });

    const nextRecord = sortedFuture[0];
    const nextDate = new Date(nextRecord.date);

    // تنسيق التاريخ
    const formattedDate = nextDate.toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const dayName = nextDate.toLocaleDateString('ar-SA', { weekday: 'long' });

    nextDateElement.textContent = formattedDate;
    nextInfoElement.textContent = `${dayName} - ${nextRecord.type} - ${nextRecord.plot}`;
}

// ==== دالة حساب الاستهلاك الشهري ====
function updateMonthlyConsumption() {
    const consumptionElement = document.getElementById('monthlyConsumption');
    const detailsElement = document.getElementById('consumptionDetails');

    if (!consumptionElement || !detailsElement) return;

    const records = loadFertilizerRecords();
    const currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();

    // تصفية السجلات للشهر الحالي فقط والتواريخ المضت (حتى اليوم الحالي)
    const monthlyRecords = records.filter(record => {
        const recordDate = new Date(record.date);
        recordDate.setHours(0, 0, 0, 0);

        const isSameMonth = recordDate.getFullYear() === currentYear && recordDate.getMonth() === currentMonth;
        const isPast = recordDate <= currentDate;

        return isSameMonth && isPast;
    });

    if (monthlyRecords.length === 0) {
        consumptionElement.textContent = '0 كغ';
        detailsElement.textContent = 'لا توجد بيانات استهلاك فعلي للشهر الحالي';
        return;
    }

    // حساب إجمالي الكمية
    const totalQuantity = monthlyRecords.reduce((sum, record) => {
        return sum + parseFloat(record.quantity || 0);
    }, 0);

    // حساب الاستهلاك حسب المنطقة/القطعة
    const consumptionByPlot = {};
    const fertilizerByPlot = {};

    monthlyRecords.forEach(record => {
        if (!consumptionByPlot[record.plot]) {
            consumptionByPlot[record.plot] = 0;
            fertilizerByPlot[record.plot] = [];
        }
        consumptionByPlot[record.plot] += parseFloat(record.quantity || 0);

        // تسجيل نوع السماد والكمية
        const fertilizerInfo = `${record.type}: ${parseFloat(record.quantity || 0).toFixed(1)} كغ`;
        if (!fertilizerByPlot[record.plot].includes(fertilizerInfo)) {
            fertilizerByPlot[record.plot].push(fertilizerInfo);
        }
    });

    // عرض النتائج
    consumptionElement.textContent = `${totalQuantity.toFixed(1)} كغ`;

    // بناء تفاصيل الاستهلاك حسب المنطقة
    let detailsHTML = '<div style="font-size: 12px; margin-top: 4px;">';
    detailsHTML += '<strong>الاستهلاك الفعلي حسب المنطقة:</strong><br>';

    Object.entries(consumptionByPlot).forEach(([plot, qty]) => {
        detailsHTML += `<span style="display: block; margin: 4px 0; padding: 4px; background: rgba(76, 175, 80, 0.05); border-radius: 4px;">`;
        detailsHTML += `<strong>${plot}:</strong> ${qty.toFixed(1)} كغ<br>`;
        detailsHTML += `<small style="color: #666;">${fertilizerByPlot[plot].join(' + ')}</small>`;
        detailsHTML += `</span>`;
    });

    detailsHTML += '</div>';
    detailsElement.innerHTML = detailsHTML;
}


// ==== دالة إضافة قطعة جديدة من plot.html ====
function addNewPlot() {
    const name = document.getElementById('newPlotName').value.trim();
    const humidity = document.getElementById('newPlotHumidity').value;
    const fertilizer = document.getElementById('newPlotFertilizer').value.trim();
    const irrigationTimes = document.getElementById('newPlotIrrigationTimes').value;
    const irrigationDuration = document.getElementById('newPlotIrrigationDuration').value;
    const harvestDate = document.getElementById('newPlotHarvestDate').value.trim();

    // التحقق من البيانات
    if (!name || !fertilizer || !harvestDate) {
        showNotification('يرجى ملء جميع الحقول المطلوبة', 'error');
        return;
    }

    // إنشاء مفتاح فريد للقطعة
    const plotKey = 'custom_' + Date.now();

    // إضافة البيانات
    plotsData[plotKey] = {
        title: 'القطعة – ' + name,
        humidity: humidity + '%',
        irrigationTimes: irrigationTimes + ' مرة يومياً',
        irrigationDuration: irrigationDuration + ' دقيقة',
        fertilizer: fertilizer,
        harvestDate: harvestDate
    };

    // حفظ القطع المخصصة في localStorage
    const customPlots = {};
    Object.keys(plotsData).forEach(key => {
        if (key.startsWith('custom_')) {
            customPlots[key] = plotsData[key];
        }
    });
    localStorage.setItem('customPlots', JSON.stringify(customPlots));

    // تحديث قائمة الاختيار
    updatePlotSelector();

    // تحديث الاختيار للقطعة الجديدة
    const selector = document.getElementById('plotSelect');
    if (selector) {
        selector.value = plotKey;
        changePlot();
    }

    // إضافة البطاقة إلى dashboard
    addPlotCardToDashboard(plotKey, plotsData[plotKey], name);

    // إغلاق النموذج وتفريغ الحقول
    toggleAddPlotForm();
    document.getElementById('newPlotName').value = '';
    document.getElementById('newPlotHumidity').value = 50;
    document.getElementById('newPlotFertilizer').value = '';
    document.getElementById('newPlotIrrigationTimes').value = 2;
    document.getElementById('newPlotIrrigationDuration').value = 30;
    document.getElementById('newPlotHarvestDate').value = '';

    showNotification('تم إضافة القطعة "' + name + '" بنجاح!', 'success');
}

// ====================================
// إدارة سجلات الأسمدة
// ====================================

// البيانات الافتراضية للأسمدة
const defaultFertilizerRecords = [
    { id: 1, date: '2025-12-15', type: 'يوريا', quantity: 120, plot: 'الأرز', status: 'مطبق', notes: 'تطبيق ناجح' },
    { id: 2, date: '2026-01-10', type: 'NPK 20-20-20', quantity: 150, plot: 'البطاطس', status: 'مطبق', notes: 'توزيع منتظم' },
    { id: 3, date: '2026-01-05', type: 'فوسفات', quantity: 100, plot: 'الذرة', status: 'مطبق', notes: '' },
    { id: 4, date: '2026-01-01', type: 'نتروجين (نترات)', quantity: 80, plot: 'جميع القطع', status: 'مطبق', notes: '' },
    { id: 5, date: '2026-01-20', type: 'بوتاسيوم', quantity: 90, plot: 'الأرز، البطاطس', status: 'مطبق', notes: '' },
    { id: 6, date: '2026-02-10', type: 'فوسفات ثنائي', quantity: 75, plot: 'الذرة', status: 'مطبق', notes: '' },
    { id: 7, date: '2026-03-15', type: 'NPK متوازن', quantity: 110, plot: 'البطاطس', status: 'مطبق', notes: '' }
];

// تحميل بيانات الأسمدة
function loadFertilizerRecords() {
    let records = localStorage.getItem('fertilizerRecords');
    if (!records) {
        localStorage.setItem('fertilizerRecords', JSON.stringify(defaultFertilizerRecords));
        return defaultFertilizerRecords;
    }
    return JSON.parse(records);
}

// عرض سجلات الأسمدة في الجدول
function displayFertilizerRecords() {
    const tableBody = document.getElementById('fertilizerTableBody');
    if (!tableBody) return;

    const records = loadFertilizerRecords();
    tableBody.innerHTML = '';

    records.forEach(record => {
        const row = document.createElement('tr');
        const statusClass = record.status === 'مطبق' ? 'applied' : record.status === 'قيد المعالجة' ? 'processing' : 'scheduled';

        row.innerHTML = `
            <td>${new Date(record.date).toLocaleDateString('ar-SA')}</td>
            <td>${record.type}</td>
            <td>${record.quantity}</td>
            <td>${record.plot}</td>
            <td><span class="status-badge ${statusClass}">${record.status}</span></td>
            <td>${record.notes || '--'}</td>
            <td>
                <button class="btn-edit" onclick="editFertilizerRecord(${record.id})" title="تعديل">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-delete" onclick="deleteFertilizerRecord(${record.id})" title="حذف">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });

    // تحديث الجدول الزمني أيضاً
    updateFertilizerSchedule();
    updateNextScheduleCard();
}

// فتح نموذج إضافة سجل جديد
function openAddRecordModal() {
    const modal = document.getElementById('recordModal');
    const form = document.getElementById('recordForm');
    const title = document.getElementById('modalTitle');

    title.textContent = 'إضافة سجل جديد';
    form.reset();

    // تعيين التاريخ الحالي
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('recordDate').value = today;

    // إزالة معرف التحديث إن وجد
    form.dataset.editId = '';

    modal.classList.add('active');
}

// إغلاق النموذج
function closeRecordModal() {
    const modal = document.getElementById('recordModal');
    modal.classList.remove('active');
}

// تعديل سجل الأسمدة
function editFertilizerRecord(recordId) {
    const records = loadFertilizerRecords();
    const record = records.find(r => r.id === recordId);

    if (!record) return;

    const modal = document.getElementById('recordModal');
    const form = document.getElementById('recordForm');
    const title = document.getElementById('modalTitle');

    title.textContent = 'تعديل السجل';

    // ملء النموذج بالبيانات الموجودة
    document.getElementById('recordDate').value = record.date;
    document.getElementById('recordFertilizerType').value = record.type;
    document.getElementById('recordQuantity').value = record.quantity;
    document.getElementById('recordPlot').value = record.plot;
    document.getElementById('recordStatus').value = record.status;
    document.getElementById('recordNotes').value = record.notes;

    form.dataset.editId = recordId;
    modal.classList.add('active');
}

// حذف سجل الأسمدة
function deleteFertilizerRecord(recordId) {
    Swal.fire({
        title: 'حذف السجل',
        text: 'هل أنت متأكد من رغبتك في حذف هذا السجل؟',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#4CAF50',
        confirmButtonText: 'حذف',
        cancelButtonText: 'إلغاء'
    }).then((result) => {
        if (result.isConfirmed) {
            let records = loadFertilizerRecords();
            records = records.filter(r => r.id !== recordId);

            localStorage.setItem('fertilizerRecords', JSON.stringify(records));
            currentSchedulePage = 1; // إعادة تعيين الصفحة
            displayFertilizerRecords();
            updateFertilizerSchedule();
            updateNextScheduleCard();
            updateMonthlyConsumption();

            Swal.fire({
                title: 'تم الحذف!',
                text: 'تم حذف السجل بنجاح',
                icon: 'success',
                confirmButtonColor: '#4CAF50',
                confirmButtonText: 'حسناً',
                timer: 1500
            });
        }
    });
}

// حفظ السجل (إضافة أو تعديل)
function saveFertilizerRecord(event) {
    event.preventDefault();

    // التحقق من صحة المدخلات
    const date = document.getElementById('recordDate').value;
    const type = document.getElementById('recordFertilizerType').value;
    const quantityInput = document.getElementById('recordQuantity').value;
    const plot = document.getElementById('recordPlot').value;
    const status = document.getElementById('recordStatus').value;
    const notes = document.getElementById('recordNotes').value;

    // التحقق من أن الكمية صحيحة
    if (!quantityInput || isNaN(parseFloat(quantityInput))) {
        Swal.fire({
            icon: 'error',
            title: 'خطأ!',
            text: 'من فضلك أدخل كمية صحيحة',
            confirmButtonColor: '#4CAF50'
        });
        return;
    }

    const quantity = parseFloat(quantityInput);

    if (!date || !type || !plot || !status) {
        Swal.fire({
            icon: 'error',
            title: 'خطأ!',
            text: 'من فضلك ملأ جميع الحقول المطلوبة',
            confirmButtonColor: '#4CAF50'
        });
        return;
    }

    const form = document.getElementById('recordForm');
    const editIdValue = form.dataset.editId;
    const editId = editIdValue ? parseInt(editIdValue) : null;

    let records = loadFertilizerRecords();
    let message = '';

    if (editId !== null) {
        // تعديل سجل موجود
        const index = records.findIndex(r => r.id === editId);
        if (index !== -1) {
            records[index] = { ...records[index], date, type, quantity, plot, status, notes };
            message = 'تم تحديث السجل بنجاح';
        } else {
            Swal.fire({
                icon: 'error',
                title: 'خطأ!',
                text: 'لم يتم العثور على السجل',
                confirmButtonColor: '#4CAF50'
            });
            return;
        }
    } else {
        // إضافة سجل جديد
        const newId = records.length > 0 ? Math.max(...records.map(r => r.id)) + 1 : 1;
        records.unshift({ id: newId, date, type, quantity, plot, status, notes });
        message = 'تم إضافة السجل بنجاح';
    }

    localStorage.setItem('fertilizerRecords', JSON.stringify(records));
    currentSchedulePage = 1; // إعادة تعيين الصفحة
    displayFertilizerRecords();
    updateFertilizerSchedule();
    updateNextScheduleCard();
    updateMonthlyConsumption();
    closeRecordModal();

    // عرض رسالة النجاح
    Swal.fire({
        icon: 'success',
        title: 'تم بنجاح!',
        text: message,
        confirmButtonColor: '#4CAF50',
        confirmButtonText: 'حسناً',
        timer: 1500
    });
}


