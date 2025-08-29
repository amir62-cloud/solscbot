# مستندات کلاس AutoBuyer

## نمای کلی
کلاس `AutoBuyer` هسته اصلی عملیات خرید خودکار توکن‌ها در پلتفرم pump.fun است. این کلاس مسئول انجام تمام عملیات خرید با قابلیت‌های پیشرفته مانند retry logic، validation و fee management می‌باشد.

## مسیر فایل
```
src/auto-buyer.ts
```

## ویژگی‌های کلیدی
- ✅ خرید خودکار توکن‌ها با تنظیمات قابل شخصی‌سازی
- ✅ سیستم retry هوشمند با exponential backoff
- ✅ validation کامل آدرس‌ها و داده‌های ورودی
- ✅ محاسبه دقیق قیمت و slippage
- ✅ مدیریت priority fees
- ✅ پشتیبانی از VersionedTransaction

## ثابت‌های مهم

### آدرس‌های پلتفرم pump.fun
```typescript
export const PUMP_PROGRAM = new PublicKey("6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P");
export const PUMP_GLOBAL = new PublicKey("4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf");
export const PUMP_EVENT_AUTHORITY = new PublicKey("Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1");
export const PUMP_FEE = new PublicKey("CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM");
```

### مقادیر عددی
```typescript
export const LAMPORTS_PER_SOL = 1_000_000_000;
export const TOKEN_DECIMALS = 6;
```

## Interface‌های مهم

### EnhancedBondingCurveState
```typescript
interface EnhancedBondingCurveState {
  virtualTokenReserves: BN;     // ذخیره توکن مجازی
  virtualSolReserves: BN;       // ذخیره SOL مجازی
  realTokenReserves: BN;        // ذخیره توکن واقعی
  realSolReserves: BN;          // ذخیره SOL واقعی
  tokenTotalSupply: BN;         // کل عرضه توکن
  complete: boolean;            // وضعیت تکمیل bonding curve
  creator: PublicKey;           // آدرس سازنده توکن
}
```

### AutoBuyConfig
```typescript
interface AutoBuyConfig {
  buyAmountSol: number;         // مقدار خرید به SOL
  maxSlippage: number;          // حداکثر slippage قابل قبول
  maxRetries: number;           // حداکثر تعداد retry
  stabilizationDelay: number;   // تاخیر استحکام (میلی‌ثانیه)
  usePriorityFee: boolean;      // استفاده از priority fee
  minLiquidity?: number;        // حداقل نقدینگی مورد نیاز
  maxMarketCap?: number;        // حداکثر market cap قابل قبول
}
```

### AutoBuyResult
```typescript
interface AutoBuyResult {
  success: boolean;             // موفقیت عملیات
  signature?: string;           // شناسه تراکنش
  tokensReceived?: BN;          // تعداد توکن دریافتی
  error?: string;               // پیام خطا
  timestamp: number;            // زمان عملیات
  tokenAddress: string;         // آدرس توکن
  solSpent?: number;            // مقدار SOL خرج شده
  executionTimeMs?: number;     // زمان اجرا (میلی‌ثانیه)
  finalPrice?: number;          // قیمت نهایی
  ataMetrics?: ATAMetrics;      // آمار حساب‌های ATA
}
```

## متدهای اصلی کلاس

### constructor
```typescript
constructor(
  connection: Connection,
  wallet: Keypair,
  config: AutoBuyConfig,
  priorityFeeManager: PriorityFeeManager,
  tradeLogger: TradeLogger
)
```
**توضیح:** سازنده کلاس که تمام وابستگی‌های لازم را دریافت می‌کند
**پارامترها:**
- `connection`: اتصال به شبکه Solana
- `wallet`: کیف پول برای انجام تراکنش‌ها
- `config`: تنظیمات خرید خودکار
- `priorityFeeManager`: مدیریت کارمزد اولویت
- `tradeLogger`: سیستم لاگ‌گیری

### getDefaultConfig()
```typescript
static getDefaultConfig(): AutoBuyConfig
```
**توضیح:** برمی‌گرداند تنظیمات پیش‌فرض برای خرید خودکار
**خروجی:** شیء AutoBuyConfig با مقادیر پیش‌فرض
**مقادیر پیش‌فرض:**
- buyAmountSol: 0.0006 SOL
- maxSlippage: 0.03 (3%)
- maxRetries: 5
- stabilizationDelay: 30000ms
- usePriorityFee: true

### buyTokenEnhanced()
```typescript
async buyTokenEnhanced(
  mint: PublicKey,
  bondingCurve: PublicKey,
  associatedBondingCurve: PublicKey,
  creator: PublicKey,
  amount: number,
  slippage: number = 0.25
): Promise<AutoBuyResult>
```
**توضیح:** متد اصلی خرید توکن با قابلیت‌های پیشرفته
**پارامترها:**
- `mint`: آدرس توکن
- `bondingCurve`: آدرس bonding curve
- `associatedBondingCurve`: آدرس associated bonding curve
- `creator`: آدرس سازنده توکن
- `amount`: مقدار خرید (SOL)
- `slippage`: درصد slippage مجاز

