# مستندات کلاس PortfolioHandler

## نمای کلی
کلاس `PortfolioHandler` مسئول مدیریت و نمایش اطلاعات پورتفولیو کاربران در Telegram Bot است. این کلاس امکان مشاهده دارایی‌ها، آمار عملکرد، تاریخچه معاملات و تحلیل سود و زیان را فراهم می‌کند.

## مسیر فایل
```
telegram-bot/src/handlers/portfolio.ts
```

## ویژگی‌های کلیدی
- 💼 نمایش کامل دارایی‌های توکن
- 📊 آمار عملکرد و statistics
- 📈 تحلیل سود و زیان (PnL)
- 🔄 به‌روزرسانی real-time قیمت‌ها
- 📋 تاریخچه کامل معاملات
- 📤 صادرات اطلاعات پورتفولیو
- 🎯 نمایش بهترین و بدترین معاملات
- 💹 محاسبه ROI و performance metrics

## Interface‌های مهم

### TokenHolding
```typescript
interface TokenHolding {
  address: string;         // آدرس توکن
  symbol: string;          // نماد توکن (مثل PUMP)
  name: string;            // نام کامل توکن
  balance: number;         // موجودی توکن
  decimals: number;        // تعداد اعشار
  value: number;           // ارزش به SOL
  valueUSD: number;        // ارزش به دلار
  priceSOL: number;        // قیمت فعلی (SOL)
  priceUSD: number;        // قیمت فعلی (USD)
  change24h: number;       // تغییر 24 ساعته (درصد)
  marketCap: number;       // ارزش بازار
  liquidity: number;       // نقدینگی
  logo?: string;           // لوگوی توکن (اختیاری)
  buyPrice?: number;       // قیمت خرید میانگین
  pnl?: number;            // سود/زیان خالص
  pnlPercentage?: number;  // درصد سود/زیان
}
```

### PortfolioStats
```typescript
interface PortfolioStats {
  totalValue: number;          // کل ارزش (SOL)
  totalValueUSD: number;       // کل ارزش (USD)
  totalPnL: number;            // کل سود/زیان
  totalPnLPercentage: number;  // درصد کل سود/زیان
  totalTokens: number;         // تعداد توکن‌های مختلف
  dailyChange: number;         // تغییر روزانه
  weeklyChange: number;        // تغییر هفتگی
  monthlyChange: number;       // تغییر ماهانه
  totalTrades: number;         // کل تعداد معاملات
  successRate: number;         // نرخ موفقیت (درصد)
  bestTrade: number;           // بهترین معامله
  worstTrade: number;          // بدترین معامله
}
```

## متدهای اصلی

### execute()
```typescript
async execute(context: CommandContext): Promise<void>
```
**توضیح:** متد اصلی اجرای دستورات portfolio
**دستورات:**
- `tokens`: نمایش دارایی‌های توکن
- `stats`: آمار عملکرد
- `history`: تاریخچه معاملات
- `pnl`: تحلیل سود و زیان
- `export`: صادرات اطلاعات
- `refresh`: به‌روزرسانی داده‌ها

### showPortfolioOverview()
```typescript
private async showPortfolioOverview(userId: number): Promise<void>
```
**توضیح:** نمایش خلاصه کامل پورتفولیو
**محتوا:**
```
💼 *پورتفولیو شما*

💰 کل ارزش: {totalValue} SOL (${totalValueUSD})
📈 سود/زیان: {pnl} SOL ({pnlPercentage}%)
🪙 تعداد توکن‌ها: {totalTokens}
📊 تغییر 24 ساعته: {dailyChange}%

🏆 بهترین معامله: +{bestTrade} SOL
📉 بدترین معامله: {worstTrade} SOL
✅ نرخ موفقیت: {successRate}%

آخرین به‌روزرسانی: {lastUpdate}
```

### showTokenHoldings()
```typescript
private async showTokenHoldings(userId: number): Promise<void>
```
**توضیح:** نمایش جزئیات تمام دارایی‌های توکن
**قالب نمایش:**
```
🪙 *دارایی‌های توکن*

1️⃣ *{symbol}* ({name})
   💰 موجودی: {balance:,} توکن
   💵 ارزش: {value} SOL (${valueUSD})
   📈 قیمت: {price} SOL
   🔄 تغییر 24h: {change24h}%
   💹 سود/زیان: {pnl} SOL ({pnlPercentage}%)
   
2️⃣ *{symbol2}* ...
```

