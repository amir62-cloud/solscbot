# مستندات کلاس TradingHandler

## نمای کلی
کلاس `TradingHandler` قلب عملیات معاملاتی Telegram Bot است که مسئول مدیریت تمام فرمان‌های مربوط به خرید، فروش، snipe و تجزیه و تحلیل توکن‌ها می‌باشد. این کلاس رابط کاربری تلگرام برای تعامل با sniper bot فراهم می‌کند.

## مسیر فایل
```
telegram-bot/src/handlers/trading.ts
```

## ویژگی‌های کلیدی
- 💰 خرید و فروش سریع توکن‌ها
- 🎯 سیستم snipe هوشمند
- 📊 تجزیه و تحلیل توکن‌ها
- ⚡ Quick buy/sell shortcuts
- 🔧 تنظیمات snipe قابل شخصی‌سازی
- 📈 نمایش تاریخچه معاملات
- 🚨 مدیریت snipe های فعال
- 🛡️ اعتبارسنجی و validation

## Interface‌های مهم

### TradeParams
```typescript
interface TradeParams {
  tokenAddress: string;    // آدرس توکن
  amount: number;          // مقدار معامله
  slippage: number;        // درصد slippage
  priorityFee?: number;    // کارمزد اولویت (اختیاری)
}
```

### SnipeSettings
```typescript
interface SnipeSettings {
  enabled: boolean;        // فعال/غیرفعال بودن snipe
  buyAmount: number;       // مقدار خرید (SOL)
  maxMarketCap: number;    // حداکثر market cap
  slippage: number;        // درصد slippage مجاز
  stopLoss?: number;       // حد ضرر (اختیاری)
  takeProfit?: number;     // حد سود (اختیاری)
  maxBuyTax: number;       // حداکثر مالیات خرید
  maxSellTax: number;      // حداکثر مالیات فروش
  minLiquidity: number;    // حداقل نقدینگی مورد نیاز
  honeypotCheck: boolean;  // بررسی honeypot
  autoSell: boolean;       // فروش خودکار
}
```

## متدهای اصلی

### execute()
```typescript
async execute(context: CommandContext): Promise<void>
```
**توضیح:** متد اصلی اجرای دستورات trading
**پارامترها:**
- `context`: شامل userId، args، messageId و اطلاعات پیام

**دستورات پشتیبانی شده:**
- `buy`: خرید توکن
- `sell`: فروش توکن
- `snipe`: شروع snipe
- `stop`: توقف snipe
- `analyze`: تجزیه و تحلیل توکن

**فرآیند:**
1. validation قابلیت trading
2. بررسی args ورودی
3. routing به متد مناسب
4. نمایش menu در صورت عدم وجود action

### handleBuyCommand()
```typescript
private async handleBuyCommand(context: CommandContext): Promise<void>
```
**توضیح:** مدیریت دستور خرید توکن
**فرمت دستور:**
```
/trade buy <token_address> <amount> [slippage]
```

**نمونه:**
```
/trade buy 8k4h14tQXTRB4juCjgudXvei5nn24Vw1hEZP97Aopump 0.001 3
```

**فرآیند:**
1. validation پارامترهای ورودی
2. بررسی آدرس توکن
3. تأیید مقدار و slippage
4. اجرای عملیات خرید
5. نمایش نتیجه

### handleSellCommand()
```typescript
private async handleSellCommand(context: CommandContext): Promise<void>
```
**توضیح:** مدیریت دستور فروش توکن
**فرمت دستور:**
```
/trade sell <token_address> <percentage|amount> [slippage]
```

**نمونه‌ها:**
```
/trade sell 8k4h14tQXTRB4juCjgudXvei5nn24Vw1hEZP97Aopump 50%
/trade sell 8k4h14tQXTRB4juCjgudXvei5nn24Vw1hEZP97Aopump 1000
```

### handleSnipeCommand()
```typescript
private async handleSnipeCommand(context: CommandContext): Promise<void>
```
**توضیح:** راه‌اندازی snipe برای توکن جدید
**فرمت دستور:**
```
/trade snipe <token_address> <amount> [market_cap_limit]
```

**ویژگی‌ها:**
- خرید خودکار توکن‌های جدید
- فیلتر market cap
- چندین snipe همزمان
- monitoring مداوم

### analyzeToken()
```typescript
private async analyzeToken(context: CommandContext): Promise<void>
```
**توضیح:** تجزیه و تحلیل کامل توکن
**اطلاعات ارائه شده:**
- قیمت فعلی و market cap
- حجم معاملات 24 ساعته
- liquidity pools
- holder distribution
- security analysis (honeypot, rug pull)
- social media sentiment

