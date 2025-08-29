# مستندات کلاس BaseHandler

## نمای کلی
کلاس `BaseHandler` کلاس پایه برای تمام handler های Telegram Bot است. این کلاس abstract interface مشترک، utility method ها و error handling منظم برای تمام handler ها فراهم می‌کند.

## مسیر فایل
```
telegram-bot/src/handlers/base.ts
```

## ویژگی‌های کلیدی
- 🏗️ کلاس abstract پایه برای تمام handler ها
- 🔄 interface مشترک برای command و callback handling
- 🛡️ error handling یکپارچه
- 📝 utility method های مشترک
- ⚡ پشتیبانی از Markdown formatting
- 🔐 validation و security helpers
- 📊 logging و monitoring مشترک

## Interface‌های مهم

### CommandContext
```typescript
interface CommandContext {
  bot: TelegramBot;           // instance bot
  msg: Message;               // پیام دریافتی
  args: string[];             // آرگومان‌های command
  userId: number;             // شناسه کاربر
  username?: string;          // نام کاربری (اختیاری)
  isAdmin: boolean;           // وضعیت admin
}
```

### CallbackContext
```typescript
interface CallbackContext {
  bot: TelegramBot;           // instance bot
  query: CallbackQuery;       // callback query object
  data: string;               // داده callback
  userId: number;             // شناسه کاربر
  username?: string;          // نام کاربری (اختیاری)
  isAdmin: boolean;           // وضعیت admin
}
```

## متدهای اصلی

### constructor()
```typescript
constructor(bot: TelegramBot)
```
**توضیح:** سازنده کلاس که instance bot را دریافت می‌کند
**پارامترها:**
- `bot`: instance اصلی TelegramBot

### execute() (Abstract)
```typescript
abstract execute(context: CommandContext): Promise<void>
```
**توضیح:** متد abstract که باید در تمام handler های فرزند پیاده‌سازی شود
**مسئولیت:** پردازش اصلی command
**پارامترها:**
- `context`: شامل تمام اطلاعات مورد نیاز برای پردازش

### handleCallback() (Optional)
```typescript
async handleCallback(context: CallbackContext): Promise<void>
```
**توضیح:** متد اختیاری برای پردازش callback query ها
**پیاده‌سازی پیش‌فرض:** پیام خطای "عملیات پشتیبانی نمی‌شود"

## Utility Methods

### sendMessage()
```typescript
protected async sendMessage(
  chatId: number, 
  text: string, 
  options?: any
): Promise<void>
```
**توضیح:** ارسال پیام با error handling و تنظیمات پیش‌فرض
**ویژگی‌ها:**
- parse_mode: 'Markdown'
- disable_web_page_preview: true
- error handling خودکار
- logging ارسال پیام

**استفاده:**
```typescript
await this.sendMessage(userId, '*پیام موفقیت*\n\nعملیات انجام شد.');
```

### sendEditedMessage()
```typescript
protected async sendEditedMessage(
  chatId: number,
  messageId: number,
  text: string,
  options?: any
): Promise<void>
```
**توضیح:** ویرایش پیام موجود
**کاربرد:** به‌روزرسانی پیام‌های dynamic مثل قیمت‌ها

### sendPhoto()
```typescript
protected async sendPhoto(
  chatId: number,
  photo: string | Buffer,
  options?: any
): Promise<void>
```
**توضیح:** ارسال تصویر با error handling

### sendDocument()
```typescript
protected async sendDocument(
  chatId: number,
  document: string | Buffer,
  options?: any
): Promise<void>
```
**توضیح:** ارسال فایل/سند

## Validation Methods

### validateFeature()
```typescript
protected validateFeature(featureName: string): boolean
```
**توضیح:** بررسی فعال بودن یک قابلیت
**استفاده:**
```typescript
if (!this.validateFeature('trading')) {
  await this.sendMessage(userId, '🚫 قابلیت معاملات غیرفعال است.');
  return;
}
```

### validatePermission()
```typescript
protected validatePermission(
  userId: number, 
  requiredPermission: string
): boolean
```
**توضیح:** بررسی مجوز کاربر برای عملیات خاص

### validateInput()
```typescript
protected validateInput(
  input: string, 
  type: 'address' | 'amount' | 'percentage'
): ValidationResult
```
**توضیح:** اعتبارسنجی ورودی‌های کاربر

## Error Handling

