// ====================================
// Firebase Authentication Functions
// مزرعة الأمل - دوال المصادقة
// ====================================

import { 
  auth, 
  signInWithEmailAndPassword, 
  signOut, 
  createUserWithEmailAndPassword,
  onAuthStateChanged 
} from './firebase-config.js';

// ====================================
// 🔐 تسجيل الدخول
// ====================================
export async function handleLoginFirebase(email, password) {
  try {
    console.log('جاري محاولة تسجيل الدخول...');
    
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    console.log('✓ تم تسجيل الدخول بنجاح:', user.uid);
    
    // حفظ معرف المستخدم في localStorage
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('currentUser', user.uid);
    localStorage.setItem('userEmail', user.email);
    
    // إظهار رسالة النجاح
    Swal.fire({
      icon: 'success',
      title: 'تم تسجيل الدخول',
      text: `أهلاً وسهلاً ${user.email}`,
      timer: 2000,
      showConfirmButton: false
    });
    
    // إعادة التوجيه إلى لوحة التحكم
    setTimeout(() => {
      window.location.href = './pages/Home.html';
    }, 2000);
    
    return user;
    
  } catch (error) {
    console.error('❌ خطأ في تسجيل الدخول:', error.code, error.message);
    
    let errorMessage = 'حدث خطأ أثناء تسجيل الدخول';
    
    // معالجة أخطاء محددة
    if (error.code === 'auth/user-not-found') {
      errorMessage = 'المستخدم غير موجود';
    } else if (error.code === 'auth/wrong-password') {
      errorMessage = 'كلمة المرور غير صحيحة';
    } else if (error.code === 'auth/invalid-email') {
      errorMessage = 'البريد الإلكتروني غير صالح';
    } else if (error.code === 'auth/user-disabled') {
      errorMessage = 'الحساب معطل';
    } else if (error.code === 'auth/too-many-requests') {
      errorMessage = 'محاولات كثيرة جداً، حاول لاحقاً';
    }
    
    Swal.fire({
      icon: 'error',
      title: 'خطأ في تسجيل الدخول',
      text: errorMessage,
      confirmButtonText: 'حاول مرة أخرى'
    });
    
    throw error;
  }
}

// ====================================
// 🚪 تسجيل الخروج
// ====================================
export async function handleLogoutFirebase() {
  try {
    console.log('جاري تسجيل الخروج...');
    
    // محاولة تسجيل الخروج من Firebase (إن كان متصل)
    try {
      await signOut(auth);
    } catch (firebaseError) {
      console.log('لم يتم الاتصال بـ Firebase، سيتم تسجيل الخروج محلياً');
    }
    
    console.log('✓ تم تسجيل الخروج بنجاح');
    
    // حذف بيانات المستخدم من localStorage
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('rememberedUsername');
    
    // إظهار رسالة التأكيد
    Swal.fire({
      icon: 'success',
      title: 'تم تسجيل الخروج',
      text: 'شكراً لاستخدامك مزرعة الأمل',
      timer: 2000,
      showConfirmButton: false
    });
    
    // إعادة التوجيه إلى صفحة تسجيل الدخول (حساب المسار بحيث يعمل محلياً وعلى GitHub Pages)
    setTimeout(() => {
      try {
        const path = window.location.pathname || '/';
        let indexPath = '/index.html';
        if (path.includes('/pages/')) {
          indexPath = path.replace(/\/pages\/.*$/, '/index.html');
        }
        window.location.href = window.location.origin + indexPath;
      } catch (e) {
        // كحل احتياطي بسيط
        window.location.href = '/index.html';
      }
    }, 2000);
    
  } catch (error) {
    console.error('❌ خطأ في تسجيل الخروج:', error.message);
    
    Swal.fire({
      icon: 'error',
      title: 'خطأ',
      text: 'فشل تسجيل الخروج: ' + error.message
    });
  }
}

// ====================================
// 📝 إنشاء حساب جديد
// ====================================
export async function createUserAccount(email, password, passwordConfirm) {
  try {
    // التحقق من تطابق كلمات المرور
    if (password !== passwordConfirm) {
      throw new Error('كلمات المرور غير متطابقة');
    }
    
    // التحقق من طول كلمة المرور
    if (password.length < 6) {
      throw new Error('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
    }
    
    console.log('جاري إنشاء حساب جديد...');
    
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    console.log('✓ تم إنشاء الحساب بنجاح:', user.uid);
    
    Swal.fire({
      icon: 'success',
      title: 'تم إنشاء الحساب',
      text: 'يمكنك الآن تسجيل الدخول',
      confirmButtonText: 'نعم'
    });
    
    return user;
    
  } catch (error) {
    console.error('❌ خطأ في إنشاء الحساب:', error.message);
    
    let errorMessage = 'حدث خطأ أثناء إنشاء الحساب';
    
    if (error.code === 'auth/email-already-in-use') {
      errorMessage = 'هذا البريد الإلكتروني مستخدم بالفعل';
    } else if (error.code === 'auth/invalid-email') {
      errorMessage = 'البريد الإلكتروني غير صالح';
    } else if (error.code === 'auth/operation-not-allowed') {
      errorMessage = 'المصادقة غير مفعلة';
    } else if (error.message.includes('كلمات المرور')) {
      errorMessage = error.message;
    }
    
    Swal.fire({
      icon: 'error',
      title: 'خطأ',
      text: errorMessage
    });
    
    throw error;
  }
}

// ====================================
// 🔍 التحقق من حالة المستخدم
// ====================================
export function monitorAuthState(callback) {
  onAuthStateChanged(auth, (user) => {
    if (user) {
      console.log('✓ المستخدم مسجل دخول:', user.uid);
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('currentUser', user.uid);
      localStorage.setItem('userEmail', user.email);
      callback(user);
    } else {
      console.log('⚠ المستخدم غير مسجل دخول');
      localStorage.removeItem('isLoggedIn');
      localStorage.removeItem('currentUser');
      localStorage.removeItem('userEmail');
      callback(null);
    }
  });
}

// ====================================
// ✅ التحقق من المصادقة
// ====================================
export function checkAuthenticationStatus() {
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  const currentUser = localStorage.getItem('currentUser');
  
  if (!isLoggedIn || !currentUser) {
    console.log('⚠ المستخدم غير مسجل دخول - إعادة توجيه...');
    window.location.href = '../../index.html';
    return false;
  }
  
  console.log('✓ المستخدم مصرح:', currentUser);
  return true;
}

// ====================================
// 📊 الحصول على معرف المستخدم الحالي
// ====================================
export function getCurrentUserId() {
  return localStorage.getItem('currentUser');
}

// ====================================
// 📧 الحصول على بريد المستخدم
// ====================================
export function getCurrentUserEmail() {
  return localStorage.getItem('userEmail');
}

console.log('✓ Firebase Auth Module Loaded');