### showPortfolioStats()
```typescript
private async showPortfolioStats(userId: number): Promise<void>
```
**توضیح:** نمایش آمار تفصیلی عملکرد
**محتوا:**
- آمار کلی ارزش و تغییرات
- تحلیل performance دوره‌ای
- مقایسه با بازار
- آمار معاملات
- نرخ موفقیت

### showTradeHistory()
```typescript
private async showTradeHistory(userId: number): Promise<void>
```
**توضیح:** نمایش تاریخچه کامل معاملات
**اطلاعات هر معامله:**
- نوع (خرید/فروش)
- توکن و مقدار
- قیمت و زمان
- سود/زیان
- لینک explorer

### showPnLAnalysis()
```typescript
private async showPnLAnalysis(userId: number): Promise<void>
```
**توضیح:** تحلیل عمیق سود و زیان
**محتوا:**
- PnL realized vs unrealized
- breakdown به توکن
- تحلیل timeline
- best/worst performers
- correlation analysis

## Data Fetching و Real-time Updates

### fetchTokenHoldings()
```typescript
private async fetchTokenHoldings(userId: number): Promise<TokenHolding[]>
```
**فرآیند:**
1. دریافت لیست token accounts از blockchain
2. fetch کردن اطلاعات metadata هر توکن
3. محاسبه قیمت‌های فعلی
4. محاسبه PnL بر اساس trade history
5. اعمال فیلترهای مقدار (حذف dust amounts)

### updatePrices()
```typescript
private async updatePrices(holdings: TokenHolding[]): Promise<TokenHolding[]>
```
**منابع قیمت:**
- Jupiter aggregator
- Raydium pools
- Pump.fun curves
- DEX screener APIs

### calculatePnL()
```typescript
private calculatePnL(
  holding: TokenHolding, 
  tradeHistory: Trade[]
): PnLResult
```
**محاسبه:**
- میانگین قیمت خرید (FIFO/LIFO)
- unrealized PnL
- realized PnL از فروش‌ها
- کل return percentage

## Export و Reporting

### exportPortfolio()
```typescript
private async exportPortfolio(userId: number): Promise<void>
```
**فرمت‌های export:**
- CSV spreadsheet
- PDF report
- JSON data
- تصویر summary chart

**محتوای export:**
- کل holdings با جزئیات
- trade history
- performance metrics
- charts و graphs

### generatePortfolioReport()
```typescript
private async generatePortfolioReport(
  userId: number, 
  format: 'pdf' | 'csv' | 'json'
): Promise<Buffer>
```

## Caching و Performance

### Portfolio Caching
```typescript
interface PortfolioCache {
  userId: number;
  holdings: TokenHolding[];
  stats: PortfolioStats;
  lastUpdate: number;
  ttl: number;
}

private portfolioCache = new Map<number, PortfolioCache>();
```

### Price Caching
```typescript
interface PriceCache {
  tokenAddress: string;
  priceSOL: number;
  priceUSD: number;
  change24h: number;
  timestamp: number;
  ttl: number;
}
```

### Batch Price Updates
```typescript
private async batchUpdatePrices(
  tokenAddresses: string[]
): Promise<Map<string, PriceData>>
```

## Real-time Features

### Live Price Updates
```typescript
private async startPriceUpdates(userId: number): Promise<void> {
  const interval = setInterval(async () => {
    await this.refreshPortfolioSilently(userId);
    await this.notifySignificantChanges(userId);
  }, 30000); // هر 30 ثانیه
  
  this.priceUpdateIntervals.set(userId, interval);
}
```

### Change Notifications
```typescript
private async notifySignificantChanges(userId: number): Promise<void> {
  const changes = await this.detectSignificantChanges(userId);
  
  for (const change of changes) {
    if (Math.abs(change.percentage) > 10) {
      await this.sendMessage(userId, 
        `🚨 ${change.symbol}: ${change.percentage > 0 ? '📈' : '📉'} ${change.percentage}%`
      );
    }
  }
}
```

## Error Handling

### Data Fetch Errors
```typescript
private async handleDataFetchError(
  error: Error, 
  userId: number, 
  operation: string
): Promise<void> {
  if (error.message.includes('RPC')) {
    await this.sendMessage(userId, 
      '🌐 خطا در اتصال به شبکه. لطفاً مجدداً تلاش کنید.'
    );
  } else if (error.message.includes('Token not found')) {
    await this.sendMessage(userId, 
      '🔍 برخی توکن‌ها یافت نشدند. ممکن است delisted شده باشند.'
    );
  } else {
    await this.sendMessage(userId, 
      '❌ خطا در دریافت اطلاعات پورتفولیو'
    );
  }
}
```