### handleError()
```typescript
protected async handleError(
  error: Error, 
  userId: number, 
  operation?: string
): Promise<void>
```
**توضیح:** مدیریت یکپارچه خطاها
**ویژگی‌ها:**
- لاگ‌گیری خطا
- ارسال پیام مناسب به کاربر
- طبقه‌بندی نوع خطا

**پیام‌های خطا:**
```typescript
const errorMessages = {
  NETWORK_ERROR: '🌐 خطا در اتصال به شبکه',
  VALIDATION_ERROR: '⚠️ اطلاعات ورودی نامعتبر',
  PERMISSION_ERROR: '🚫 شما مجوز این عملیات را ندارید',
  RATE_LIMIT_ERROR: '⏱️ لطفاً کمی صبر کنید',
  INTERNAL_ERROR: '❌ خطای داخلی رخ داد'
};
```

## UI Helper Methods

### createInlineKeyboard()
```typescript
protected createInlineKeyboard(buttons: InlineKeyboardButton[][]): InlineKeyboardMarkup
```
**توضیح:** ساخت keyboard inline
**نمونه:**
```typescript
const keyboard = this.createInlineKeyboard([
  [
    { text: '💰 خرید', callback_data: 'buy' },
    { text: '💸 فروش', callback_data: 'sell' }
  ],
  [
    { text: '📊 آمار', callback_data: 'stats' }
  ]
]);
```

### createReplyKeyboard()
```typescript
protected createReplyKeyboard(buttons: string[][]): ReplyKeyboardMarkup
```
**توضیح:** ساخت keyboard ثابت

### formatNumber()
```typescript
protected formatNumber(
  number: number, 
  decimals: number = 6
): string
```
**توضیح:** فرمت‌بندی اعداد برای نمایش
**نمونه:**
```typescript
const formatted = this.formatNumber(0.0012345, 4); // "0.0012"
```

### formatPercentage()
```typescript
protected formatPercentage(percentage: number): string
```
**توضیح:** فرمت‌بندی درصد با رنگ‌بندی
**نمونه:**
```typescript
const formatted = this.formatPercentage(5.67); // "🟢 +5.67%"
const formatted2 = this.formatPercentage(-2.34); // "🔴 -2.34%"
```

### formatAddress()
```typescript
protected formatAddress(address: string, length: number = 8): string
```
**توضیح:** کوتاه کردن آدرس‌ها برای نمایش
**نمونه:**
```typescript
const short = this.formatAddress('7qWXpn...8kH2vM'); // "7qWXpn...8kH2vM"
```

## Caching Methods

### setCacheValue()
```typescript
protected setCacheValue(
  key: string, 
  value: any, 
  ttl: number = 300000
): void
```
**توضیح:** ذخیره‌سازی مقدار در cache با TTL

### getCacheValue()
```typescript
protected getCacheValue<T>(key: string): T | null
```
**توضیح:** بازیابی مقدار از cache

### clearCache()
```typescript
protected clearCache(pattern?: string): void
```
**توضیح:** پاک کردن cache

## Logging Methods

### logActivity()
```typescript
protected logActivity(
  userId: number, 
  action: string, 
  details?: any
): void
```
**توضیح:** ثبت فعالیت کاربر

### logError()
```typescript
protected logError(
  error: Error, 
  context: any
): void
```
**توضیح:** ثبت خطا با context

### logPerformance()
```typescript
protected logPerformance(
  operation: string, 
  duration: number
): void
```
**توضیح:** ثبت performance metrics

## Rate Limiting

### checkRateLimit()
```typescript
protected checkRateLimit(
  userId: number, 
  operation: string
): boolean
```
**توضیح:** بررسی محدودیت نرخ درخواست
**استفاده:**
```typescript
if (!this.checkRateLimit(userId, 'trade')) {
  await this.sendMessage(userId, '⏱️ لطفاً کمی صبر کنید');
  return;
}
```

## نمونه پیاده‌سازی Handler

