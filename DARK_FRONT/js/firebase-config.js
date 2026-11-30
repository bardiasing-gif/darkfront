// تنظیمات عمومی Firebase Web App را از Firebase Console اینجا قرار بده.
// این مقادیر برای اپ وب عمومی هستند؛ هرگز کلید خصوصی Admin SDK را اینجا نگذار.
export const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  appId: ""
};
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain &&
  firebaseConfig.projectId && firebaseConfig.appId
);
