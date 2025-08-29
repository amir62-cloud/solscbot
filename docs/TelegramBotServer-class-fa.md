# مستندات کلاس TelegramBotServer

## نمای کلی
کلاس `TelegramBotServer` هسته اصلی Telegram Bot است که رابط کاربری تلگرام برای مدیریت sniper bot فراهم می‌کند. این کلاس تمام handler های مختلف را مدیریت می‌کند و امنیت، middleware و routing پیام‌ها را بر عهده دارد.

## مسیر فایل
```
telegram-bot/src/bot.ts
```

## ویژگی‌های کلیدی
- 🤖 مدیریت کامل Telegram Bot API
- 🔐 سیستم امنیتی پیشرفته با middleware
- 🛡️ Rate limiting و spam protection
- 👥 مدیریت نقش‌های کاربری (admin/user)
- 🔧 حالت تعمیر (maintenance mode)
- 📱 پشتیبانی از inline keyboards
- 🔄 Error handling و recovery
- 📊 لاگ‌گیری کامل فعالیت‌ها

## فیلدهای کلاس

### Telegram Bot Instance
```typescript
private bot: TelegramBot;
```

### Security Layer
```typescript
private security: SecurityMiddleware;
```

### Handler Objects
```typescript
private commandHandler: CommandHandler;     // مدیریت دستورات عمومی
private walletHandler: WalletHandler;       // مدیریت کیف پول
private tradingHandler: TradingHandler;     // عملیات معاملاتی
private portfolioHandler: PortfolioHandler; // مدیریت پورتفولیو
private alertsHandler: AlertsHandler;       // سیستم هشدارها
private adminHandler: AdminHandler;         // عملیات مدیریتی
```

## متدهای اصلی

### constructor()
```typescript
constructor()
```
**توضیح:** سازنده کلاس که تمام components را مقداردهی می‌کند
**فرآیند:**
1. دریافت bot token از config
2. ایجاد TelegramBot instance
3. مقداردهی SecurityMiddleware
4. ایجاد تمام handler ها
5. راه‌اندازی event handlers
6. تنظیم error handling

**Validation:**
```typescript
const token = config.get('token');
if (!token) {
  throw new Error('Telegram bot token is required');
}
```

### setupEventHandlers()
```typescript
private setupEventHandlers(): void
```
**توضیح:** تنظیم event listener ها برای پیام‌های مختلف
**Event Types:**
- `message`: پیام‌های متنی
- `callback_query`: کلیک‌های inline keyboard
- `polling_error`: خطاهای polling
- `error`: خطاهای عمومی

**Message Processing Pipeline:**
1. بررسی نوع پیام (text/non-text)
2. Security validation
3. Maintenance mode check
4. Command parsing
5. Handler routing

### Security Checks

#### checkMessage()
```typescript
const securityResult = await this.security.checkMessage(msg);
```
**موارد بررسی شده:**
- **Rate Limiting**: محدودیت تعداد پیام در زمان
- **Ban Status**: بررسی کاربران محروم
- **Spam Detection**: تشخیص پیام‌های اسپم
- **Content Filtering**: فیلتر محتوای مشکوک

**Response Messages:**
```
⚠️ شما خیلی سریع پیام می‌فرستید. لطفاً کمی صبر کنید.
🚫 شما از استفاده از ربات محروم شده‌اید.
⚠️ پیام شما به عنوان اسپم شناسایی شد.
```

#### Maintenance Mode
```typescript
if (config.get('maintenance').enabled && !this.isAdmin(userId)) {
  await this.bot.sendMessage(userId, 
    '🔧 *ربات در حال تعمیر است*\n\n' +
    'لطفاً بعداً مجدداً تلاش کنید.\n\n' +
    'متشکریم از صبر و شکیبایی شما.',
    { parse_mode: 'Markdown' }
  );
  return;
}
```

### Command Processing

#### parseCommand()
```typescript
const [command, ...args] = text.slice(1).split(' ');
const context = {
  userId,
  messageId: msg.message_id,
  chatId: msg.chat.id,
  command: command.toLowerCase(),
  args,
  message: msg
};
```

#### Command Routing
```typescript
switch (command) {
  case 'start':
  case 'help':
  case 'menu':
    await this.commandHandler.execute(context);
    break;
  case 'wallet':
    await this.walletHandler.execute(context);
    break;
  case 'trade':
  case 'buy':
  case 'sell':
    await this.tradingHandler.execute(context);
    break;
  // ... سایر commands
}
```

### Callback Query Handling

