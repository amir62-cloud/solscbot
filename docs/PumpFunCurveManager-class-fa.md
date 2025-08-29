# مستندات کلاس PumpFunCurveManager

## نمای کلی
کلاس `PumpFunCurveManager` مسئول مدیریت و تعامل با bonding curve های پلتفرم pump.fun است. این کلاس عملیات محاسبه قیمت، تحلیل curve state و پیش‌بینی نتایج معاملات را انجام می‌دهد.

## مسیر فایل
```
src/platforms/pumpfun/curve-manager.ts
```

## ویژگی‌های کلیدی
- 📊 دریافت و decode کردن bonding curve state
- 💰 محاسبه دقیق قیمت توکن از curve
- 🔄 پیش‌بینی مقدار توکن دریافتی برای SOL ورودی
- 📈 محاسبه تأثیر معامله بر روی قیمت (price impact)
- ✅ اعتبارسنجی وضعیت curve
- 🎯 پشتیبانی از virtual و real reserves

## Interface‌های مهم

### BondingCurveState
```typescript
interface BondingCurveState {
  virtualTokenReserves: BN;    // ذخیره توکن مجازی
  virtualSolReserves: BN;      // ذخیره SOL مجازی
  realTokenReserves: BN;       // ذخیره توکن واقعی
  realSolReserves: BN;         // ذخیره SOL واقعی
  tokenTotalSupply: BN;        // کل عرضه توکن
  complete: boolean;           // تکمیل شدن curve
}
```

### DecodedBondingCurve
```typescript
interface DecodedBondingCurve {
  discriminator: Buffer;        // شناسه نوع account
  virtualTokenReserves: BN;     // ذخیره توکن مجازی
  virtualSolReserves: BN;       // ذخیره SOL مجازی
  realTokenReserves: BN;        // ذخیره توکن واقعی
  realSolReserves: BN;          // ذخیره SOL واقعی
  tokenTotalSupply: BN;         // کل عرضه توکن
  complete: boolean;            // وضعیت تکمیل
  creator: PublicKey;           // آدرس سازنده توکن
}
```

## متدهای اصلی

### constructor()
```typescript
constructor(connection: Connection)
```
**توضیح:** سازنده کلاس که اتصال به شبکه Solana را دریافت می‌کند
**پارامترها:**
- `connection`: اتصال RPC به شبکه Solana

### getBondingCurveState()
```typescript
async getBondingCurveState(bondingCurveAddress: PublicKey): Promise<DecodedBondingCurve | null>
```
**توضیح:** دریافت و decode کردن وضعیت bonding curve از blockchain
**پارامترها:**
- `bondingCurveAddress`: آدرس bonding curve account

**فرآیند:**
1. دریافت account info از blockchain
2. بررسی وجود data
3. decode کردن ساختار داده
4. استخراج تمام فیلدها شامل creator

**خروجی:**
- `DecodedBondingCurve`: در صورت موفقیت
- `null`: در صورت عدم وجود یا خطا

**مدیریت خطا:**
```
⚠️ Bonding curve account not found: {address}
❌ Failed to get bonding curve state: {error}
```

### decodeBondingCurveData()
```typescript
private decodeBondingCurveData(data: Buffer): DecodedBondingCurve
```
**توضیح:** decode کردن raw data bonding curve account
**ساختار داده (bytes):**
- 0-8: discriminator
- 8-16: virtualTokenReserves (u64, little-endian)
- 16-24: virtualSolReserves (u64, little-endian)
- 24-32: realTokenReserves (u64, little-endian)
- 32-40: realSolReserves (u64, little-endian)
- 40-48: tokenTotalSupply (u64, little-endian)
- 48: complete (bool, 1 byte)
- 49-81: creator (PublicKey, 32 bytes)

**نکته مهم:** آفست creator به درستی از بایت 49 تا 81 محاسبه شده است.

### calculatePrice()
```typescript
calculatePrice(state: DecodedBondingCurve): number
```
**توضیح:** محاسبه قیمت فعلی توکن بر اساس bonding curve
**فرمول:**
```
Price = virtualSolReserves / virtualTokenReserves
```

**تبدیل واحد:**
- نتیجه از lamports به SOL تبدیل می‌شود
- تقسیم بر 1e9 برای تبدیل lamports to SOL

