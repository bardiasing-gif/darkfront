import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { firebaseConfig, isFirebaseConfigured } from "./firebase-config.js";
const $ = (id) => document.getElementById(id);
const status = $("authStatus"), message = $("authMessage");
const signInButton = $("googleSignIn"), signOutButton = $("googleSignOut");
function setStatus(title, detail) {
  if (status) status.textContent = title;
  if (message) message.textContent = detail;
}
function explain(error) {
  const code = error?.code || "unknown";
  if (code.includes("unauthorized-domain")) return "دامنه فعلی را در Firebase Console بخش Authentication → Settings → Authorized domains اضافه کن.";
  if (code.includes("network")) return "اتصال اینترنت را بررسی کن و دوباره تلاش کن.";
  return `کد خطا: ${code}. تنظیمات Firebase و فعال بودن Google provider را بررسی کن.`;
}
if (!isFirebaseConfigured) {
  setStatus("ورود هنوز راه‌اندازی نشده", "فایل js/firebase-config.js را با تنظیمات Web App پروژه Firebase تکمیل کن؛ سپس ورود گوگل فعال می‌شود.");
  if (signInButton) { signInButton.disabled = true; signInButton.textContent = "ابتدا تنظیم Firebase را کامل کن"; }
} else {
  try {
    const app = initializeApp(firebaseConfig), auth = getAuth(app);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    getRedirectResult(auth).catch(error => { console.error(error); setStatus("ورود ناموفق بود", explain(error)); });
    onAuthStateChanged(auth, user => {
      if (user) {
        setStatus("متصل با گوگل", user.displayName || user.email || "حساب گوگل فعال است.");
        if (signInButton) signInButton.hidden = true;
        if (signOutButton) signOutButton.hidden = false;
      } else {
        setStatus("وارد حساب نشده‌ای", "برای شناسایی حساب، با حساب گوگل وارد شو.");
        if (signInButton) signInButton.hidden = false;
        if (signOutButton) signOutButton.hidden = true;
      }
    });
    signInButton?.addEventListener("click", async () => {
      signInButton.disabled = true; signInButton.textContent = "در حال انتقال به گوگل…";
      try { await signInWithRedirect(auth, provider); }
      catch (error) {
        console.error(error); setStatus("ورود انجام نشد", explain(error));
        signInButton.disabled = false; signInButton.textContent = "ورود با حساب گوگل";
      }
    });
    signOutButton?.addEventListener("click", async () => {
      try { await signOut(auth); } catch (error) { setStatus("خروج انجام نشد", explain(error)); }
    });
    // فقط شناسه هویتی پایه؛ پیشرفت بازی همچنان محلی است.
    window.DARK_FRONT_AUTH = { getCurrentUser: () => auth.currentUser };
  } catch (error) { console.error(error); setStatus("خطا در راه‌اندازی ورود", explain(error)); }
}
