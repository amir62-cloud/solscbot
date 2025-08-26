# 📊 Analysis Directory - Pump.Fun Sniper Bot

تاریخ ایجاد: 26 آگوست 2025  
نسخه: 2.0

## 📁 ساختار پوشه

```
analysis/
├── python-scripts/          # اسکریپت‌های پایتون تحلیلی
├── reports/                 # گزارش‌های تحلیل و نتایج
├── logs/                    # فایل‌های لاگ سیستم
├── trade-logs/              # فایل‌های JSON لاگ معاملات
└── README.md               # این فایل
```

## 🐍 Python Scripts

### فایل‌های تحلیلی اصلی:

1. **`comprehensive_real_analyzer.py`**
   - تحلیل جامع تراکنش‌های pump.fun
   - بررسی PDA patterns
   - استخراج creator vault information

2. **`dynamic_creator_vault_analyzer.py`**
   - تحلیل دینامیک creator vault
   - کشف الگوهای vault selection

3. **`bot_performance_evaluator.py`**
   - ارزیابی عملکرد ربات
   - آنالیز نرخ موفقیت

4. **`final_pda_discovery.py`**
   - کشف نهایی PDA patterns
   - تحلیل seed structures

5. **`enhanced_vault_analyzer.py`**
   - تحلیل پیشرفته vault structures
   - بررسی constraint violations

## 📊 Reports

### گزارش‌های کلیدی:

- **`TEST_LOG_PDA_FIX.md`** - گزارش تست رفع مشکل PDA
- فایل‌های تحلیل نتایج آزمایش‌ها
- گزارش‌های عملکرد ربات

## 📝 Trade Logs

فایل‌های JSON شامل:
- تاریخچه معاملات
- خطاهای رخ داده
- آمار عملکرد
- تنظیمات هر session

## 🔍 نحوه استفاده

### اجرای اسکریپت‌های تحلیلی:

```bash
cd analysis/python-scripts
python3 comprehensive_real_analyzer.py
```

### بررسی گزارش‌ها:

```bash
cd analysis/reports
cat TEST_LOG_PDA_FIX.md
```

### تحلیل trade logs:

```bash
cd analysis/trade-logs
cat trade-log-2025-08-26T13-13-51-386Z.json | jq .
```

## ⚠️ نکات مهم

1. **PDA Issues شناسایی شده:**
   - ✅ global_volume_accumulator: حل شده
   - ❌ creator_vault: نیاز به رفع

2. **مشکلات اصلی:**
   - ConstraintSeeds violations
   - Creator extraction errors
   - Bonding curve timing issues

3. **اولویت‌های بعدی:**
   - رفع creator_vault PDA calculation
   - بهبود creator extraction algorithm
   - حل timing issues

## 📈 آمار کلی

- **تعداد tokens شناسایی شده:** 50+
- **نرخ موفقیت خرید:** 0% (نیاز به رفع PDA issues)
- **تعداد اسکریپت‌های تحلیلی:** 5
- **تعداد trade logs:** 11

## 🔧 Tools مورد نیاز

```bash
# Python dependencies
pip install solana requests python-dotenv

# JSON processing
sudo apt install jq

# Analysis tools
pip install pandas matplotlib seaborn
```

---

**ایجاد شده توسط:** GitHub Copilot  
**آخرین بروزرسانی:** 26 آگوست 2025، 13:15 UTC
