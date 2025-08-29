# فهرست کامل کلاس‌های پروژه - Solana Sniper Bot

## نمای کلی
این سند شامل فهرست کامل تمام کلاس‌های موجود در پروژه Solana Sniper Bot است که شامل هر دو بخش sniper bot اصلی و telegram bot می‌باشد.

## ساختار پروژه

### 📁 Core Bot Classes (src/)

#### 🎯 Main Trading Classes
- **[AutoBuyer](AutoBuyer-class-fa.md)** - کلاس اصلی خرید خودکار توکن‌ها
- **[PumpFunBot](PumpFunBot-class-fa.md)** - sniper bot اصلی با WebSocket و subscription
- **[TradeLogger](TradeLogger-class-fa.md)** - سیستم لاگ‌گیری کامل معاملات

#### 💼 Wallet و Priority Fee Management  
- **[WalletManager](WalletManager-class-fa.md)** - مدیریت کیف پول‌ها و کلیدهای خصوصی
- **[PriorityFeeManager](PriorityFeeManager-class-fa.md)** - مدیریت کارمزدهای اولویت

#### 🏗️ Platform-Specific Classes
- **[PumpFunCurveManager](PumpFunCurveManager-class-fa.md)** - مدیریت bonding curve های pump.fun
- **[PumpFunInstructionBuilder](PumpFunInstructionBuilder-class-fa.md)** - ساخت instruction های pump.fun

#### 🔑 Core Modules
- **[CorePubkeys](CorePubkeys-module-fa.md)** - مدیریت آدرس‌ها و PDA های pump.fun

### 📁 Telegram Bot Classes (telegram-bot/src/)

#### 🤖 Main Bot Infrastructure
- **[TelegramBotServer](TelegramBotServer-class-fa.md)** - سرور اصلی Telegram Bot
- **[TradingHandler](TradingHandler-class-fa.md)** - مدیریت عملیات معاملاتی در تلگرام
- **[PortfolioHandler](PortfolioHandler-class-fa.md)** - مدیریت پورتفولیو و دارایی‌ها

#### 🛠️ Handler Classes (telegram-bot/src/handlers/)
- **[BaseHandler](BaseHandler-class-fa.md)** - کلاس پایه برای تمام handler ها
- **WalletHandler** - مدیریت کیف پول در رابط تلگرام
- **AlertsHandler** - سیستم هشدارها و notification
- **AdminHandler** - عملیات مدیریتی
- **CommandHandler** - مدیریت دستورات عمومی

## نمودار ارتباطات کلاس‌ها

```
┌─────────────────────────────────────────────────────────────────┐
│                        Telegram Bot Layer                       │
├─────────────────────────────────────────────────────────────────┤
│  TelegramBotServer                                              │
│  ├── TradingHandler ────┐                                       │
│  ├── PortfolioHandler   │                                       │
│  ├── WalletHandler      │                                       │
│  ├── AlertsHandler      │                                       │
│  └── AdminHandler       │                                       │
└─────────────────────────┼───────────────────────────────────────┘
                          │
┌─────────────────────────┼───────────────────────────────────────┐
│                        Core Bot Layer                           │
├─────────────────────────┼───────────────────────────────────────┤
│                         ▼                                       │
│  PumpFunBot ────────► AutoBuyer                                 │
│       │                   │                                     │
│       │                   ├── PriorityFeeManager                │
│       │                   ├── TradeLogger                       │
│       │                   └── WalletManager                     │
│       │                                                         │
│       └─► PumpFun Platform Layer                               │
│           ├── PumpFunCurveManager                              │
│           └── PumpFunInstructionBuilder                        │
└─────────────────────────────────────────────────────────────────┘
```

## کلاس‌های اصلی بر اساس عملکرد

### 🎯 Core Trading Logic
| کلاس | مسئولیت | اولویت |
|-------|----------|--------|
| `AutoBuyer` | خرید خودکار توکن‌ها | بالا |
| `PumpFunBot` | تشخیص و snipe توکن‌ها | بالا |
| `TradeLogger` | ثبت و گزارش‌گیری | متوسط |

### 🏦 Infrastructure & Support
| کلاس | مسئولیت | اولویت |
|-------|----------|--------|
| `WalletManager` | مدیریت کیف پول‌ها | بالا |
| `PriorityFeeManager` | مدیریت کارمزدها | متوسط |
| `PumpFunCurveManager` | تحلیل bonding curve | متوسط |
| `PumpFunInstructionBuilder` | ساخت instruction ها | بالا |

### 📱 User Interface (Telegram)
| کلاس | مسئولیت | اولویت |
|-------|----------|--------|
| `TelegramBotServer` | رابط کاربری اصلی | بالا |
| `TradingHandler` | عملیات معاملاتی | بالا |
| `PortfolioHandler` | مدیریت پورتفولیو | متوسط |
| `WalletHandler` | مدیریت کیف پول UI | متوسط |
| `AlertsHandler` | سیستم هشدارها | پایین |
| `AdminHandler` | مدیریت ادمین | پایین |