## Message Templates

### Portfolio Overview Template
```typescript
const portfolioOverviewTemplate = `
💼 *پورتفولیو {username}*
━━━━━━━━━━━━━━━━━━

💰 *کل ارزش*
{totalValue} SOL (${totalValueUSD})

📈 *سود/زیان کل*
{pnl > 0 ? '🟢' : '🔴'} {pnl} SOL ({pnlPercentage}%)

🪙 *دارایی‌ها*
{totalTokens} توکن مختلف

📊 *تغییرات*
24h: {dailyChange}%
7d: {weeklyChange}%
30d: {monthlyChange}%

🎯 *آمار معاملات*
کل: {totalTrades}
موفق: {successfulTrades} ({successRate}%)

🏆 *بهترین عملکرد*
{bestPerformer}: +{bestPnL}%

📉 *ضعیف‌ترین عملکرد*
{worstPerformer}: {worstPnL}%

⏰ آخرین به‌روزرسانی: {lastUpdate}
`;
```

### Token Holdings Template
```typescript
const tokenHoldingsTemplate = `
🪙 *دارایی‌های توکن* ({totalTokens})
━━━━━━━━━━━━━━━━━━

{holdings.map(h => `
${h.logo || '🪙'} *${h.symbol}*
💰 {h.balance:,} توکن
💵 {h.value} SOL (${h.valueUSD})
📈 {h.priceSOL} SOL
🔄 24h: {h.change24h > 0 ? '🟢' : '🔴'} {h.change24h}%
💹 PnL: {h.pnl > 0 ? '🟢' : '🔴'} {h.pnlPercentage}%
`).join('')}

━━━━━━━━━━━━━━━━━━
💼 کل ارزش: {totalValue} SOL
`;
```

## Analytics و Insights

### Performance Analytics
```typescript
interface PerformanceAnalytics {
  roi: number;                    // Return on Investment
  sharpeRatio: number;           // Sharpe Ratio
  maxDrawdown: number;           // حداکثر افت
  volatility: number;            // نوسانات
  winRate: number;               // نرخ برد
  avgWin: number;                // میانگین سود
  avgLoss: number;               // میانگین زیان
  profitFactor: number;          // ضریب سود
}
```

### Portfolio Composition
```typescript
interface PortfolioComposition {
  largestHolding: number;        // درصد بزرگ‌ترین دارایی
  concentration: number;         // میزان تمرکز
  diversification: number;       // میزان تنوع
  riskScore: number;            // امتیاز ریسک
}
```

### Trend Analysis
```typescript
private async analyzeTrends(
  holdings: TokenHolding[]
): Promise<TrendAnalysis> {
  return {
    uptrending: holdings.filter(h => h.change24h > 5),
    downtrending: holdings.filter(h => h.change24h < -5),
    sideways: holdings.filter(h => Math.abs(h.change24h) <= 5),
    momentum: this.calculateMomentum(holdings),
    signals: this.generateSignals(holdings)
  };
}
```

## Integration Points

### با Trading Handler
```typescript
// به‌روزرسانی portfolio بعد از معامله
async updateAfterTrade(
  userId: number, 
  trade: TradeResult
): Promise<void> {
  await this.invalidateCache(userId);
  await this.recordTrade(userId, trade);
  await this.recalculateStats(userId);
}
```

### با Alert System
```typescript
// ارسال alert برای تغییرات مهم
async checkAlertConditions(userId: number): Promise<void> {
  const changes = await this.getSignificantChanges(userId);
  
  for (const change of changes) {
    if (this.shouldTriggerAlert(change)) {
      await this.alertsHandler.triggerPortfolioAlert(userId, change);
    }
  }
}
```

## Best Practices

### Data Management
- cache کردن داده‌های قیمت
- batch processing برای multiple tokens
- incremental updates
- error recovery mechanisms

### User Experience
- progressive loading برای portfolio بزرگ
- summarized views برای mobile
- interactive charts
- export capabilities

### Performance
- rate limiting API calls
- connection pooling
- async processing
- memory management

## وابستگی‌ها
- `./base`: BaseHandler abstract class
- `../utils/error-handler`: مدیریت خطا
- `../utils/config`: تنظیمات
- External APIs: Jupiter, DEX Screener, Price feeds
- Database: Trade history storage
- Chart libraries: Portfolio visualization
