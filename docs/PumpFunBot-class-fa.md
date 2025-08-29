# مستندات کلاس PumpFunBot

## نمای کلی
کلاس `PumpFunBot` هسته اصلی sniper bot است که مسئول تشخیص توکن‌های جدید در پلتفرم pump.fun، فیلتر کردن آنها و انجام خرید خودکار می‌باشد. این کلاس از WebSocket برای دریافت real-time و subscription به program logs استفاده می‌کند.

## مسیر فایل
```
src/pump-bot.ts
```

## ویژگی‌های کلیدی
- 🎯 تشخیص real-time توکن‌های جدید از PumpPortal WebSocket
- 📡 Subscription به program logs پلتفرم pump.fun
- 🤖 سیستم خرید خودکار هوشمند
- 🔄 Auto-reconnection با exponential backoff
- 👥 Worker Pool برای مدیریت concurrent operations
- 🎛️ فیلترهای پیشرفته برای انتخاب توکن
- 📊 آمار عملکرد و performance tracking
- 💾 HTTP caching با TTL
- 🔒 مدیریت memory و cleanup خودکار

## ثابت‌های مهم

### Program IDs
```typescript
const PUMP_FUN_PROGRAM = new PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');
```

### Borsh Schema
```typescript
const createEventSchema = borsh.struct([
    borsh.str('name'),
    borsh.str('symbol'), 
    borsh.str('uri'),
    borsh.publicKey('mint'),
    borsh.publicKey('bondingCurve'),
    borsh.publicKey('user'),
]);
```

## Interface‌های مهم

### BotStats
```typescript
interface BotStats {
  tokensDetected: number;       // تعداد توکن‌های تشخیص داده شده
  buyAttempts: number;          // تعداد تلاش‌های خرید
  successfulBuys: number;       // تعداد خرید موفق
  totalSpent: number;           // کل مبلغ خرج شده
  totalTokens: number;          // کل توکن‌های خریداری شده
  averageExecutionTime: number; // میانگین زمان اجرا
  uptime: number;               // مدت زمان فعالیت
  startTime: number;            // زمان شروع
}
```

### PumpPortalMessage
```typescript
interface PumpPortalMessage {
  txType: 'create' | 'buy' | 'sell';
  signature: string;            // شناسه تراکنش
  mint: string;                 // آدرس توکن
  bondingCurveKey: string;      // آدرس bonding curve
  name: string;                 // نام توکن
  symbol: string;               // نماد توکن
  marketCapSol: string;         // ارزش بازار (SOL)
  createdTimestamp: number;     // زمان ایجاد
  metadata?: string;            // متادیتای اضافی
}
```

## فیلدهای کلاس

### اتصالات و منابع
```typescript
private connection: Connection;
private wallet: Keypair;
private autoBuyer: AutoBuyer;
private priorityFeeManager?: PriorityFeeManager;
private tradeLogger: TradeLogger;
```

### مدیریت WebSocket
```typescript
private ws?: WebSocket;
private reconnectAttempts = 0;
private maxReconnectAttempts = 10;
private reconnectDelay = 1000;
private isReconnecting = false;
```

### Program Logs Subscription
```typescript
private logsSubscriptionId: number | null = null;
```

### Worker Pool Management
```typescript
private jobQueue: TokenInfo[] = [];
private activeWorkers = 0;
private maxConcurrentWorkers = parseInt(process.env.MAX_CONCURRENT_WORKERS || '5');
```

### HTTP Cache با TTL
```typescript
private httpCache = new Map<string, { data: any; timestamp: number; ttl: number }>();
private readonly defaultTTL = 30000; // 30 seconds
```

### Bot State
```typescript
private isActive = false;
private stats: BotStats;
private seenTokens = new Set<string>();
private cleanupInterval?: NodeJS.Timeout;
```

## متدهای اصلی

### constructor()
```typescript
constructor(
  connection: Connection,
  wallet: Keypair,
  config?: Partial<AutoBuyConfig>,
  priorityFeeManager?: PriorityFeeManager
)
```
**توضیح:** سازنده کلاس که تمام components را مقداردهی می‌کند
**پارامترها:**
- `connection`: اتصال به شبکه Solana
- `wallet`: کیف پول برای معاملات
- `config`: تنظیمات خرید (اختیاری)
- `priorityFeeManager`: مدیریت کارمزد اولویت (اختیاری)

**مقداردهی‌ها:**
- ایجاد AutoBuyer instance
- تنظیم Worker Pool configuration
- مقداردهی آمار و فیلترها
- لاگ‌گیری اطلاعات wallet