## Callback Handlers

### handleCallback()
```typescript
async handleCallback(context: CallbackContext): Promise<void>
```
**توضیح:** مدیریت کلیک‌های inline keyboard
**Callback Types:**
- `trading_menu`: نمایش منوی اصلی
- `quick_buy`: خرید سریع
- `quick_sell`: فروش سریع
- `snipe_settings`: تنظیمات snipe
- `active_snipes`: snipe های فعال
- `trading_history`: تاریخچه معاملات

### showTradingMenu()
```typescript
private async showTradingMenu(userId: number): Promise<void>
```
**توضیح:** نمایش منوی اصلی trading
**محتوا:**
```
🎯 منوی معاملات

انتخاب کنید:
• ⚡ خرید سریع
• 💸 فروش سریع  
• 🎯 تنظیمات Snipe
• 📊 Snipe های فعال
• 📈 تاریخچه معاملات
• 🔍 تجزیه و تحلیل توکن
```

### Quick Trading Features

#### showQuickBuyMenu()
```typescript
private async showQuickBuyMenu(userId: number): Promise<void>
```
**کلیدهای سریع:**
- 0.001 SOL
- 0.005 SOL
- 0.01 SOL
- 0.05 SOL
- مقدار دلخواه

#### showQuickSellMenu()
```typescript
private async showQuickSellMenu(userId: number): Promise<void>
```
**گزینه‌های فروش:**
- 25% holdings
- 50% holdings
- 75% holdings
- 100% holdings
- مقدار دلخواه

## Snipe Management

### showSnipeSettings()
```typescript
private async showSnipeSettings(userId: number): Promise<void>
```
**تنظیمات قابل تغییر:**
- مقدار خرید پیش‌فرض
- حداکثر market cap
- درصد slippage
- فیلترهای امنیتی
- auto-sell settings

### showActiveSnipes()
```typescript
private async showActiveSnipes(userId: number): Promise<void>
```
**اطلاعات نمایش داده شده:**
- لیست توکن‌های snipe شده
- وضعیت هر snipe
- زمان شروع
- مقدار خرید
- دکمه‌های توقف

### startSnipeSetup()
```typescript
private async startSnipeSetup(userId: number): Promise<void>
```
**راه‌اندازی snipe جدید:**
1. درخواست آدرس توکن
2. تنظیم مقدار خرید
3. تعیین فیلترها
4. تأیید نهایی
5. شروع monitoring

### stopSnipe()
```typescript
private async stopSnipe(context: CommandContext): Promise<void>
```
**توقف snipe:**
- توقف monitoring
- لغو pending orders
- آزادسازی منابع
- گزارش نهایی

## Validation و Security

### validateTradeParams()
```typescript
private validateTradeParams(params: TradeParams): ValidationResult
```
**موارد بررسی:**
- معتبر بودن آدرس توکن
- محدوده مقدار معامله
- درصد slippage معقول
- کافی بودن موجودی

### checkTradingPermission()
```typescript
private async checkTradingPermission(userId: number): Promise<boolean>
```
**بررسی‌ها:**
- فعال بودن قابلیت trading
- عدم وجود در blacklist
- compliance با محدودیت‌ها

### validateTokenAddress()
```typescript
private validateTokenAddress(address: string): boolean
```
**اعتبارسنجی آدرس:**
- فرمت صحیح PublicKey
- عدم استفاده از placeholder
- وجود در blockchain

## Error Handling

### handleTradingError()
```typescript
private async handleTradingError(
  error: Error, 
  userId: number, 
  operation: string
): Promise<void>
```
**انواع خطاها:**
- `INSUFFICIENT_BALANCE`: موجودی ناکافی
- `INVALID_TOKEN`: توکن نامعتبر
- `SLIPPAGE_EXCEEDED`: slippage بیش از حد
- `NETWORK_ERROR`: خطای شبکه
- `TRANSACTION_FAILED`: تراکنش ناموفق

**پیام‌های کاربری:**
```
❌ موجودی کافی نیست
⚠️ آدرس توکن نامعتبر است
📈 Slippage بیش از حد مجاز
🌐 خطا در اتصال به شبکه
❌ تراکنش انجام نشد
```

## Message Templates

### Success Messages
```typescript
const buySuccessTemplate = `
✅ *خرید موفق*