### Custom Handler Example
```typescript
import BaseHandler, { CommandContext, CallbackContext } from './base';

export class CustomHandler extends BaseHandler {
  async execute(context: CommandContext): Promise<void> {
    const { userId, args } = context;
    
    try {
      // بررسی مجوز
      if (!this.validateFeature('custom_feature')) {
        await this.sendMessage(userId, '🚫 قابلیت غیرفعال است');
        return;
      }
      
      // بررسی rate limit
      if (!this.checkRateLimit(userId, 'custom_operation')) {
        await this.sendMessage(userId, '⏱️ لطفاً کمی صبر کنید');
        return;
      }
      
      // اعتبارسنجی ورودی
      if (args.length === 0) {
        await this.showMenu(userId);
        return;
      }
      
      // پردازش اصلی
      const result = await this.processCommand(args);
      
      // نمایش نتیجه
      await this.sendMessage(userId, `✅ نتیجه: ${result}`);
      
      // ثبت فعالیت
      this.logActivity(userId, 'custom_command', { args, result });
      
    } catch (error) {
      await this.handleError(error as Error, userId, 'custom_command');
    }
  }
  
  async handleCallback(context: CallbackContext): Promise<void> {
    const { userId, data } = context;
    
    switch (data) {
      case 'custom_action':
        await this.handleCustomAction(userId);
        break;
      default:
        await this.sendMessage(userId, '❓ عملیات نامشخص');
    }
  }
  
  private async showMenu(userId: number): Promise<void> {
    const keyboard = this.createInlineKeyboard([
      [
        { text: '🔧 عملیات ۱', callback_data: 'custom_action' },
        { text: '📊 عملیات ۲', callback_data: 'another_action' }
      ]
    ]);
    
    await this.sendMessage(userId, 
      '*منوی سفارشی*\n\nیکی از گزینه‌ها را انتخاب کنید:', 
      { reply_markup: keyboard }
    );
  }
}
```

## Best Practices

### Error Handling Pattern
```typescript
async execute(context: CommandContext): Promise<void> {
  const { userId } = context;
  
  try {
    // validation
    if (!this.validateFeature('feature_name')) {
      await this.sendMessage(userId, '🚫 قابلیت غیرفعال است');
      return;
    }
    
    // rate limiting
    if (!this.checkRateLimit(userId, 'operation_name')) {
      await this.sendMessage(userId, '⏱️ لطفاً کمی صبر کنید');
      return;
    }
    
    // main logic
    const result = await this.performOperation();
    
    // success response
    await this.sendMessage(userId, `✅ ${result}`);
    
  } catch (error) {
    await this.handleError(error as Error, userId, 'operation_name');
  }
}
```

### Callback Handling Pattern
```typescript
async handleCallback(context: CallbackContext): Promise<void> {
  const { userId, data } = context;
  
  // answer callback query first
  await this.bot.answerCallbackQuery(context.query.id);
  
  // route to specific handler
  switch (data) {
    case 'action1':
      await this.handleAction1(userId);
      break;
    case 'action2':
      await this.handleAction2(userId);
      break;
    default:
      await this.sendMessage(userId, '❓ عملیات نامشخص');
  }
}
```

### UI Consistency
```typescript
// استفاده از format helper ها
const price = this.formatNumber(0.0012345, 6);
const change = this.formatPercentage(5.67);
const address = this.formatAddress(tokenAddress);

const message = `
💰 *قیمت:* ${price} SOL
📈 *تغییر:* ${change}
🪙 *آدرس:* \`${address}\`
`;
```

## Configuration

### Handler Settings
```typescript
interface HandlerConfig {
  rateLimits: {
    [operation: string]: {
      maxRequests: number;
      windowMs: number;
    };
  };
  features: {
    [feature: string]: boolean;
  };
  permissions: {
    [permission: string]: string[];
  };
}
```

### Error Messages
```typescript
const ERROR_MESSAGES = {
  FEATURE_DISABLED: '🚫 این قابلیت غیرفعال است',
  RATE_LIMITED: '⏱️ لطفاً کمی صبر کنید',
  NO_PERMISSION: '🚫 شما مجوز این عملیات را ندارید',
  INVALID_INPUT: '⚠️ اطلاعات ورودی نامعتبر است',
  NETWORK_ERROR: '🌐 خطا در اتصال به شبکه',
  INTERNAL_ERROR: '❌ خطای داخلی رخ داد'
};
```

## Performance Considerations

### Caching Strategy
- Cache کردن نتایج API calls
- TTL مناسب برای انواع مختلف داده
- Cleanup منظم cache

### Rate Limiting
- محدودیت per-user per-operation
- sliding window approach
- graceful degradation

### Error Recovery
- Retry mechanism برای network errors
- Fallback responses
- Circuit breaker pattern

## وابستگی‌ها
- `node-telegram-bot-api`: Telegram Bot operations
- `../utils/error-handler`: مدیریت خطا
- `../utils/config`: تنظیمات
- Built-in caching و validation utilities
