// ====================================
// Firebase Configuration & Initialization
// مزرعة الأمل - نظام إدارة مياه الري الذكي
// ====================================

// Firebase SDK Imports
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-app.js";
import { getDatabase, ref, set, update, get, remove, onValue, push } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-database.js";
import { getAuth, signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-auth.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-analytics.js";

// ====================================
// Firebase Configuration
// ====================================
const firebaseConfig = {
  apiKey: "AIzaSyB4_JgS0_Jkf63GSB0-IhCvG0h8OEufqcg",
  authDomain: "smartfarm-a185e.firebaseapp.com",
  databaseURL: "https://smartfarm-a185e-default-rtdb.firebaseio.com",
  projectId: "smartfarm-a185e",
  storageBucket: "smartfarm-a185e.firebasestorage.app",
  messagingSenderId: "425782465912",
  appId: "1:425782465912:web:84c86f67c333438c0f248d",
  measurementId: "G-N2GDCZPLNQ"
};

// ====================================
// Initialize Firebase
// ====================================
const app = initializeApp(firebaseConfig);

// ====================================
// Firebase Services
// ====================================
const database = getDatabase(app);
const auth = getAuth(app);
const analytics = getAnalytics(app);

// ====================================
// Export Firebase Services for Use in Other Files
// ====================================
export { 
  app, 
  database, 
  auth, 
  analytics,
  // Database functions
  ref,
  set,
  update,
  get,
  remove,
  onValue,
  push,
  // Auth functions
  signInWithEmailAndPassword,
  signOut,
  createUserWithEmailAndPassword,
  onAuthStateChanged
};

// ====================================
// Global Firebase Reference Helper
// ====================================
window.firebaseReady = true;
console.log("✓ Firebase initialized successfully!");
console.log("✓ Project: smartfarm-a185e");
console.log("✓ Database URL: https://smartfarm-a185e-default-rtdb.firebaseio.com");
