![Vue Quality](assets/vue-quality.svg)

[آخرین انتشار عمومی](https://github.com/maidenofnature/vue-quality/releases/latest) · [نتایج آزمون محلی](docs/evaluation.md) · [فهرست بررسی](skills/vue-quality/references/handbook.md) · [فرم بازبینی](skills/vue-quality/assets/Vue-3-Code-Review-Checklist.pdf)

# Vue Quality

[English documentation](README.md)

یک مهارت برای توسعه، بازبینی و آزمون پروژه‌های Vue 3 و Nuxt 3 و 4 در Codex. هر ۱۱ راهنما با یک بار نصب در دسترس‌اند. مهارت بر اساس درخواست شما راهنمای مناسب را انتخاب می‌کند.

[راهنمای مهندسی](docs/guide.md) · [حدود بازبینی](docs/review-scope.md) · [فیلم کوتاه](assets/vue-quality-walkthrough.mp4) · [تمرین‌های طراحی](docs/decisions.md)

## نصب

نسخهٔ ۱٫۳٫۰ فعلاً برای بررسی محلی آماده شده است. یک روش نصب را انتخاب کنید. اگر هم نسخهٔ شخصی و هم نسخهٔ پروژه نصب باشند، Codex ممکن است هر دو را فعال کند.

### شروع سریع با نسخهٔ محلی

فایل کد منبع را از حالت فشرده خارج کنید. در ریشهٔ آن با Python 3.10 یا جدیدتر دستورهای زیر را اجرا کنید. به‌جای مسیر نمونه، مسیر واقعی پروژه را بنویسید.

```sh
python3 scripts/install.py "/path/to/your-project"
python3 scripts/install.py "/path/to/your-project" --check
```

برای استفاده در تمام پروژه‌ها، به‌جای نصب بالا از این دستورها استفاده کنید.

```sh
python3 scripts/install.py --personal --for-project "/path/to/your-project" --dry-run
python3 scripts/install.py --personal --for-project "/path/to/your-project"
python3 scripts/install.py --personal --for-project "/path/to/your-project" --check
```

گفت‌وگوی تازه‌ای در Codex باز کنید و بنویسید «با `$vue-quality` تغییرات Vue را بررسی کن. برای هر ایراد، محل، شرایط بروز و آزمون پیشنهادی را بنویس. فایل‌ها را تغییر نده.»

### نسخهٔ عمومی GitHub

این دستور به Node.js، npm و Git نیاز دارد و شاخهٔ عمومی مخزن را می‌خواند. برای نسخهٔ مشخص از فایل همان انتشار استفاده کنید.

```sh
npx skills@1.7.4 add maidenofnature/vue-quality --skill vue-quality --agent codex --copy
```

### بررسی، ارتقا و بازگشت

گزینهٔ `--check` فقط نصب در محل درخواستی را تأیید می‌کند. گزینهٔ `--doctor` نسخهٔ قابل دسترس از پوشهٔ والد یا نصب شخصی را هم می‌پذیرد. اگر فقط نسخهٔ شخصی را داشته باشید، برای مسیر پروژه نتیجهٔ اول یک و نتیجهٔ دوم صفر است. این بررسی فقط فایل‌ها را می‌سنجد.

در نصب شخصی، `--for-project` مسیر بررسی تداخل را مشخص می‌کند. بدون آن فقط مسیر کاری فعلی بررسی می‌شود. نصب پیش‌فرض در `~/.agents/skills/vue-quality` انجام می‌شود. با تعیین مسیر مطلق دیگری برای `CODEX_HOME`، نصب تازه در `$CODEX_HOME/skills/vue-quality` انجام می‌شود. پوشهٔ مشترک همچنان بررسی می‌شود و نسخهٔ غیرفعال در `~/.codex` دست‌نخورده می‌ماند.

پیام `Skipped existing` یعنی نسخهٔ کنونی تغییر نکرده است. دستور `--check` برای فایل‌های کاملاً مطابق با این نسخه عدد صفر، برای نسخهٔ قدیمی یا ناقص عدد یک و برای مسیر نامعتبر یا چند نصب هم‌زمان عدد دو برمی‌گرداند. پوشه‌های پروژهٔ والد، بستهٔ فرزند و نصب شخصی را بررسی کنید. فقط یک نسخه را در مسیرهای مهارت نگه دارید.

برای ارتقا، نام تازه‌ای برای پشتیبان روی همان دیسک و بیرون از پوشه‌های مهارت انتخاب کنید. ابتدا نتیجهٔ اجرای آزمایشی را بخوانید.

```sh
python3 scripts/install.py --personal --upgrade --backup "$HOME/vue-quality-before-upgrade" --dry-run
python3 scripts/install.py --personal --upgrade --backup "$HOME/vue-quality-before-upgrade"
python3 scripts/install.py --personal --check
```

برای بازگرداندن پشتیبان تأییدشدهٔ نسخهٔ ۱٫۲٫۰ دستور زیر را اجرا کنید. پشتیبان‌های تغییر‌یافته را پس از بررسی به‌صورت دستی بازیابی کنید.

```sh
python3 scripts/install.py --personal --rollback "$HOME/vue-quality-before-upgrade" --backup "$HOME/vue-quality-before-rollback"
```

برای حذف، ابتدا پیش‌نمایش بگیرید. دستور دوم نسخهٔ شناخته‌شده را به پشتیبان تازه منتقل می‌کند. برای حذف نسخهٔ پروژه، مسیر آن را جایگزین `--personal` کنید.

```sh
python3 scripts/install.py --personal --uninstall --backup "$HOME/vue-quality-retired" --dry-run
python3 scripts/install.py --personal --uninstall --backup "$HOME/vue-quality-retired"
```

### نصب دستی و Cursor

با `python3 scripts/package.py` دو فایل در پوشهٔ `dist` ساخته می‌شود. در نصب دستی پوشهٔ کامل `vue-quality` داخل `vue-quality-skill-1.3.0.zip` را زیر `.agents/skills/` پروژه یا `~/.agents/skills/` شخصی قرار دهید. ابتدا فایل بررسی صحت را کنترل کنید و نسخه‌های مختلف را روی هم کپی نکنید.

برای Cursor از `python3 scripts/install.py "/path/to/your-project" --agent cursor` یا بستهٔ `vue-quality-cursor-1.3.0.zip` استفاده کنید. ساختار بسته و کپی فایل‌ها بررسی شده‌اند. انتخاب مهارت پس از ورود به حساب Cursor هنوز آزمایش نشده است.

برای استفادهٔ خودکار، بخش‌های مرتبط [سیاست پروژه](AGENTS.vue.md) را با فایل کنونی `AGENTS.md` ادغام کنید. شناسایی مهارت لزوماً به معنای انتخاب آن برای همهٔ درخواست‌ها نیست.

## یک نمونهٔ واقعی از رفتار واچر

کاربر ابتدا A و بعد B را جست‌وجو می‌کند. پاسخ B زودتر می‌رسد. وقتی پاسخ A می‌رسد، کادر جست‌وجو هنوز B را نشان می‌دهد، اما فهرست به نتایج A برمی‌گردد.

مثال و آزمون‌ها در مخزن کد هستند و در فایل نصب مهارت قرار ندارند. دستورها را از ریشهٔ مخزن اجرا کنید. در [نمونهٔ قابل اجرا](examples/search/) هر دو پیاده‌سازی را مقایسه کنید. نسخهٔ اصلاح‌شده جلوی تغییر نتیجه، پیام خطا و نشانگر بارگذاری را از طرف درخواست قبلی می‌گیرد. برای اجرای مثال و ۱۰ آزمون آن از Node 22 یا 24 استفاده کنید.

```sh
cd examples/search
npm ci --ignore-scripts
npm run demo
npm test
```

در حالت بازبینی، مهارت فقط کد را می‌خواند. برای اصلاح و آزمون، درخواستتان را دقیق‌تر بنویسید.

> با `$vue-quality` مشکل ترتیب پاسخ‌ها را بدون تغییر رابط کامپوننت برطرف کن. هر دو ترتیب دریافت پاسخ و یک خطای دیرهنگام را با درخواست‌های شبیه‌سازی‌شده آزمایش کن و نتیجه را گزارش بده.

## نتایج و محدودیت‌ها

نسخهٔ نهایی فایل ZIP را در ۴۴ نشست مستقل برای ۱۱ گردش کار روی IT-Tools، Vue REPL، Nuxt Hacker News و Nuxt UI Dashboard آزمایش کردیم. در هر نشست مهارت را صریحاً در اختیار مدل گذاشتیم. هر ۴۴ انتخاب درست بود و پاسخ‌ها ۸۷ امتیاز از ۸۸ امتیاز گرفتند. هر دو ارزیاب در یک پاسخ مربوط به Vue REPL نبودِ بررسی تعداد دقیق رویداد را گزارش کردند.

در ۳۶ نشست دیگر روی Nuxt Movies و Vue Router، هر سه گروه بدون مهارت، با نسخهٔ ۱٫۲ و با نسخهٔ ۱٫۳ امتیاز ۴۸ از ۴۸ گرفتند. هر ۹ مجموعه‌آزمون مستقل هم هر ۱۴ خطای عمدی را تشخیص دادند. این نتایج برتری نسخهٔ جدید را نشان نمی‌دهند.

در اجرای محلی پیشین، هر ۱۴۰ آزمون رفتاری روی هر دو نسخهٔ ۲۲ و ۲۴ از Node گذشت. در هر اجرای Chromium، Firefox و WebKit، تعداد ۶۲ آزمون از مرورگر استفاده کردند. ۵ آزمون فقط در Node و ۲ آزمون فقط از طریق HTTP انجام شدند.

[گزارش هر گردش کار](docs/evaluation.md) · [روش تکرار آزمون‌ها](examples/workflows/evaluation/validation/) · [پاسخ‌ها و امتیازها](examples/workflows/evaluation/validation/replay.json)

## راهنماها و معیارها

راهنماهای [توسعه](skills/vue-quality/references/everyday/guide.md)، [بازبینی کد](skills/vue-quality/references/review/guide.md)، [ارزیابی چند صفحه](skills/vue-quality/references/audit/guide.md)، [پاک‌سازی](skills/vue-quality/references/cleanup/guide.md)، [خوانایی](skills/vue-quality/references/readable/guide.md)، [بازآرایی](skills/vue-quality/references/refactor/guide.md)، [آزمون](skills/vue-quality/references/test/guide.md)، [قابلیت‌های جدید](skills/vue-quality/references/modern/guide.md)، [امنیت](skills/vue-quality/references/security/guide.md)، [مهاجرت](skills/vue-quality/references/migrate/guide.md) و [آموزش](skills/vue-quality/references/teach/guide.md) در یک بسته قرار دارند.

- **۳۰ مورد الزامی** برای بررسی رفتار برنامه در موقعیت‌های مرتبط.
- **۳۶ مورد پیشنهادی** دربارهٔ ساختار، خوانایی، نگهداری، کارایی، آزمون و اصول KISS، DRY، YAGNI و SOLID.
- **۱۲ الگوی مدرن** برای انتخاب قابلیت‌هایی که نسخهٔ Vue و کامپایلر پروژه از آن‌ها پشتیبانی می‌کنند.

راهنماهای تخصصی و [فرم ۱۹ صفحه‌ای](skills/vue-quality/assets/Vue-3-Code-Review-Checklist.pdf) به زبان انگلیسی هستند. برای هر بازبینی یک نسخه از فرم را ذخیره کنید.

[مشارکت](CONTRIBUTING.md) · [تغییرات](CHANGELOG.md) · [مجوز MIT](LICENSE)

ساختار راهنماها با الهام از [Laravel Quality](https://github.com/ardavanshamroshan/laravel-quality) طراحی شده است.