### start()
```typescript
async start(): Promise<void>
```
**توضیح:** شروع فعالیت bot و راه‌اندازی تمام سرویس‌ها
**فرآیند:**
1. بررسی وضعیت فعال بودن
2. راه‌اندازی WebSocket connection
3. شروع program logs subscription
4. راه‌اندازی cleanup interval
5. شروع statistics logging

**خروجی کنسول:**
```
🚀 Starting PumpFun Sniper Bot...
✅ Bot started successfully! Waiting for new tokens...
```

### stop()
```typescript
async stop(): Promise<void>
```
**توضیح:** متوقف کردن bot و cleanup منابع
**فرآیند:**
1. تنظیم isActive = false
2. توقف program logs subscription
3. بستن WebSocket connection
4. پاک کردن intervals
5. ثبت session summary
6. نمایش گزارش نهایی

### extractFromLogs()
```typescript
private async extractFromLogs(logs: string[], signature: string): Promise<TokenInfo | null>
```
**توضیح:** استخراج اطلاعات توکن از program logs
**پارامترها:**
- `logs`: آرایه‌ای از log entries
- `signature`: شناسه تراکنش

**فرآیند:**
1. جستجو برای "Instruction: Create"
2. دریافت جزئیات تراکنش
3. استخراج آدرس‌های واقعی از accountKeys
4. پارس نام و symbol از program data
5. ایجاد TokenInfo object

**مدیریت خطا:**
- fallback به روش جایگزین در صورت شکست
- اعتبارسنجی آدرس‌ها
- skip کردن placeholder addresses

### cachedRequest()
```typescript
private async cachedRequest<T>(
  key: string, 
  fetcher: () => Promise<T>, 
  ttl: number = this.defaultTTL
): Promise<T>
```
**توضیح:** درخواست HTTP با cache و TTL
**پارامترها:**
- `key`: کلید cache
- `fetcher`: تابع دریافت داده
- `ttl`: مدت زمان اعتبار cache

**منطق:**
1. بررسی وجود در cache
2. بررسی اعتبار TTL
3. درخواست جدید در صورت عدم وجود
4. ذخیره در cache

### Worker Pool Management

#### processJobQueue()
```typescript
private async processJobQueue(): Promise<void>
```
**توضیح:** پردازش صف کارها با محدودیت همزمانی
**ویژگی‌ها:**
- محدودیت تعداد worker همزمان
- مدیریت queue با FIFO
- cleanup خودکار completed jobs

#### executeWorker()
```typescript
private async executeWorker(tokenInfo: TokenInfo): Promise<void>
```
**توضیح:** اجرای worker برای خرید توکن
**فرآیند:**
1. افزایش activeWorkers counter
2. اجرای خرید توکن
3. ثبت نتیجه
4. کاهش activeWorkers counter

### فیلترهای هوشمند

#### shouldBuyToken()
```typescript
private shouldBuyToken(tokenInfo: TokenInfo, marketCapSol?: number): boolean
```
**توضیح:** تصمیم‌گیری برای خرید توکن بر اساس فیلترها
**فیلترها:**
- حداقل نقدینگی (minLiquidity)
- حداکثر market cap (maxMarketCap)
- فیلتر نام و symbol
- سن توکن (maxAgeSeconds)
- blacklist سازندگان

### WebSocket Management

#### connectWebSocket()
```typescript
private async connectWebSocket(): Promise<void>
```
**توضیح:** اتصال به PumpPortal WebSocket
**ویژگی‌ها:**
- مدیریت retry با exponential backoff
- event handlers برای message، error، close
- reconnection خودکار

#### handleWebSocketMessage()
```typescript
private handleWebSocketMessage(data: WebSocket.Data): void
```
**توضیح:** پردازش پیام‌های WebSocket
**فرآیند:**
1. parse کردن JSON message
2. فیلتر کردن نوع 'create'
3. اعتبارسنجی اطلاعات
4. اضافه کردن به job queue

### Program Logs Subscription

#### startPumpLogsSubscription()
```typescript
private async startPumpLogsSubscription(): Promise<void>
```
**توضیح:** شروع subscription به program logs
**تنظیمات:**
- mentions: [PUMP_FUN_PROGRAM]
- commitment: 'processed'
- encoding: 'base64'

