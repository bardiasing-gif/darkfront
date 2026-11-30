# DARK FRONT — Phase 7

زیرساخت اولیه حساب گوگل و API پایه، بر مبنای نسخه مرحله ششم.

## امکانات
- رابط حساب در صفحه تنظیمات
- اتصال آماده Firebase Authentication با Google provider و ورود redirect مناسب موبایل
- تشخیص وضعیت ورود/خروج و نمایش خطاهای رایج
- تنظیمات Web App پروژه DARK FRONT در `js/firebase-config.js` وارد شده است
- endpoint ساده سلامت PHP در `server/api/health.php`
- راهنمای فعال‌سازی در `FIREBASE_SETUP_FA.md`
- پیشرفت بازی همچنان local-only است و با خروج از گوگل پاک نمی‌شود.

## اجرای محلی
برای اجرای صحیح ماژول‌های JavaScript از وب‌سرور استفاده کن؛ فایل `index.html` را مستقیم با `file://` باز نکن. با PHP در پوشه پروژه اجرا کن: `php -S localhost:8000` و سپس `http://localhost:8000`.

## فعال‌سازی Google Login
تنظیمات Web App پروژه در فایل `js/firebase-config.js` قرار داده شده است. در Firebase Console مطمئن شو Google provider فعال است و دامنه `bardiasing-gif.github.io` در Authentication → Settings → Authorized domains وجود دارد.

## محدودیت‌ها
- Google login: کد آماده است، نیازمند پیکربندی Firebase توسط مالک پروژه.
- PHP API health: آماده، نیازمند میزبانی PHP.
- آنلاین PvP / matchmaking / WebSocket / ذخیره امن پروفایل: هنوز پیاده‌سازی نشده‌اند.
- نتیجه نبرد و پاداش‌ها هنوز در مرورگر محاسبه می‌شوند؛ برای PvP عمومی قابل اعتماد نیستند.
