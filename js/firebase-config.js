// تنظیمات عمومی Firebase Web App پروژه DARK FRONT
// این مقادیر برای اپ وب هستند؛ کلید خصوصی Admin SDK را هرگز اینجا قرار نده.
export const firebaseConfig = {
  apiKey: "AIzaSyAyA3LP18t7geo0auQaTvO_g-kjKS-TMRf1s",
  authDomain: "dark-front.firebaseapp.com",
  projectId: "dark-front",
  storageBucket: "dark-front.firebasestorage.app",
  messagingSenderId: "977757261093",
  appId: "1:977757261093:web:20005f0fc8fe2e8fdd1ecc"
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.authDomain &&
  firebaseConfig.projectId &&
  firebaseConfig.appId
);
