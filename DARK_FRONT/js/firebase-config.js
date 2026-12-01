// Firebase Web App configuration for the DARK FRONT project.
// These values are public client-side settings, not Admin SDK credentials.
export const firebaseConfig = {
  apiKey: "AIzaSyA3LP18t7geoOauQaTvO_g-kjKS-TMRf1s",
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