#### handleProgramLogs()
```typescript
private handleProgramLogs(logs: any, context: any): void
```
**توضیح:** پردازش program logs دریافتی
**فرآیند:**
1. استخراج اطلاعات از logs
2. بررسی unique بودن توکن
3. اضافه کردن به job queue

### آمار و Metrics

#### updateStats()
```typescript
private updateStats(result: AutoBuyResult): void
```
**توضیح:** به‌روزرسانی آمار عملکرد
**آمار:**
- تعداد خرید موفق/ناموفق
- کل مبلغ خرج شده
- میانگین زمان اجرا

#### logCurrentStats()
```typescript
private logCurrentStats(): void
```
**توضیح:** نمایش آمار فعلی در کنسول
**فرمت:**
```
📊 [STATS] T:{detected} | B:{attempts} | S:{successful} | Rate:{rate}% | Spent:{total} SOL
```

#### logFinalStats()
```typescript
private logFinalStats(): void
```
**توضیح:** نمایش آمار نهایی پایان session

### Memory Management

#### cleanupSeenTokens()
```typescript
private cleanupSeenTokens(): void
```
**توضیح:** پاک کردن توکن‌های قدیمی از حافظه
**منطق:** نگهداری آخرین 1000 توکن

#### cleanCache()
```typescript
private cleanCache(): void
```
**توضیح:** پاک کردن entries منقضی شده از cache

## نمونه استفاده

### راه‌اندازی اصلی
```typescript
import { Connection, Keypair } from '@solana/web3.js';
import { PumpFunBot } from './pump-bot';
import { PriorityFeeManager } from './core/priority-fee/manager';

const connection = new Connection('https://api.mainnet-beta.solana.com');
const wallet = Keypair.fromSecretKey(privateKey);
const priorityFeeManager = new PriorityFeeManager();

const config = {
  buyAmountSol: 0.001,
  maxSlippage: 0.03,
  maxRetries: 5,
  stabilizationDelay: 30000,
  usePriorityFee: true,
  minLiquidity: 1.0,
  maxMarketCap: 50.0
};

const bot = new PumpFunBot(
  connection,
  wallet,
  config,
  priorityFeeManager
);
```

### شروع و توقف
```typescript
// شروع bot
await bot.start();

// توقف پس از مدت زمان مشخص
setTimeout(async () => {
  await bot.stop();
}, 3600000); // 1 ساعت
```

### مدیریت signals
```typescript
process.on('SIGINT', async () => {
  console.log('\n🛑 Received SIGINT, stopping bot...');
  await bot.stop();
  process.exit(0);
});
```

## تنظیمات Environment Variables

```bash
# Worker Pool
MAX_CONCURRENT_WORKERS=5

# Connection
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com

# Wallet
SOLANA_PRIVATE_KEY=your_private_key

# Trade Settings
TRADE_AMOUNT=0.001
MAX_SLIPPAGE=0.03
```

## مدیریت خطا

### WebSocket Errors
- Auto-reconnection با exponential backoff
- محدودیت تعداد reconnect attempts
- مدیریت timeout های شبکه

### Transaction Errors
- Retry logic در AutoBuyer
- لاگ‌گیری دقیق خطاها
- Skip کردن توکن‌های مشکل‌دار

### Memory Management
- Cleanup intervals منظم
- محدودیت اندازه cache
- مدیریت job queue size

## Performance Optimization

### Worker Pool
- محدودیت concurrent operations
- بهینه‌سازی resource usage
- queue management

### Caching
- HTTP response caching
- TTL-based expiration
- Memory efficient storage

### Network
- Connection pooling
- Retry strategies
- Timeout management

## امنیت

### Input Validation
- اعتبارسنجی آدرس‌ها
- بررسی placeholder addresses
- validation پارامترهای ورودی

### Error Handling
- مدیریت exception ها
- graceful degradation
- resource cleanup

### Rate Limiting
- محدودیت درخواست‌ها
- worker pool constraints
- network throttling

## نکات عملکرد

1. **WebSocket Stability:** نظارت بر connection health
2. **Memory Usage:** cleanup منظم data structures
3. **Worker Pool:** تنظیم مناسب concurrent workers
4. **Cache Strategy:** استفاده بهینه از TTL
5. **Network Resilience:** مدیریت connection issues

## وابستگی‌ها
- `@solana/web3.js`: عملیات blockchain
- `ws`: WebSocket communication
- `@coral-xyz/borsh`: serialization
- `dotenv`: environment variables
- کلاس‌های داخلی: `AutoBuyer`, `TradeLogger`, `PriorityFeeManager`
