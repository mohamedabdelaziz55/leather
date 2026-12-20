/* =========================================================
   إعدادات Firebase
   الصق هنا الـ firebaseConfig من:
   Firebase Console ← Project settings ← Your apps ← Web app
   البيانات دي مش سرية (بتبقى ظاهرة في أي موقع شغال بـ Firebase)،
   الحماية الحقيقية في firestore.rules.
   لو سبتها null المتجر بيشتغل ديمو على المتصفح (localStorage).
   ========================================================= */
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyCvawm1QQqhDe9ybs8j9fGvtONXy3L7kHU",
  authDomain: "mofed-store.firebaseapp.com",
  projectId: "mofed-store",
  storageBucket: "mofed-store.firebasestorage.app",
  messagingSenderId: "1075052378905",
  appId: "1:1075052378905:web:c15e2b4d4009208008a388"
};

/* تجربة محلية على Firebase Emulator: افتح http://localhost:5500/?emu=1 */
(() => {
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  if (local && /[?&]emu=1/.test(location.search)) sessionStorage.setItem("mofed_emu", "1");
  if (local && /[?&]emu=0/.test(location.search)) sessionStorage.removeItem("mofed_emu");
  if (local && sessionStorage.getItem("mofed_emu") === "1")
    window.FIREBASE_CONFIG = { apiKey: "demo-key", authDomain: "demo-mofed.firebaseapp.com", projectId: "demo-mofed", emulator: true };
})();