#### setupCallbackHandlers()
```typescript
this.bot.on('callback_query', async (query) => {
  const data = query.data;
  const userId = query.from.id;
  
  const context = {
    userId,
    data,
    messageId: query.message?.message_id,
    chatId: query.message?.chat.id,
    query
  };
  
  // Route to appropriate handler
  await this.routeCallback(context);
});
```

#### Callback Routing
```typescript
private async routeCallback(context: CallbackContext): Promise<void> {
  const { data } = context;
  
  if (data.startsWith('wallet_')) {
    await this.walletHandler.handleCallback(context);
  } else if (data.startsWith('trade_')) {
    await this.tradingHandler.handleCallback(context);
  } else if (data.startsWith('portfolio_')) {
    await this.portfolioHandler.handleCallback(context);
  } else if (data.startsWith('alerts_')) {
    await this.alertsHandler.handleCallback(context);
  } else if (data.startsWith('admin_')) {
    await this.adminHandler.handleCallback(context);
  }
}
```

### Error Handling

#### setupErrorHandling()
```typescript
private setupErrorHandling(): void {
  this.bot.on('polling_error', (error) => {
    errorHandler.handlePollingError(error);
  });
  
  this.bot.on('error', (error) => {
    errorHandler.handleBotError(error);
  });
  
  process.on('unhandledRejection', (reason, promise) => {
    errorHandler.handleUnhandledRejection(reason, promise);
  });
}
```

### Utility Methods

#### isAdmin()
```typescript
private isAdmin(userId: number): boolean {
  const adminIds = config.get('admins');
  return adminIds.includes(userId);
}
```

#### handleNonCommandMessage()
```typescript
private async handleNonCommandMessage(msg: TelegramBot.Message): Promise<void> {
  const userId = msg.from?.id;
  if (!userId) return;
  
  // Check if user is in middle of a conversation flow
  const userState = await this.getUserState(userId);
  
  if (userState && userState.waitingFor) {
    await this.handleConversationFlow(msg, userState);
  } else {
    await this.sendHelpMessage(userId);
  }
}
```

## Handler Classes

### CommandHandler
```typescript
class CommandHandler extends BaseHandler {
  // دستورات عمومی: /start, /help, /menu
  async execute(context: CommandContext): Promise<void>
}
```

### WalletHandler
```typescript
class WalletHandler extends BaseHandler {
  // مدیریت کیف پول: balance, import, export
  async execute(context: CommandContext): Promise<void>
  async handleCallback(context: CallbackContext): Promise<void>
}
```

### TradingHandler
```typescript
class TradingHandler extends BaseHandler {
  // عملیات معاملاتی: buy, sell, snipe
  async execute(context: CommandContext): Promise<void>
  async handleCallback(context: CallbackContext): Promise<void>
}
```

### PortfolioHandler
```typescript
class PortfolioHandler extends BaseHandler {
  // مدیریت پورتفولیو: positions, PnL, history
  async execute(context: CommandContext): Promise<void>
  async handleCallback(context: CallbackContext): Promise<void>
}
```

### AlertsHandler
```typescript
class AlertsHandler extends BaseHandler {
  // سیستم هشدارها: price alerts, notifications
  async execute(context: CommandContext): Promise<void>
  async handleCallback(context: CallbackContext): Promise<void>
}
```

### AdminHandler
```typescript
class AdminHandler extends BaseHandler {
  // عملیات مدیریتی: stats, maintenance, user management
  async execute(context: CommandContext): Promise<void>
  async handleCallback(context: CallbackContext): Promise<void>
}
```

## Security Features

### Rate Limiting
```typescript
interface RateLimit {
  windowMs: number;        // پنجره زمانی (میلی‌ثانیه)
  maxRequests: number;     // حداکثر درخواست در پنجره
  blockDuration: number;   // مدت زمان block (میلی‌ثانیه)
}
```

### Spam Detection
```typescript
interface SpamDetection {
  repeatThreshold: number;    // آستانه تکرار پیام
  contentFilters: string[];   // کلمات ممنوع
  linkDetection: boolean;     // تشخیص لینک
}
```

### User Management
```typescript
interface UserState {
  userId: number;
  isBlocked: boolean;
  lastActivity: Date;
  messageCount: number;
  warningCount: number;
}
```

## Configuration

### Bot Settings
```json
{
  "token": "telegram_bot_token",
  "polling": true,
  "maintenance": {
    "enabled": false,
    "message": "ربات در حال تعمیر است"
  },
  "admins": [123456789, 987654321],
  "features": {
    "trading": true,
    "wallet": true,
    "portfolio": true,
    "alerts": true
  }
}
```

