# مستندات کلاس PriorityFeeManager

## نمای کلی
کلاس `PriorityFeeManager` مسئول مدیریت و محاسبه کارمزدهای اولویت (priority fees) برای تراکنش‌های Solana است. این کلاس از دو روش dynamic و fixed برای محاسبه کارمزد پشتیبانی می‌کند.

## مسیر فایل
```
src/core/priority-fee/manager.ts
```

## ویژگی‌های کلیدی
- ⚡ محاسبه dynamic priority fee از شبکه
- 🔒 تنظیم fixed priority fee ثابت
- 📊 کنترل hard cap برای حداکثر کارمزد
- 🔄 fallback mechanism بین روش‌های مختلف
- 📈 اعمال extra fee percentage
- ⚠️ validation و اعتبارسنجی کارمزدها

## فیلدهای کلاس

### تنظیمات اصلی
```typescript
private connection: Connection;      // اتصال به شبکه Solana
private enableDynamicFee: boolean;   // فعال‌سازی محاسبه dynamic
private enableFixedFee: boolean;     // فعال‌سازی کارمزد ثابت
private fixedFee: number;            // مقدار کارمزد ثابت (microlamports)
private extraFee: number;            // درصد افزایش بر کارمزد پایه
private hardCap: number;             // حداکثر کارمزد مجاز (microlamports)
```

### Plugin Objects
```typescript
private dynamicFeePlugin: DynamicPriorityFee;  // محاسبه‌گر dynamic fee
private fixedFeePlugin: FixedPriorityFee;       // محاسبه‌گر fixed fee
```

## متدهای اصلی

### constructor()
```typescript
constructor(
  connection: Connection,
  enableDynamicFee: boolean,
  enableFixedFee: boolean,
  fixedFee: number,
  extraFee: number,
  hardCap: number
)
```
**توضیح:** سازنده کلاس که تمام تنظیمات را مقداردهی می‌کند
**پارامترها:**
- `connection`: اتصال RPC برای محاسبه dynamic fee
- `enableDynamicFee`: فعال/غیرفعال dynamic fee calculation
- `enableFixedFee`: فعال/غیرفعال fixed fee
- `fixedFee`: مقدار کارمزد ثابت (microlamports)
- `extraFee`: درصد افزایش (0.1 = 10%)
- `hardCap`: حداکثر کارمزد مجاز (microlamports)

**مقداردهی:**
- ایجاد DynamicPriorityFee plugin
- ایجاد FixedPriorityFee plugin
- ذخیره تنظیمات configuration

### calculatePriorityFee()
```typescript
async calculatePriorityFee(accounts?: PublicKey[]): Promise<number | null>
```
**توضیح:** محاسبه کارمزد اولویت بر اساس تنظیمات
**پارامترها:**
- `accounts`: لیست account های مربوط به تراکنش (اختیاری)

**فرآیند محاسبه:**
1. دریافت base fee از getBaseFee()
2. اعمال extra fee percentage
3. اعمال hard cap limitation
4. برگرداندن نتیجه نهایی

**فرمول:**
```typescript
const finalFee = Math.floor(baseFee * (1 + extraFee));
return Math.min(finalFee, hardCap);
```

**خروجی:**
- `number`: کارمزد محاسبه شده (microlamports)
- `null`: در صورت عدم نیاز به priority fee

**خروجی کنسول:**
```
💰 Final priority fee: {finalFee} microlamports (base: {baseFee}, extra: {extraPercent}%)
🚨 Calculated priority fee {fee} exceeds hard cap {cap}. Applying hard cap.
```

### getBaseFee()
```typescript
private async getBaseFee(accounts?: PublicKey[]): Promise<number | null>
```
**توضیح:** تعیین کارمزد پایه بر اساس اولویت روش‌ها
**منطق اولویت:**
1. **Dynamic Fee** (اولویت اول): اگر فعال باشد
2. **Fixed Fee** (fallback): اگر dynamic موفق نباشد
3. **No Fee** (پیش‌فرض): اگر هردو غیرفعال باشند

**خروجی کنسول:**
```
📊 Using dynamic priority fee: {fee} microlamports
🔒 Using fixed priority fee: {fee} microlamports
🚫 No priority fee configured
```

## کلاس‌های مربوط

### DynamicPriorityFee
```typescript
class DynamicPriorityFee extends PriorityFeePlugin {
  constructor(connection: Connection)
  async getPriorityFee(accounts?: PublicKey[]): Promise<number | null>
}
```
**ویژگی‌ها:**
- استفاده از `getRecentPrioritizationFees()` API
- محاسبه percentile از کارمزدهای اخیر
- در نظر گیری account-specific fees

### FixedPriorityFee
```typescript
class FixedPriorityFee extends PriorityFeePlugin {
  constructor(fixedFee: number)
  async getPriorityFee(): Promise<number | null>
}
```
**ویژگی‌ها:**
- برگرداندن مقدار ثابت تنظیم شده
- بدون وابستگی به شبکه
- سریع و قابل پیش‌بینی

## نمونه استفاده

### راه‌اندازی پایه
```typescript
import { Connection } from '@solana/web3.js';
import { PriorityFeeManager } from './core/priority-fee/manager';

const connection = new Connection('https://api.mainnet-beta.solana.com');

const feeManager = new PriorityFeeManager(
  connection,
  true,           // enable dynamic fee
  true,           // enable fixed fee fallback
  400000,         // fixed fee: 400,000 microlamports
  0.1,            // extra fee: 10%
  1000000         // hard cap: 1,000,000 microlamports
);
```