## وابستگی‌های کلیدی

### 📦 External Dependencies
- `@solana/web3.js` - تعامل با blockchain Solana
- `@solana/spl-token` - عملیات توکن
- `node-telegram-bot-api` - Telegram Bot API
- `ws` - WebSocket connections
- `bn.js` - محاسبات عددی دقیق

### 🔗 Internal Dependencies
```
AutoBuyer
├── WalletManager
├── PriorityFeeManager  
├── TradeLogger
├── PumpFunCurveManager
└── PumpFunInstructionBuilder

PumpFunBot
├── AutoBuyer (و همه وابستگی‌هایش)
└── WebSocket Handlers

TelegramBotServer
├── همه Handler ها
└── Security Middleware
```

## الگوهای طراحی استفاده شده

### 🏗️ Builder Pattern
- `PumpFunInstructionBuilder` - ساخت instruction های پیچیده

### 🎯 Handler Pattern  
- `BaseHandler` - کلاس پایه
- Handler های مختلف - پیاده‌سازی عملیات خاص

### 🔧 Manager Pattern
- `WalletManager` - مدیریت کیف پول‌ها
- `PriorityFeeManager` - مدیریت کارمزدها
- `PumpFunCurveManager` - مدیریت curve operations

### 📊 Logger Pattern
- `TradeLogger` - ثبت منظم و ساختاری اطلاعات

## نحوه مطالعه مستندات

### برای تازه‌واردان
1. شروع با `WalletManager` - درک مدیریت کیف پول
2. مطالعه `AutoBuyer` - فهم منطق اصلی خرید
3. بررسی `PumpFunBot` - درک architecture کلی

### برای توسعه‌دهندگان
1. `PumpFunInstructionBuilder` - ساخت instruction های pump.fun
2. `PumpFunCurveManager` - تحلیل bonding curve
3. `TradingHandler` - پیاده‌سازی UI trading

### برای تست و دیباگ
1. `TradeLogger` - سیستم لاگ‌گیری
2. `PriorityFeeManager` - مدیریت کارمزدها
3. Error handling در هر کلاس

## کلاس‌های مشترک

### 🔄 Flow کلی عملیات
```
1. PumpFunBot تشخیص توکن جدید
2. AutoBuyer بررسی شرایط خرید
3. PumpFunCurveManager تحلیل curve
4. PumpFunInstructionBuilder ساخت instruction
5. WalletManager امضای تراکنش
6. PriorityFeeManager اعمال کارمزد
7. TradeLogger ثبت نتیجه
```

### 📱 Flow رابط کاربری
```
1. TelegramBotServer دریافت دستور
2. TradingHandler پردازش درخواست
3. فراخوانی Core Bot Classes
4. PortfolioHandler به‌روزرسانی دارایی‌ها
5. AlertsHandler ارسال notification
```

## نکات مهم

### ⚠️ Critical Classes
کلاس‌هایی که تغییر آنها تأثیر زیادی دارد:
- `AutoBuyer` - منطق اصلی خرید
- `PumpFunInstructionBuilder` - ساخت تراکنش‌ها
- `WalletManager` - امنیت کیف پول‌ها

### 🔒 Security Sensitive
کلاس‌هایی که نیاز به دقت امنیتی دارند:
- `WalletManager` - مدیریت کلیدهای خصوصی
- `TelegramBotServer` - مدیریت دسترسی‌ها
- `AutoBuyer` - validation تراکنش‌ها

### 📈 Performance Critical
کلاس‌هایی که performance مهم است:
- `PumpFunBot` - real-time processing
- `PumpFunCurveManager` - محاسبات ریاضی
- `TradingHandler` - پاسخ‌گویی سریع

## مسیرهای فایل‌ها

### 📁 Core Classes
```
src/
├── auto-buyer.ts
├── pump-bot.ts  
├── trade-logger.ts
├── wallet-manager.ts
├── core/
│   └── priority-fee/
│       └── manager.ts
└── platforms/
    └── pumpfun/
        ├── curve-manager.ts
        └── instruction-builder.ts
```

### 📁 Telegram Classes
```
telegram-bot/src/
├── bot.ts
└── handlers/
    ├── trading.ts
    ├── portfolio.ts
    ├── wallet.ts
    ├── alerts.ts
    ├── admin.ts
    ├── commands.ts
    └── base.ts
```

## مراجع و منابع اضافی

- [مستندات Solana Web3.js](https://solana-labs.github.io/solana-web3.js/)
- [راهنمای Pump.fun](https://pump.fun/docs)
- [Telegram Bot API](https://core.telegram.org/bots/api)
- [مستندات SPL Token](https://spl.solana.com/token)

---

**نکته:** این مستندات بر اساس کد موجود در تاریخ ایجاد تهیه شده است. برای آخرین تغییرات، کد مرجع را بررسی کنید.