**خروجی:** قیمت به SOL per token (decimal)

**Edge Case:** اگر virtualTokenReserves صفر باشد، 0 برمی‌گرداند

### calculateTokensOut()
```typescript
calculateTokensOut(state: DecodedBondingCurve, solAmountIn: BN): BN
```
**توضیح:** محاسبه تعداد توکن‌های دریافتی برای مقدار SOL ورودی
**پارامترها:**
- `state`: وضعیت فعلی bonding curve
- `solAmountIn`: مقدار SOL ورودی (lamports)

**فرمول bonding curve:**
```
tokenOut = virtualTokenReserves * solAmountIn / (virtualSolReserves + solAmountIn)
```

**فرآیند:**
1. محاسبه بر اساس constant product formula
2. اعمال محدودیت‌های curve
3. بررسی عدم تجاوز از موجودی

### calculateSolIn()
```typescript
calculateSolIn(state: DecodedBondingCurve, tokenAmountOut: BN): BN
```
**توضیح:** محاسبه معکوس - مقدار SOL مورد نیاز برای دریافت تعداد خاصی توکن
**فرمول:**
```
solIn = virtualSolReserves * tokenAmountOut / (virtualTokenReserves - tokenAmountOut)
```

### calculatePriceImpact()
```typescript
calculatePriceImpact(state: DecodedBondingCurve, solAmountIn: BN): number
```
**توضیح:** محاسبه تأثیر معامله بر روی قیمت (درصد)
**فرآیند:**
1. محاسبه قیمت قبل از معامله
2. شبیه‌سازی معامله و محاسبه قیمت جدید
3. محاسبه درصد تغییر

**فرمول:**
```
priceImpact = ((newPrice - currentPrice) / currentPrice) * 100
```

## Utility Methods

### isComplete()
```typescript
isComplete(state: DecodedBondingCurve): boolean
```
**توضیح:** بررسی تکمیل شدن bonding curve
**استفاده:** تعیین اینکه آیا curve هنوز فعال است یا به DEX منتقل شده

### getMarketCap()
```typescript
getMarketCap(state: DecodedBondingCurve): number
```
**توضیح:** محاسبه market cap فعلی
**فرمول:**
```
marketCap = currentPrice * tokenTotalSupply
```

### getLiquidity()
```typescript
getLiquidity(state: DecodedBondingCurve): number
```
**توضیح:** محاسبه نقدینگی موجود در curve
**محاسبه:** مجموع virtual reserves به SOL

### getUtilization()
```typescript
getUtilization(state: DecodedBondingCurve): number
```
**توضیح:** محاسبه درصد استفاده از curve
**فرمول:**
```
utilization = (totalSupply - virtualTokenReserves) / totalSupply * 100
```

## Advanced Features

### simulateSwap()
```typescript
simulateSwap(
  state: DecodedBondingCurve, 
  solAmountIn: BN
): SwapSimulation
```
**توضیح:** شبیه‌سازی کامل معامله
**خروجی:**
```typescript
interface SwapSimulation {
  tokensOut: BN;
  priceImpact: number;
  newPrice: number;
  newState: DecodedBondingCurve;
  slippage: number;
}
```

### findOptimalSwapSize()
```typescript
findOptimalSwapSize(
  state: DecodedBondingCurve, 
  maxPriceImpact: number
): BN
```
**توضیح:** یافتن حداکثر مقدار معامله برای price impact مشخص

### analyzeTrend()
```typescript
analyzeTrend(
  historicalStates: DecodedBondingCurve[]
): TrendAnalysis
```
**توضیح:** تجزیه و تحلیل روند تغییرات curve

## Error Handling

### ValidationErrors
```typescript
class CurveValidationError extends Error {
  constructor(message: string, public curve: DecodedBondingCurve) {
    super(message);
  }
}
```

### Common Errors
- **Account Not Found**: curve account وجود ندارد
- **Invalid Data**: ساختار داده نامعتبر
- **Curve Complete**: curve تکمیل شده و غیرفعال
- **Insufficient Liquidity**: نقدینگی ناکافی
- **Price Impact Too High**: تأثیر قیمت بیش از حد

## نمونه استفاده

