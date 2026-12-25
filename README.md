# Fardachi Content Studio

مرکز مدیریت تولید محتوای برند **فرداچی** — [@fardachi.ai](https://www.instagram.com/fardachi.ai/)

## مأموریت
ساخت خط تولید محتوای فارسی، منظم، کم‌هزینه و قابل توسعه برای حوزه هوش مصنوعی؛ از پژوهش و ایده تا سناریو، طراحی، تدوین، کنترل کیفیت، زمان‌بندی و تحلیل.

## اصول
- صحت و کیفیت بر سرعت انتشار مقدم است.
- مسیر آموزشی باید پیوسته باشد و پیش‌نیازها رعایت شوند.
- محتوای جدید تا تأیید نهایی همان محتوا منتشر نمی‌شود.
- فقط محتوای تأییدشده زمان‌بندی می‌شود.
- هیچ هزینه یا اشتراکی بدون تأیید صریح انجام نمی‌شود.
- وضعیت تولید، بازبینی، تأیید، زمان‌بندی و انتشار جداگانه ثبت می‌شود.

## ساختار
- `brand/` — برندبوک
- `content/calendar/` — تقویم و مسیر آموزشی
- `content/scripts/` — سناریوها
- `content/captions/` — کپشن‌ها
- `production/` — گردش کار و کنترل کیفیت
- `tools/` — ابزارهای تولید
- `.github/workflows/` — کنترل خودکار مخزن

## شعار
**فرداچی؛ آینده همین الان شروع شده!**


## خط تولید محتوا

نیازمندی‌ها: Node.js 22+، نصب وابستگی‌ها با `npm install` و مرورگر Chromium از طریق Playwright؛ برای MP4 به FFmpeg نیاز است.

- `npm run carousel:svg` — تولید اسلایدهای SVG کاروسل.
- `npm run render:carousel` — تبدیل اسلایدها به PNG.
- `npm run reel:svg` — تولید صحنه‌های عمودی ریلز.
- `npm run render:reel` — تبدیل صحنه‌ها به PNG.
- `npm run reel:mp4` — مونتاژ نسخه MP4 بی‌صدا.

خروجی‌ها در پوشه `dist/` قرار می‌گیرند. MP4 فعلی بی‌صداست و تا اضافه‌شدن صدای تأییدشده، بازبینی نهایی و تأیید انتشار، نباید منتشر شود.

## Persian voice generation without paid credits

The visual build uses the open-source [tiny-ava](https://github.com/mallahyari/tiny-ava) Persian TTS model and its Mana female voice. The build downloads the model at runtime, synthesizes the narration locally in Chromium/ONNX Runtime, and muxes the WAV into the MP4 with FFmpeg. No Creative Claw credits or paid TTS API are used. See [third-party attribution](production/third-party-attribution.md) for the required CC BY 4.0 attribution.

Manual command after cloning the tiny-ava repository into `vendor/tiny-ava`:

```bash
npm run voice:wav
```
