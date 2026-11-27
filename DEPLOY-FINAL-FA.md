# راهنمای بستهٔ نهایی V5 برای آپدیت سرور

این بسته شامل آخرین کد V5 با حالت اسکرولی نسخهٔ ۴ و اتصال کامل نقطه‌های لوگو است. فایل‌ها مستقیماً در ریشه ZIP هستند.

## آپدیت نسخهٔ نصب‌شده

۱. در پوشهٔ پروژهٔ فعلی سرور که compose.yaml و runtime و .env آن قرار دارند، از داده‌ها و تنظیمات بکاپ بگیرید. دستور bash ops/backup.sh سرویس را موقتاً متوقف، از runtime بکاپ و سپس سرویس را راه‌اندازی می‌کند. از .env و کلید اصلی DATA_ENCRYPTION_KEY هم جداگانه و خصوصی بکاپ بگیرید.
۲. ZIP را روی همان پوشهٔ کد پروژه استخراج کنید. این بسته runtime، .env، public/uploads، node_modules، dist یا بکاپ خصوصی ندارد. runtime و .env فعلی سرور و نام پروژهٔ Compose را حفظ کنید؛ کلید دیتابیس را تغییر ندهید. seed فقط برای نصب خالی است.
۳. در همان پوشه اجرا کنید:

```sh
docker compose build app
docker compose up -d app
docker compose logs --tail=100 app
```

compose.yaml تنظیمات جدید ایمیل را از .env می‌خواند. پورت، آدرس bind، تنظیمات پراکسی و COOKIE_SECURE موجود سرورتان را حفظ کنید. فایل .env.example صرفاً نمونه است و نباید جای .env فعلی بنشیند. روی دیتابیس سرور عملیات حذف یا جایگزینی با نسخهٔ لوکال انجام ندهید.

## تنظیم API ایمیل

تنظیمات زیر را در فایل .env موجود کنار compose.yaml روی سرور اضافه کنید؛ مقادیر نمونه را با مقادیر سرویس خودتان جایگزین کنید:

```dotenv
EMAIL_FROM="BioNova <noreply@bionovaac.ir>"
EMAIL_API_URL=https://YOUR-PROVIDER-ENDPOINT
EMAIL_API_KEY=YOUR-PRIVATE-API-KEY
EMAIL_LOGIN_REQUIRED=false
```

کد فعلی درخواست JSON با from/to/subject/text و هدر Authorization: Bearer می‌فرستد. سرویس‌هایی با قالب یا روش احراز هویت متفاوت نیاز به تطبیق backend/authV5.ts دارند. صرف وارد کردن هر کلید API کافی نیست. کلید در فرانت‌اند، فایل‌های src، مخزن عمومی یا چت قرار نگیرد.

بعد از تغییر .env دستور docker compose up -d app را اجرا کنید؛ rebuild برای تغییر صرفاً تنظیمات لازم نیست. پس از تطبیق سرویس، تأیید DNS فرستنده در ابر آروان و ارسال آزمایشی موفق، EMAIL_LOGIN_REQUIRED=true را فعال و دوباره docker compose up -d app اجرا کنید. تا قبل از تست موفق false بماند تا ورود کاربران وابسته به سرویس آماده‌نشده نشود.

SMTP هم با EMAIL_FROM و SMTP_HOST و SMTP_PORT و SMTP_USER و SMTP_PASSWORD پشتیبانی می‌شود. در صورت انتخاب SMTP، EMAIL_API_URL و EMAIL_API_KEY را خالی بگذارید؛ API در کد اولویت دارد. راهنمای دامنه در EMAIL-DOMAIN-FA.md است.

کد تأیید ورود و بازیابی رمز مسیر ارسال دارند. ارسال ایمیلی اعلان‌های عمومی هنوز به صف اعلان‌های سایت متصل نشده است. این بسته روی لوکال بررسی شده؛ ارسال واقعی ایمیل و استقرار روی سرور هنوز انجام نشده است.