### Security Settings
```json
{
  "rateLimit": {
    "windowMs": 60000,
    "maxRequests": 30,
    "blockDuration": 300000
  },
  "spam": {
    "repeatThreshold": 3,
    "contentFilters": ["spam", "scam"],
    "linkDetection": true
  }
}
```

## نمونه استفاده

### راه‌اندازی Bot
```typescript
import { TelegramBotServer } from './bot';

// ایجاد instance
const telegramBot = new TelegramBotServer();

// شروع فعالیت
console.log('🤖 Telegram Bot started successfully');
console.log('Bot username:', await telegramBot.getMe());
```

### Custom Handler
```typescript
class CustomHandler extends BaseHandler {
  async execute(context: CommandContext): Promise<void> {
    const { userId, args } = context;
    
    try {
      // منطق handler
      await this.processCustomCommand(args);
      
      await this.sendMessage(userId, '✅ عملیات انجام شد');
    } catch (error) {
      await this.handleError(error, userId);
    }
  }
}
```

### Middleware Integration
```typescript
// اضافه کردن middleware جدید
this.bot.use((msg, metadata) => {
  // لاگ‌گیری
  console.log(`Message from ${msg.from?.id}: ${msg.text}`);
  
  // اضافه کردن metadata
  metadata.timestamp = Date.now();
  
  return true; // ادامه پردازش
});
```

## Message Templates

### Welcome Message
```typescript
const welcomeMessage = `
🚀 *به ربات Solana Sniper خوش آمدید!*

این ربات به شما کمک می‌کند:
• 🎯 خرید سریع توکن‌های جدید
• 💼 مدیریت پورتفولیو
• 📊 نظارت بر معاملات
• 🔔 دریافت هشدارها

برای شروع /menu را بزنید.
`;
```

### Error Message
```typescript
const errorMessage = `
❌ *خطا در انجام عملیات*

علت ممکن:
• اتصال به شبکه قطع است
• اطلاعات ورودی نامعتبر است
• عدم دسترسی کافی

برای کمک /help را بزنید.
`;
```

## Performance Optimizations

### Message Caching
```typescript
interface MessageCache {
  userId: number;
  messageId: number;
  content: string;
  timestamp: number;
  ttl: number;
}
```

### Connection Pooling
```typescript
// استفاده از connection pool برای database
const connectionPool = new Pool({
  max: 10,
  idleTimeoutMillis: 30000
});
```

### Async Processing
```typescript
// پردازش غیرهمزمان پیام‌های سنگین
async processHeavyTask(context: CommandContext): Promise<void> {
  // ارسال پیام انتظار
  await this.sendMessage(context.userId, '⏳ در حال پردازش...');
  
  // پردازش در background
  setImmediate(async () => {
    try {
      const result = await this.performHeavyOperation();
      await this.sendMessage(context.userId, `✅ نتیجه: ${result}`);
    } catch (error) {
      await this.sendMessage(context.userId, '❌ خطا در پردازش');
    }
  });
}
```

## Monitoring و Logging

### Activity Logging
```typescript
interface ActivityLog {
  userId: number;
  command: string;
  timestamp: Date;
  success: boolean;
  responseTime: number;
  errorMessage?: string;
}
```

### Performance Metrics
```typescript
interface BotMetrics {
  totalUsers: number;
  activeUsers: number;
  messagesProcessed: number;
  errorRate: number;
  averageResponseTime: number;
}
```

## مدیریت خطا

### Error Types
```typescript
enum ErrorType {
  VALIDATION_ERROR = 'validation_error',
  NETWORK_ERROR = 'network_error', 
  PERMISSION_ERROR = 'permission_error',
  RATE_LIMIT_ERROR = 'rate_limit_error',
  INTERNAL_ERROR = 'internal_error'
}
```

### Error Recovery
```typescript
async handleError(error: Error, userId: number): Promise<void> {
  // لاگ‌گیری خطا
  errorHandler.logError(error, { userId });
  
  // ارسال پیام مناسب به کاربر
  let message = '❌ خطای غیرمنتظره رخ داد';
  
  if (error instanceof ValidationError) {
    message = '⚠️ اطلاعات ورودی نامعتبر است';
  } else if (error instanceof NetworkError) {
    message = '🌐 مشکل در اتصال به شبکه';
  }
  
  await this.sendMessage(userId, message);
}
```

## وابستگی‌ها
- `node-telegram-bot-api`: Telegram Bot API
- `./utils/config`: مدیریت تنظیمات
- `./utils/error-handler`: مدیریت خطا
- `./middleware/security`: لایه امنیتی
- Handler classes: مدیریت دستورات مختلف
