# Solana Sniper Bot v2 — Roadmap

هدف: رساندن پروژه به یک وضعیت پایدار، امن، و آماده برای اجرای واقعی روی Mainnet با عملکرد بالا و مستندسازی کامل.
این برنامه‌ریزی در چهار فاز اجرا می‌شود و هر فاز شامل اهداف، خروجی‌ها، چک‌لیست قابل سنجش، و معیار پذیرش است.

---

## فاز 0 — رفع فوری (Stabilization Hotfix)
مدت: 1–2 روز

- اهداف
  - اجرای پایدار Bot بدون خطا روی Mainnet (در حالت Simulation و سپس Real)
  - رفع مشکلات کلیدی: کلید خصوصی، RPC، Anchor، لاگ‌ها

- اقدامات
  - Private Key
    - تبدیل Private Key به فرمت صحیح Solana (Uint8Array 64/32 بایتی یا Base58) و تست با `WalletManager`
    - اطمینان از بارگذاری از `SOLANA_PRIVATE_KEY` (بدون لاگ کردن کلید)
  - RPC
    - تنظیم Helius API Key معتبر در `.env` با متغیر `HELIUS_RPC_URL`
    - افزودن Failover به QuickNode/Alchemy در `CONFIG.RPC_HTTP_LIST`
  - Solana CLI
    - نصب Solana CLI و اطمینان از در دسترس بودن `solana logs`
  - PumpExecutor/Anchor
    - صحت مقداردهی Anchor Provider و Program IDL و PDAs
    - تست خرید مقدار کوچک روی یک توکن pump.fun جدید با slippage امن
  - Security
    - اجرای `npm audit` و اعمال حداقل اصلاحات غیرشکننده

- خروجی‌ها
  - Bot اجرا می‌شود، لاگ پایدار، اتصال RPC صحیح، حداقل یک خرید واقعی موفق

- معیار پذیرش
  - یک تراکنش خرید موفق با امضای ثبت شده در لاگ‌ها + عدم خطای runtime برای 30 دقیقه

---

## فاز 1 — قابلیت اطمینان و کارایی هسته (Core Reliability & Performance)
مدت: 3–5 روز

- اهداف
  - کاهش زمان “Detection → Buy Submit → Confirmation” به < 2.5s (هدف 2.0s)
  - اتصال پایدار با Failover و Backoff

- اقدامات
  - Confirmation Strategy
    - استفاده از `preflight: false` در صورت امن، تنظیم `commitment` مناسب، و تایم‌اوت منطقی
    - رهگیری `transactionStatus` و بازپخش در صورت نیاز
  - Priority Fees
    - افزودن Compute Budget Instruction (Limit/Price) بر اساس Congestion
  - Connection Pooling
    - پیاده‌سازی Connection Manager با Round-robin و Health-check دوره‌ای
  - Logging
    - استانداردسازی لاگ‌ها (context id، mint، sig، duration) + سطوح log

- خروجی‌ها
  - متریک‌های زمان‌بندی در لاگ‌ها + فایل گزارش عملکرد (summary)

- معیار پذیرش
  - میانگین زمان «ارسال تا تأیید» < 2.5s در 10 تلاش متوالی روی Mainnet با کارمزد معقول

---

## فاز 2 — مدیریت ریسک و استراتژی‌ها (Risk & Strategy Layer)
مدت: 4–6 روز

- اهداف
  - ورود/خروج امن با پارامترهای قابل تنظیم و محافظت در برابر لغزش بالا

- اقدامات
  - Buy/Sell Policies
    - پیاده‌سازی حد سود/حد ضرر پویا (TP/SL) بر اساس نوسانات و نقدینگی
    - سایز معامله پویا (position sizing) بر اساس موجودی و سقف موقعیت
  - Slippage Guard
    - محاسبه حداقل توکن دریافتی بر اساس وضعیت لحظه‌ای منحنی bonding curve
  - Position Manager
    - وضعیت پوزیشن‌ها، میانگین خرید، PnL محقق‌شده و محقق‌نشده

- خروجی‌ها
  - ماژول Position Management با API داخلی ساده و تست شده

- معیار پذیرش
  - 5 خرید/فروش شبیه‌سازی‌شده با ثبت PnL و رعایت محدودیت‌های ریسک بدون خطا

---

## فاز 3 — تجربه کاربری، ابزارها و پایش (UX, Ops & Observability)
مدت: 3–4 روز

- اهداف
  - کنترل‌پذیری بهتر، پایش آسان، و اعلان‌های سریع

- اقدامات
  - CLI تعاملی
    - فرمان‌های: start/stop/status, buy/sell manual, positions, config
  - Notifications
    - ادغام Telegram (اختیاری Discord) برای اعلان تراکنش‌ها و وضعیت
  - Metrics & Dashboard
    - خروجی JSON/NDJSON برای ابزارهای مانیتورینگ، داشبورد سبک (اختیاری)

- خروجی‌ها
  - CLI مستند + اعلان تلگرام + خروجی متریک‌ها

- معیار پذیرش
  - مدیریت کامل Bot از CLI و دریافت اعلان‌های تراکنش در تلگرام

---

## فاز 4 — آمادگی پروداکشن (Production Readiness)
مدت: 4–6 روز

- اهداف
  - استقرار ساده، تست‌ها، و مستندسازی کامل

- اقدامات
  - تست‌ها
    - Unit: WalletManager, Connection, Position Manager
    - Integration: Detection → Buy → Confirm → Sell (devnet/sim)
  - توزیع و استقرار
    - Dockerfile چندمرحله‌ای، نمونه docker-compose
  - مستندات
    - README کامل: نصب، پیکربندی، اجرا، رفع اشکال، نکات امنیتی

- خروجی‌ها
  - تصویر Docker، تست‌های سبز، مستندات دقیق

- معیار پذیرش
  - اجرای بدون خطا در محیط کانتینری + پوشش تست قابل قبول

---

## جدول زمانی پیشنهادی (High-level Timeline)
- فاز 0: روز 1–2
- فاز 1: روز 3–7
- فاز 2: روز 8–13
- فاز 3: روز 14–17
- فاز 4: روز 18–24

(قابل تنظیم بر اساس اولویت‌های شما و نتایج هر فاز)

---

## ریسک‌ها و راهکارها
- کندی تأیید تراکنش‌ها → افزایش priority fee پویا، انتخاب commitment مناسب، retry هوشمند
- عدم قطعیت منحنی Pump.fun → محاسبه محافظه‌کارانه minOut و monitor رویداد قرارداد
- قطعی RPC → Failover چند ارائه‌دهنده + health-check و backoff
- امنیت کلید خصوصی → استفاده از env/کی‌والت امن، هرگز چاپ در لاگ‌ها

---

## کارهای کوچک سریع (Quick Wins)
- افزودن Compute Budget IX با مقادیر پیش‌فرض ایمن
- لاگ استاندارد با برچسب‌های txId/mint/latency
- Health-check اولیه قبل از شروع Loop اصلی

---

## شاخص‌های موفقیت (KPIs)
- میانگین زمان ارسال تا تأیید: < 2.5s
- نرخ موفقیت تراکنش‌ها: > 90% (بعد از retries)
- خطاهای بحرانی Runtime: 0 در 24h اجرای مداوم
- مستندات و CLI کامل و قابل استفاده توسط تیم

---

به‌روزرسانی این Roadmap پس از پایان هر فاز انجام خواهد شد و خروجی‌ها به صورت شفاف ثبت می‌شوند.