**فرآیند کار:**
1. اعتبارسنجی آدرس‌ها (جلوگیری از placeholder)
2. محاسبه آدرس ATA
3. دریافت وضعیت curve با retry logic
4. محاسبه قیمت و مقدار توکن
5. ساخت instruction های تراکنش
6. ارسال و تأیید تراکنش

### executeBuy()
```typescript
async executeBuy(tokenInfo: TokenInfo): Promise<AutoBuyResult>
```
**توضیح:** متد سطح بالای خرید که از tokenInfo استفاده می‌کند
**پارامترها:**
- `tokenInfo`: اطلاعات کامل توکن شامل mint، creator، signature

**ویژگی‌های خاص:**
- استخراج خودکار creator در صورت عدم وجود
- پشتیبانی از stabilization delay
- مدیریت metrics و logging

## فانکشن‌های کمکی

### parseBondingCurveState()
```typescript
function parseBondingCurveState(data: Buffer): EnhancedBondingCurveState
```
**توضیح:** تجزیه داده‌های bonding curve با اعتبارسنجی discriminator
**ویژگی‌ها:**
- اعتبارسنجی discriminator
- پارس کردن دقیق داده‌های curve
- مدیریت خطاهای احتمالی

### calculatePumpCurvePrice()
```typescript
function calculatePumpCurvePrice(curveState: EnhancedBondingCurveState): number
```
**توضیح:** محاسبه قیمت توکن بر اساس وضعیت curve
**فرمول:** `solReservesInSol / tokenReservesInTokens`

### getEnhancedPumpCurveState()
```typescript
async function getEnhancedPumpCurveState(
  connection: Connection,
  curveAddress: PublicKey
): Promise<EnhancedBondingCurveState>
```
**توضیح:** دریافت وضعیت curve با اعتبارسنجی

### findCreatorVault()
```typescript
function findCreatorVault(mint: PublicKey, creator: PublicKey): PublicKey
```
**توضیح:** محاسبه آدرس vault سازنده توکن
**Seeds:** `["creator_vault", creator.toBuffer(), mint.toBuffer()]`

## منطق تراکنش

### Account Structure (12 accounts)
```typescript
const keys = [
  { pubkey: PUMP_GLOBAL, isSigner: false, isWritable: false },
  { pubkey: associatedBondingCurve, isSigner: false, isWritable: true },
  { pubkey: mint, isSigner: false, isWritable: false },
  { pubkey: bondingCurve, isSigner: false, isWritable: true },
  { pubkey: associatedTokenAccount, isSigner: false, isWritable: true },
  { pubkey: this.wallet.publicKey, isSigner: true, isWritable: true },
  { pubkey: SYSTEM_PROGRAM, isSigner: false, isWritable: false },
  { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
  { pubkey: ASSOCIATED_TOKEN_PROGRAM, isSigner: false, isWritable: false },
  { pubkey: SYSVAR_RENT_PUBKEY, isSigner: false, isWritable: false },
  { pubkey: PUMP_EVENT_AUTHORITY, isSigner: false, isWritable: false },
  { pubkey: PUMP_PROGRAM, isSigner: false, isWritable: false }
];
```

### Instruction Data
```typescript
const discriminator = Buffer.alloc(8);
discriminator.writeBigUInt64LE(BigInt("4631303335463105766"), 0);

const data = Buffer.concat([
  discriminator,
  tokenAmount.toArrayLike(Buffer, 'le', 8),
  maxAmountLamports.toArrayLike(Buffer, 'le', 8)
]);
```

## مدیریت خطا

### Validation
- بررسی placeholder addresses
- اعتبارسنجی bonding curve data
- تأیید وجود creator

### Retry Logic
- حداکثر 5 تلاش
- Exponential backoff
- مدیریت timeout

### Error Handling
- لاگ‌گیری دقیق خطاها
- Return مناسب در صورت شکست
- Cleanup منابع

## استفاده نمونه

```typescript
const connection = new Connection(rpcUrl);
const wallet = Keypair.fromSecretKey(privateKey);
const config = AutoBuyer.getDefaultConfig();
const priorityFeeManager = new PriorityFeeManager();
const tradeLogger = new TradeLogger();

const autoBuyer = new AutoBuyer(
  connection,
  wallet,
  config,
  priorityFeeManager,
  tradeLogger
);

const tokenInfo: TokenInfo = {
  mint: new PublicKey("token_address"),
  bondingCurve: new PublicKey("curve_address"),
  creator: new PublicKey("creator_address"),
  signature: "tx_signature"
};

const result = await autoBuyer.executeBuy(tokenInfo);
if (result.success) {
  console.log(`خرید موفق: ${result.signature}`);
} else {
  console.log(`خرید ناموفق: ${result.error}`);
}
```

## نکات امنیتی

1. **Address Validation:** همواره آدرس‌ها را قبل از استفاده اعتبارسنجی کنید
2. **Slippage Control:** slippage را مناسب تنظیم کنید
3. **Amount Limits:** محدودیت‌های مقدار خرید را رعایت کنید
4. **Network Conditions:** شرایط شبکه را در نظر بگیرید

## وابستگی‌ها
- `@solana/web3.js`: عملیات شبکه Solana
- `@solana/spl-token`: عملیات توکن
- `bn.js`: محاسبات عددی دقیق
- کلاس‌های داخلی: `PriorityFeeManager`، `TradeLogger`
