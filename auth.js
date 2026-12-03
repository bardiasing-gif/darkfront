import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut,
  setPersistence,
  browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { firebaseConfig, isFirebaseConfigured } from "./firebase-config.js";

const $ = (id) => document.getElementById(id);
const status = $("authStatus");
const message = $("authMessage");
const signInButton = $("googleSignIn");
const signOutButton = $("googleSignOut");

function setStatus(title, detail) {
  if (status) status.textContent = title;
  if (message) message.textContent = detail;
}

function explain(error) {
  const code = error?.code || "unknown";
  if (code.includes("unauthorized-domain"))
    return "دامنه bardiasing-gif.github.io را در Firebase → Authentication → Settings → Authorized domains بررسی کن.";
  if (code.includes("popup-blocked"))
    return "مرورگر پنجره ورود را مسدود کرده است. اجازه باز شدن پنجره‌های سایت را بده و دوباره تلاش کن.";
  if (code.includes("popup-closed-by-user"))
    return "پنجره ورود پیش از پایان کار بسته شد. دوباره تلاش کن.";
  if (code.includes("operation-not-allowed"))
    return "ورود با Google در Firebase فعال نیست. بخش Sign-in method را بررسی کن.";
  if (code.includes("network"))
    return "اتصال اینترنت را بررسی کن و دوباره تلاش کن.";
  return `ورود کامل نشد. کد خطا: ${code}`;
}

if (!isFirebaseConfigured) {
  setStatus("ورود هنوز راه‌اندازی نشده", "فایل js/firebase-config.js را با تنظیمات Web App پروژه Firebase تکمیل کن.");
  if (signInButton) {
    signInButton.disabled = true;
    signInButton.textContent = "ابتدا تنظیم Firebase را کامل کن";
  }
} else {
  try {
    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });

    // Keep the signed-in session available after refresh and page navigation.
    await setPersistence(auth, browserLocalPersistence);

    async function cloudRequest(user, method = "GET", profile = null) {
      const token = await user.getIdToken();
      const response = await fetch("server/api/profile.php", {
        method,
        headers: { "Authorization": `Bearer ${token}`, ...(profile ? {"Content-Type":"application/json"} : {}) },
        ...(profile ? { body: JSON.stringify({ profile }) } : {}),
        cache: "no-store"
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.message || data.error || `HTTP ${response.status}`);
      return data;
    }

    let cloudUser = null;
    let syncTimer = null;
    let syncBusy = false;
    async function initialCloudSync(user) {
      try {
        const local = localStorage.getItem("darkFrontCommander_v1");
        const remote = await cloudRequest(user, "GET");
        if (local) {
          // Existing local progress is preserved and uploaded on first link; no silent overwrite.
          await cloudRequest(user, "PUT", JSON.parse(local));
          setStatus("حساب گوگل و ذخیره ابری متصل", "پیشرفت این دستگاه با حساب گوگل همگام شد.");
        } else if (remote.exists && remote.profile) {
          localStorage.setItem("darkFrontCommander_v1", JSON.stringify(remote.profile));
          window.dispatchEvent(new CustomEvent("darkfront:cloud-restored"));
          setStatus("پیشرفت ابری بازیابی شد", "اطلاعات حساب از سرور دریافت شد.");
        } else {
          setStatus("حساب گوگل متصل", "با ذخیره اولین پیشرفت، نسخه ابری ساخته می‌شود.");
        }
      } catch (error) {
        console.error("DARK FRONT cloud sync error:", error);
        setStatus("ورود گوگل فعال؛ ذخیره ابری در دسترس نیست", "تنظیمات PHP، دیتابیس و آدرس API را بررسی کن.");
      }
    }
    window.DARK_FRONT_CLOUD_SYNC = {
      schedule(profile) {
        if (!cloudUser || !profile) return;
        clearTimeout(syncTimer);
        syncTimer = setTimeout(async () => {
          if (syncBusy) return;
          syncBusy = true;
          try { await cloudRequest(cloudUser, "PUT", profile); }
          catch (error) { console.error("DARK FRONT cloud save failed:", error); }
          finally { syncBusy = false; }
        }, 1200);
      }
    };

    onAuthStateChanged(auth, (user) => {
      cloudUser = user || null;
      if (user) {
        initialCloudSync(user);
        setStatus("متصل با گوگل", user.displayName || user.email || "حساب گوگل فعال است.");
        if (signInButton) signInButton.hidden = true;
        if (signOutButton) signOutButton.hidden = false;
      } else {
        setStatus("وارد حساب نشده‌ای", "برای شناسایی حساب، با حساب گوگل وارد شو.");
        if (signInButton) {
          signInButton.hidden = false;
          signInButton.disabled = false;
          signInButton.textContent = "ورود با حساب گوگل";
        }
        if (signOutButton) signOutButton.hidden = true;
      }
    });

    signInButton?.addEventListener("click", async () => {
      signInButton.disabled = true;
      signInButton.textContent = "در حال ورود…";
      setStatus("در حال اتصال به گوگل…", "پنجره ورود گوگل را کامل کن.");
      try {
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        setStatus("متصل با گوگل", user.displayName || user.email || "حساب گوگل فعال است.");
        signInButton.hidden = true;
        if (signOutButton) signOutButton.hidden = false;
      } catch (error) {
        console.error("DARK FRONT Google sign-in error:", error);
        setStatus("ورود انجام نشد", explain(error));
        signInButton.disabled = false;
        signInButton.hidden = false;
        signInButton.textContent = "ورود با حساب گوگل";
      }
    });

    signOutButton?.addEventListener("click", async () => {
      try {
        await signOut(auth);
        setStatus("خروج انجام شد", "از حساب گوگل خارج شدی.");
      } catch (error) {
        console.error("DARK FRONT Google sign-out error:", error);
        setStatus("خروج انجام نشد", explain(error));
      }
    });

    // Google identity plus optional PHP/MySQL account backup sync.
    window.DARK_FRONT_AUTH = { getCurrentUser: () => auth.currentUser };
  } catch (error) {
    console.error("DARK FRONT Firebase initialization error:", error);
    setStatus("خطا در راه‌اندازی ورود", explain(error));
  }
}