### محاسبه کارمزد عمومی
```typescript
// بدون account های خاص
const generalFee = await feeManager.calculatePriorityFee();
console.log(`General priority fee: ${generalFee} microlamports`);
```

### محاسبه کارمزد با account های خاص
```typescript
import { PublicKey } from '@solana/web3.js';

const accounts = [
  new PublicKey('pump_program_account'),
  new PublicKey('token_account'),
  new PublicKey('bonding_curve_account')
];

const specificFee = await feeManager.calculatePriorityFee(accounts);
console.log(`Account-specific fee: ${specificFee} microlamports`);
```

### استفاده در تراکنش
```typescript
import { ComputeBudgetProgram, Transaction } from '@solana/web3.js';

const transaction = new Transaction();

// محاسبه priority fee
const priorityFee = await feeManager.calculatePriorityFee();

if (priorityFee !== null) {
  // اضافه کردن priority fee instruction
  transaction.add(
    ComputeBudgetProgram.setComputeUnitPrice({ 
      microLamports: priorityFee 
    })
  );
  
  console.log(`Priority fee added: ${priorityFee} microlamports`);
}

// ادامه ساخت تراکنش...
```

## تنظیمات بهینه

### برای Sniper Bots
```typescript
const sniperFeeManager = new PriorityFeeManager(
  connection,
  true,           // dynamic fee enabled
  true,           // fixed fee fallback
  500000,         // 0.5 SOL in microlamports
  0.2,            // 20% extra for competitive edge
  2000000         // max 2 SOL
);
```

### برای معاملات عادی
```typescript
const normalFeeManager = new PriorityFeeManager(
  connection,
  true,           // dynamic fee enabled
  false,          // no fixed fallback needed
  0,              // no fixed fee
  0.05,           // 5% extra
  500000          // max 0.5 SOL
);
```

### برای محیط test
```typescript
const testFeeManager = new PriorityFeeManager(
  connection,
  false,          // no dynamic fee
  true,           // fixed fee only
  10000,          // minimal fee
  0,              // no extra
  50000           // low cap
);
```

## مدیریت خطا

### شبکه در دسترس نباشد
```typescript
try {
  const fee = await feeManager.calculatePriorityFee();
  if (fee === null) {
    console.log('No priority fee needed');
    // ادامه بدون priority fee
  }
} catch (error) {
  console.error('Priority fee calculation failed:', error);
  // fallback to no priority fee
}
```

### Hard Cap Violation
```
🚨 Calculated priority fee 1500000 exceeds hard cap 1000000. Applying hard cap.
```
**مدیریت:** کارمزد به hard cap محدود می‌شود

### Network API Failure
در صورت شکست dynamic fee، به fixed fee fallback می‌شود.

## Performance Considerations

### Caching Strategy
- نتایج dynamic fee می‌تواند cache شود
- TTL مناسب برای fee data: 30-60 ثانیه
- Account-specific fees جداگانه cache شوند

### Network Calls
- Dynamic fee نیاز به RPC call دارد
- Fixed fee بدون network call
- Connection pooling توصیه می‌شود

### Memory Usage
- حداقل memory footprint
- Plugin pattern برای extensibility
- کم‌ترین state management

## Best Practices

### Configuration
```typescript
// تنظیمات production
const productionConfig = {
  enableDynamic: true,
  enableFixed: true,
  fixedFee: 400000,      // 0.4 SOL base
  extraFee: 0.15,        // 15% competitive edge
  hardCap: 1500000       // 1.5 SOL max
};
```

### Error Handling
```typescript
const fee = await feeManager.calculatePriorityFee()
  .catch(error => {
    console.warn('Fee calculation failed, using defaults');
    return 400000; // fallback fee
  });
```

### Monitoring
```typescript
// لاگ‌گیری کارمزدهای پرداختی
if (priorityFee) {
  console.log(`💸 Priority fee: ${priorityFee / 1_000_000} SOL`);
  // ثبت در metrics system
}
```

## Integration Patterns

### با AutoBuyer
```typescript
class AutoBuyer {
  constructor(
    // ... other params
    private priorityFeeManager: PriorityFeeManager
  ) {}
  
  async buyToken() {
    const accounts = [mint, bondingCurve, associatedAccount];
    const priorityFee = await this.priorityFeeManager
      .calculatePriorityFee(accounts);
    
    if (priorityFee) {
      instructions.push(
        ComputeBudgetProgram.setComputeUnitPrice({ 
          microLamports: priorityFee 
        })
      );
    }
  }
}
```

### با Bot Manager
```typescript
class BotManager {
  private feeManager: PriorityFeeManager;
  
  async initializeFeeManager() {
    this.feeManager = new PriorityFeeManager(
      this.connection,
      config.fees.enableDynamic,
      config.fees.enableFixed,
      config.fees.fixedAmount,
      config.fees.extraPercentage,
      config.fees.hardCap
    );
  }
}
```

## آمار و Metrics

### Tracking Fee Usage
```typescript
interface FeeMetrics {
  totalFeesSpent: number;
  averageFee: number;
  dynamicFeeUsage: number;
  fixedFeeUsage: number;
  capHitCount: number;
}
```

### Cost Analysis
```typescript
// تحلیل هزینه priority fees
const costAnalysis = {
  dailyFees: totalFeesSpent,
  feeToTradeRatio: totalFeesSpent / totalTradeVolume,
  avgFeePerTx: totalFeesSpent / transactionCount
};
```

## وابستگی‌ها
- `@solana/web3.js`: Connection و PublicKey operations
- `./dynamic-fee`: محاسبه dynamic priority fee
- `./fixed-fee`: محاسبه fixed priority fee
- Base abstract class: `PriorityFeePlugin`