🪙 توکن: {symbol}
💰 مقدار: {amount} SOL
🔄 توکن‌های دریافتی: {tokens}
💸 کارمزد: {fee} SOL
🧾 تراکنش: {signature}

⏱️ زمان اجرا: {executionTime}ms
`;
```

### Error Messages
```typescript
const errorTemplate = `
❌ *خطا در {operation}*

🔍 علت: {reason}
💡 راهکار: {solution}

برای تلاش مجدد /trade را بزنید.
`;
```

### Snipe Status
```typescript
const snipeStatusTemplate = `
🎯 *وضعیت Snipe*

📍 توکن: {tokenAddress}
💰 مقدار: {amount} SOL
📊 Market Cap: {marketCap} SOL
⏰ شروع: {startTime}
🔄 وضعیت: {status}

{actionButtons}
`;
```

## Integration با Core Bot

### Connection به AutoBuyer
```typescript
private async executeBuy(params: TradeParams): Promise<TradeResult> {
  const autoBuyer = this.getAutoBuyerInstance();
  
  const tokenInfo: TokenInfo = {
    mint: new PublicKey(params.tokenAddress),
    bondingCurve: await this.getBondingCurve(params.tokenAddress),
    creator: await this.getCreator(params.tokenAddress)
  };
  
  return await autoBuyer.executeBuy(tokenInfo);
}
```

### Portfolio Updates
```typescript
private async updatePortfolio(
  userId: number, 
  tradeResult: TradeResult
): Promise<void> {
  if (tradeResult.success) {
    await this.portfolioHandler.addPosition(userId, {
      tokenAddress: tradeResult.tokenAddress,
      amount: tradeResult.tokensReceived,
      cost: tradeResult.solSpent,
      timestamp: tradeResult.timestamp
    });
  }
}
```

## Performance Optimizations

### Caching Strategy
```typescript
interface TokenCache {
  address: string;
  info: TokenInfo;
  timestamp: number;
  ttl: number;
}

private tokenCache = new Map<string, TokenCache>();
```

### Batch Operations
```typescript
private async processBatchTrades(
  trades: TradeRequest[]
): Promise<TradeResult[]> {
  const results = await Promise.allSettled(
    trades.map(trade => this.executeTrade(trade))
  );
  
  return results.map(result => 
    result.status === 'fulfilled' ? result.value : null
  ).filter(Boolean);
}
```

### Rate Limiting
```typescript
private tradingRateLimit = new Map<number, {
  count: number;
  resetTime: number;
}>();

private checkRateLimit(userId: number): boolean {
  const limit = this.tradingRateLimit.get(userId);
  const now = Date.now();
  
  if (!limit || now > limit.resetTime) {
    this.tradingRateLimit.set(userId, {
      count: 1,
      resetTime: now + 60000 // 1 minute
    });
    return true;
  }
  
  if (limit.count >= 10) { // max 10 trades per minute
    return false;
  }
  
  limit.count++;
  return true;
}
```

## نمونه استفاده

### خرید ساده
```
کاربر: /trade buy 8k4h14tQXTRB4juCjgudXvei5nn24Vw1hEZP97Aopump 0.001 3

ربات: 
⏳ در حال پردازش خرید...

✅ خرید موفق
🪙 توکن: PUMP
💰 مقدار: 0.001 SOL  
🔄 توکن‌های دریافتی: 1,234.56
💸 کارمزد: 0.00005 SOL
🧾 تراکنش: abc123...
```

### راه‌اندازی Snipe
```
کاربر: /trade snipe

ربات:
🎯 راه‌اندازی Snipe جدید

1️⃣ آدرس توکن را وارد کنید:
[User inputs token address]

2️⃣ مقدار خرید (SOL):
[User selects 0.001]

3️⃣ حداکثر Market Cap:
[User selects 10 SOL]

✅ Snipe تنظیم شد و فعال است!
📊 در انتظار دریافت توکن...
```

## Best Practices

### User Experience
- پیام‌های واضح و فهمیدنی
- کلیدهای سریع برای عملیات مکرر
- نمایش progress برای عملیات طولانی
- error handling دوستانه

### Security
- validation کامل ورودی‌ها
- rate limiting مناسب
- محدودیت مقدار معاملات
- audit trail کامل

### Performance
- caching اطلاعات توکن
- batch processing
- async operations
- connection pooling

## وابستگی‌ها
- `./base`: BaseHandler abstract class
- `../utils/error-handler`: مدیریت خطا
- `../utils/config`: تنظیمات
- Core trading classes: `AutoBuyer`, `TradeLogger`
- Solana libraries: `@solana/web3.js`
