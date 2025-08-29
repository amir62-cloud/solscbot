# مستندات کلاس TradeLogger

## نمای کلی
کلاس `TradeLogger` مسئول ثبت و نگهداری تمام اطلاعات مربوط به معاملات، آمار عملکرد و گزارش‌گیری کامل از فعالیت‌های bot است. این کلاس تمام جزئیات خرید، فروش، کارمزدها و metrics عملکرد را در فایل JSON ذخیره می‌کند.

## مسیر فایل
```
src/trade-logger.ts
```

## ویژگی‌های کلیدی
- ✅ ثبت کامل تمام معاملات با جزئیات
- ✅ پیگیری آمار عملکرد session
- ✅ ذخیره‌سازی در فرمت JSON قابل خواندن
- ✅ محاسبه success rate و average execution time
- ✅ ثبت اطلاعات کارمزدها و هزینه‌ها
- ✅ گزارش‌گیری مرحله‌ای فرآیند خرید

## فیلدهای کلاس

### خصوصیات اصلی
```typescript
private logFile: string;        // مسیر فایل لاگ
private startTime: number;      // زمان شروع session
```

## ساختار فایل لاگ

### ساختار کلی JSON
```json
{
  "session_start": "ISO timestamp",
  "session_end": "ISO timestamp", 
  "session_duration_ms": number,
  "wallet_address": "string",
  "initial_balance": number,
  "trades": [],
  "tokens_detected": [],
  "tokens_purchased": [],
  "total_spent": number,
  "total_fees": number,
  "session_summary": {
    "total_trades": number,
    "successful_trades": number,
    "failed_trades": number,
    "success_rate_percent": number,
    "total_execution_time": number,
    "average_execution_time_ms": number
  }
}
```

### ساختار Trade Object
```json
{
  "trade_id": "string",
  "type": "BUY",
  "token_address": "string",
  "status": "STARTED|COMPLETED|FAILED",
  "amount_sol": number,
  "start_time": "ISO timestamp",
  "end_time": "ISO timestamp",
  "start_timestamp": number,
  "end_timestamp": number,
  "execution_time_ms": number,
  "steps": [],
  "fees": {
    "transaction_fee": number,
    "priority_fee": number,
    "total_fee": number
  },
  "result": {
    "success": boolean,
    "tokens_received": number,
    "final_price": number,
    "slippage_actual": number,
    "signature": "string",
    "error": "string"
  }
}
```

## متدهای اصلی

### constructor()
```typescript
constructor()
```
**توضیح:** سازنده کلاس که فایل لاگ جدید ایجاد می‌کند
**عملکرد:**
- تنظیم زمان شروع session
- ایجاد نام فایل با timestamp
- مقداردهی اولیه فایل JSON
- نمایش مسیر فایل لاگ

**نام‌گذاری فایل:** `trade-log-{timestamp}.json`

### logWalletInfo()
```typescript
logWalletInfo(address: string, balance: number): void
```
**توضیح:** ثبت اطلاعات اولیه کیف پول
**پارامترها:**
- `address`: آدرس کیف پول
- `balance`: موجودی اولیه (SOL)

**خروجی کنسول:**
```
💳 Wallet logged: {address} ({balance} SOL)
```

### logTokenDetection()
```typescript
logTokenDetection(tokenInfo: any): void
```
**توضیح:** ثبت تشخیص توکن جدید
**پارامترها:**
- `tokenInfo`: اطلاعات توکن شامل mint، name، symbol، marketCap

**فیلدهای ثبت شده:**
- timestamp: زمان تشخیص
- token_address: آدرس توکن
- token_name: نام توکن
- token_symbol: نماد توکن
- market_cap_sol: ارزش بازار به SOL
- detection_source: منبع تشخیص (pumpportal.fun)
- bonding_curve: آدرس bonding curve
- created_timestamp: زمان ایجاد توکن
- seconds_since_creation: مدت زمان از ایجاد
- age_status: وضعیت سن (fresh/old)