### دریافت وضعیت curve
```typescript
const curveManager = new PumpFunCurveManager(connection);
const curveAddress = new PublicKey('curve_address_here');

const state = await curveManager.getBondingCurveState(curveAddress);
if (state) {
  console.log(`Current price: ${curveManager.calculatePrice(state)} SOL`);
  console.log(`Market cap: ${curveManager.getMarketCap(state)} SOL`);
  console.log(`Curve complete: ${state.complete}`);
}
```

### محاسبه معامله
```typescript
const solAmount = new BN(1000000000); // 1 SOL in lamports
const tokensOut = curveManager.calculateTokensOut(state, solAmount);
const priceImpact = curveManager.calculatePriceImpact(state, solAmount);

console.log(`Tokens received: ${tokensOut.toString()}`);
console.log(`Price impact: ${priceImpact}%`);
```

### شبیه‌سازی معامله
```typescript
const simulation = curveManager.simulateSwap(state, solAmount);
console.log(`Simulation results:`);
console.log(`- Tokens out: ${simulation.tokensOut.toString()}`);
console.log(`- Price impact: ${simulation.priceImpact}%`);
console.log(`- New price: ${simulation.newPrice} SOL`);
console.log(`- Slippage: ${simulation.slippage}%`);
```

### بررسی شرایط curve
```typescript
if (curveManager.isComplete(state)) {
  console.log('Curve is complete - migrated to DEX');
} else {
  const utilization = curveManager.getUtilization(state);
  console.log(`Curve utilization: ${utilization}%`);
  
  if (utilization > 90) {
    console.log('Warning: Curve near completion');
  }
}
```

## Integration با AutoBuyer

### قبل از خرید
```typescript
class AutoBuyer {
  async buyToken() {
    // دریافت وضعیت curve
    const state = await this.curveManager.getBondingCurveState(bondingCurve);
    
    if (!state) {
      throw new Error('Bonding curve not found');
    }
    
    if (state.complete) {
      throw new Error('Bonding curve already complete');
    }
    
    // محاسبه price impact
    const priceImpact = this.curveManager.calculatePriceImpact(state, solAmount);
    if (priceImpact > maxPriceImpact) {
      throw new Error(`Price impact too high: ${priceImpact}%`);
    }
    
    // ادامه فرآیند خرید...
  }
}
```

## Performance Optimizations

### Caching
```typescript
class PumpFunCurveManager {
  private stateCache = new Map<string, {
    state: DecodedBondingCurve;
    timestamp: number;
    ttl: number;
  }>();
  
  async getBondingCurveState(address: PublicKey) {
    const cached = this.stateCache.get(address.toString());
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.state;
    }
    
    // Fresh fetch...
  }
}
```

### Batch Operations
```typescript
async getBatchCurveStates(
  addresses: PublicKey[]
): Promise<Map<string, DecodedBondingCurve>> {
  const accounts = await this.connection.getMultipleAccountsInfo(addresses);
  const results = new Map();
  
  accounts.forEach((account, index) => {
    if (account?.data) {
      const state = this.decodeBondingCurveData(account.data);
      results.set(addresses[index].toString(), state);
    }
  });
  
  return results;
}
```

## Constants و Configuration

### Curve Parameters
```typescript
const CURVE_CONSTANTS = {
  VIRTUAL_SOL_RESERVES: 30_000_000_000,     // 30 SOL initial
  VIRTUAL_TOKEN_RESERVES: 1_073_000_000,    // ~1B tokens initial
  REAL_SOL_RESERVES: 0,                     // Starts at 0
  REAL_TOKEN_RESERVES: 793_100_000,         // ~793M tokens real
  TOTAL_SUPPLY: 1_000_000_000,              // 1B total supply
};
```

### Error Thresholds
```typescript
const THRESHOLDS = {
  MAX_PRICE_IMPACT: 0.1,      // 10% max price impact
  MIN_LIQUIDITY: 1_000_000,   // 0.001 SOL minimum
  CURVE_COMPLETE_THRESHOLD: 85_000_000_000, // SOL threshold for completion
};
```

## وابستگی‌ها
- `@solana/web3.js`: Connection و PublicKey operations
- `bn.js`: محاسبات عددی دقیق
- `../../idl`: Pump.fun IDL definitions
- Core utilities: pubkeys، error handling
