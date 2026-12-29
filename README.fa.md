![Vue Quality](assets/vue-quality.svg)

[دانلود نسخهٔ ۱٫۲٫۰](https://github.com/maidenofnature/vue-quality/releases/download/v1.2.0/vue-quality-skill-1.2.0.zip) · [فهرست بررسی](skills/vue-quality/references/handbook.md) · [فرم بازبینی](skills/vue-quality/assets/Vue-3-Code-Review-Checklist.pdf)

# Vue Quality

[English documentation](README.md)

یک مهارت برای توسعه، بازبینی و آزمون پروژه‌های Vue 3 و Nuxt 3 و 4 در Codex. هر ۱۱ راهنما با یک بار نصب در دسترس‌اند. مهارت بر اساس درخواست شما راهنمای مناسب را انتخاب می‌کند.

## نصب

از [صفحهٔ انتشار](https://github.com/maidenofnature/vue-quality/releases/latest) فایل `vue-quality-skill-1.2.0.zip` را بگیرید. پوشهٔ کامل `vue-quality` را از حالت فشرده خارج کنید. فایل‌ها و زیرپوشه‌ها را در کنار هم نگه دارید.

| محدودهٔ استفاده | محل فایل اصلی |
| --- | --- |
| یک پروژه | `.agents/skills/vue-quality/SKILL.md` در ریشهٔ پروژه |
| همهٔ پروژه‌های شما | `~/.agents/skills/vue-quality/SKILL.md` |

یک گفت‌وگوی تازه در Codex باز کنید و برای اولین بازبینی از این درخواست استفاده کنید.

> با `$vue-quality` تغییرات فعلی پروژه را بازبینی کن. یافته‌ها را بر اساس شدت اثر مرتب کن. برای هر مشکل، نام فایل، شمارهٔ خط و یک آزمون پیشنهادی بده.

<details>
<summary>نصب از طریق Git و پایتون ۳</summary>

دستورهای زیر را از ریشهٔ پروژه اجرا کنید. نصب‌کننده مهارت موجود را جایگزین نمی‌کند و تنظیمات پروژه را تغییر نمی‌دهد.

```sh
git clone --depth 1 --branch v1.2.0 \
  https://github.com/maidenofnature/vue-quality.git \
  ../vue-quality-skill
python3 ../vue-quality-skill/scripts/install.py .
```

برای مشاهدهٔ مسیر نصب، پیش از اجرای دستور دوم گزینهٔ `--dry-run` را به انتهای آن اضافه کنید.

</details>

<details>
<summary>استفادهٔ خودکار در پروژه‌های Vue</summary>

متن زیر را به فایل `AGENTS.md` پروژه اضافه کنید.

> در پروژه‌های Vue 3 و Nuxt 3 و 4، حتی اگر در درخواست نام چارچوب ذکر نشد، از مهارت `$vue-quality` استفاده کن. در مخزن‌های چندبخشی ابتدا وابستگی‌های بخش مربوط را بررسی کن و به نسخه‌ها و قراردادهای پروژه پایبند باش.

</details>

## یک نمونهٔ واقعی از رفتار واچر

کاربر ابتدا A و بعد B را جست‌وجو می‌کند. پاسخ B زودتر می‌رسد. وقتی پاسخ A می‌رسد، کادر جست‌وجو هنوز B را نشان می‌دهد، اما فهرست به نتایج A برمی‌گردد.

در [نمونهٔ قابل اجرا](examples/search/) هر دو پیاده‌سازی را مقایسه کنید. نسخهٔ اصلاح‌شده جلوی تغییر نتیجه، پیام خطا و نشانگر بارگذاری را از طرف درخواست قبلی می‌گیرد. برای اجرای مثال و ۹ آزمون آن از Node 22 یا 24 استفاده کنید.

```sh
cd examples/search
npm ci --ignore-scripts
npm run demo
npm test
```

در حالت بازبینی، مهارت فقط کد را می‌خواند. برای اصلاح و آزمون، درخواستتان را دقیق‌تر بنویسید.

> با `$vue-quality` مشکل ترتیب پاسخ‌ها را بدون تغییر رابط کامپوننت برطرف کن. هر دو ترتیب دریافت پاسخ و یک خطای دیرهنگام را با درخواست‌های شبیه‌سازی‌شده آزمایش کن و نتیجه را گزارش بده.

## راهنماها و معیارها

راهنماهای [توسعه](skills/vue-quality/references/everyday/guide.md)، [بازبینی کد](skills/vue-quality/references/review/guide.md)، [ارزیابی چند صفحه](skills/vue-quality/references/audit/guide.md)، [پاک‌سازی](skills/vue-quality/references/cleanup/guide.md)، [خوانایی](skills/vue-quality/references/readable/guide.md)، [بازآرایی](skills/vue-quality/references/refactor/guide.md)، [آزمون](skills/vue-quality/references/test/guide.md)، [قابلیت‌های جدید](skills/vue-quality/references/modern/guide.md)، [امنیت](skills/vue-quality/references/security/guide.md)، [مهاجرت](skills/vue-quality/references/migrate/guide.md) و [آموزش](skills/vue-quality/references/teach/guide.md) در یک بسته قرار دارند.

- **۳۰ مورد الزامی** برای بررسی رفتار برنامه در موقعیت‌های مرتبط.
- **۳۶ مورد پیشنهادی** دربارهٔ ساختار، خوانایی، نگهداری، کارایی، آزمون و اصول KISS، DRY، YAGNI و SOLID.
- **۱۲ الگوی مدرن** برای انتخاب قابلیت‌هایی که نسخهٔ Vue و کامپایلر پروژه از آن‌ها پشتیبانی می‌کنند.

راهنماهای تخصصی و [فرم ۱۹ صفحه‌ای](skills/vue-quality/assets/Vue-3-Code-Review-Checklist.pdf) به زبان انگلیسی هستند. برای هر بازبینی یک نسخه از فرم را ذخیره کنید.

[مشارکت](CONTRIBUTING.md) · [تغییرات](CHANGELOG.md) · [مجوز MIT](LICENSE)

ساختار راهنماها با الهام از [Laravel Quality](https://github.com/ardavanshamroshan/laravel-quality) طراحی شده است.