**خروجی کنسول:**
```
🎯 TOKEN DETECTED LOGGED: {token_address}
📛 Name: {name}
🏷️ Symbol: {symbol}
⏰ Age: {seconds}s ({status})
💰 Market Cap: {cap} SOL
```

### logBuyStart()
```typescript
logBuyStart(tokenAddress: string, amountSol: number): string
```
**توضیح:** ثبت شروع فرآیند خرید و تولید trade ID
**پارامترها:**
- `tokenAddress`: آدرس توکن
- `amountSol`: مقدار خرید (SOL)

**خروجی:** trade ID منحصر به فرد
**فرمت Trade ID:** `trade_{timestamp}_{random}`

**خروجی کنسول:**
```
🚀 BUY STARTED LOGGED: {tradeId}
🎯 Token: {tokenAddress}
💰 Amount: {amountSol} SOL
```

### logBuyStep()
```typescript
logBuyStep(tradeId: string, step: string, details: any, duration?: number): void
```
**توضیح:** ثبت مراحل مختلف فرآیند خرید
**پارامترها:**
- `tradeId`: شناسه معامله
- `step`: نام مرحله
- `details`: جزئیات مرحله
- `duration`: مدت زمان اجرا (اختیاری)

**نمونه مراحل:**
- "VALIDATE_ADDRESSES"
- "FETCH_CURVE_STATE"
- "CALCULATE_PRICE"
- "CREATE_TRANSACTION"
- "SEND_TRANSACTION"

**خروجی کنسول:**
```
📋 STEP LOGGED [{tradeId}]: {step}
⏱️ Duration: {duration}ms
📝 Details: {JSON details}
```

### logFees()
```typescript
logFees(tradeId: string, transactionFee: number, priorityFee?: number): void
```
**توضیح:** ثبت کارمزدهای تراکنش
**پارامترها:**
- `tradeId`: شناسه معامله
- `transactionFee`: کارمزد پایه تراکنش
- `priorityFee`: کارمزد اولویت (اختیاری)

**محاسبات:**
- total_fee = transactionFee + priorityFee
- به‌روزرسانی total_fees کل session

**خروجی کنسول:**
```
💸 FEES LOGGED [{tradeId}]:
🧾 Transaction Fee: {fee} SOL
🚀 Priority Fee: {priority} SOL
💰 Total Fee: {total} SOL
```

### logBuyResult()
```typescript
logBuyResult(
  tradeId: string, 
  success: boolean, 
  signature?: string, 
  tokensReceived?: number,
  finalPrice?: number,
  slippage?: number,
  error?: string
): void
```
**توضیح:** ثبت نتیجه نهایی عملیات خرید
**پارامترها:**
- `tradeId`: شناسه معامله
- `success`: موفقیت عملیات
- `signature`: شناسه تراکنش (اختیاری)
- `tokensReceived`: تعداد توکن دریافتی (اختیاری)
- `finalPrice`: قیمت نهایی (اختیاری)
- `slippage`: slippage واقعی (اختیاری)
- `error`: پیام خطا (اختیاری)

**به‌روزرسانی آمار:**
- تعداد کل معاملات
- تعداد معاملات موفق/ناموفق
- کل مبلغ خرج شده
- اضافه کردن به لیست tokens_purchased

**خروجی کنسول:**
```
🏁 BUY RESULT LOGGED [{tradeId}]:
✅ Success: {success}
🧾 Signature: {signature}
🪙 Tokens: {tokens}
💲 Price: {price} SOL
❌ Error: {error}
⏱️ Execution: {time}ms
```

### logSessionSummary()
```typescript
logSessionSummary(): void
```
**توضیح:** ثبت آمار نهایی session و محاسبه metrics عملکرد
**محاسبات:**
- مدت زمان کل session
- نرخ موفقیت (success rate)
- میانگین زمان اجرا
- جمع‌بندی کلی عملکرد

**آمار محاسبه شده:**
- session_duration_ms
- success_rate_percent
- average_execution_time_ms

**خروجی کنسول:**
```
📊 === SESSION SUMMARY LOGGED ===
⏰ Duration: {minutes} minutes
🔄 Total Trades: {total}
✅ Successful: {successful}
❌ Failed: {failed}
📈 Success Rate: {rate}%
💰 Total Spent: {spent} SOL
💸 Total Fees: {fees} SOL
⚡ Avg Execution: {avg}ms
📝 Log File: {path}
================================
```

### getLastPurchasedToken()
```typescript
getLastPurchasedToken(): string | null
```
**توضیح:** دریافت آدرس آخرین توکن خریداری شده
**خروجی:** آدرس توکن یا null در صورت عدم وجود

### getLogFilePath()
```typescript
getLogFilePath(): string
```
**توضیح:** دریافت مسیر کامل فایل لاگ
**خروجی:** مسیر فایل لاگ

## متدهای کمکی خصوصی

### getTimestamp()
```typescript
private getTimestamp(): string
```
**توضیح:** تولید timestamp برای نام‌گذاری فایل
**فرمت:** ISO string با جایگزینی کاراکترهای خاص

### initializeLog()
```typescript
private initializeLog(): void
```
**توضیح:** مقداردهی اولیه فایل لاگ با ساختار پایه

### readLog()
```typescript
private readLog(): any
```
**توضیح:** خواندن محتوای فایل لاگ
**مدیریت خطا:** بازگشت object خالی در صورت خطا

### writeLog()
```typescript
private writeLog(data: any): void
```
**توضیح:** نوشتن داده در فایل لاگ
**فرمت:** JSON با indentation مناسب

## نمونه استفاده

### راه‌اندازی
```typescript
const tradeLogger = new TradeLogger();

// ثبت اطلاعات کیف پول
tradeLogger.logWalletInfo(
  "wallet_address", 
  1.5  // موجودی اولیه
);
```

### ثبت فرآیند خرید
```typescript
// شروع خرید
const tradeId = tradeLogger.logBuyStart(
  "token_address",
  0.001  // مقدار خرید
);

// ثبت مراحل
tradeLogger.logBuyStep(tradeId, "VALIDATE_ADDRESSES", {
  mint: "address1",
  curve: "address2"
}, 150);

tradeLogger.logBuyStep(tradeId, "SEND_TRANSACTION", {
  signature: "tx_signature"
}, 2000);

// ثبت کارمزد
tradeLogger.logFees(tradeId, 0.000005, 0.0001);

// ثبت نتیجه
tradeLogger.logBuyResult(
  tradeId,
  true,  // موفق
  "transaction_signature",
  1000.5,  // توکن دریافتی
  0.000001,  // قیمت نهایی
  0.02  // slippage
);
```

### اتمام session
```typescript
tradeLogger.logSessionSummary();
console.log(`Log file: ${tradeLogger.getLogFilePath()}`);
```

## ویژگی‌های خاص

### Thread Safety
- فایل I/O همگی synchronous است
- مناسب برای استفاده single-threaded

### Performance
- نوشتن بلافاصله در فایل (بدون buffer)
- فرمت JSON قابل خواندن

### Persistence
- ذخیره‌سازی دائمی اطلاعات
- قابلیت بازیابی در صورت restart

### Debugging
- لاگ‌گیری مرحله‌ای دقیق
- جزئیات کامل خطاها
- تایم‌استمپ دقیق تمام عملیات

## نکات مهم

1. **File Management:** هر session یک فایل جداگانه ایجاد می‌کند
2. **Memory Usage:** اطلاعات همواره از فایل خوانده می‌شود
3. **Error Handling:** خطاهای I/O مدیریت می‌شوند
4. **Timestamp Format:** ISO string برای سازگاری
5. **JSON Structure:** ساختار ثابت و قابل parse
