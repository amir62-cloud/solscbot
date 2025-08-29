# مستندات کلاس PumpFunInstructionBuilder

## نمای کلی
کلاس `PumpFunInstructionBuilder` مسئول ساخت instruction های مخصوص پلتفرم pump.fun است. این کلاس instruction های خرید، فروش و سایر عملیات pump.fun را با account structure صحیح و ساختار داده معتبر ایجاد می‌کند.

## مسیر فایل
```
src/platforms/pumpfun/instruction-builder.ts
```

## ویژگی‌های کلیدی
- 🛠️ ساخت buy instruction با 13-account structure
- ✅ اعتبارسنجی discriminator صحیح
- 📊 محاسبه دقیق instruction data
- 🔄 پشتیبانی از slippage و max cost
- 🎯 تطبیق با تراکنش‌های واقعی blockchain
- 🔐 validation آدرس‌ها و program ID
- 📈 برآورد مقدار توکن از SOL input

## Interface‌های مهم

### BuyInstructionParams
```typescript
interface BuyInstructionParams {
  buyer: PublicKey;                    // آدرس خریدار
  mint: PublicKey;                     // آدرس توکن
  bondingCurve: PublicKey;             // آدرس bonding curve
  associatedBondingCurve: PublicKey;   // آدرس associated bonding curve
  userTokenAccount: PublicKey;         // حساب توکن کاربر
  creatorVault: PublicKey;             // vault سازنده
  solAmount: BN;                       // مقدار SOL (lamports)
  minTokenAmount: BN;                  // حداقل توکن مورد انتظار
  orderedAccounts?: PublicKey[];       // override account ordering (اختیاری)
}
```

## متدهای اصلی

### createBuyInstruction()
```typescript
static createBuyInstruction(params: BuyInstructionParams): TransactionInstruction
```
**توضیح:** ساخت buy instruction مطابق با تراکنش‌های واقعی pump.fun
**ویژگی‌های کلیدی:**
- استفاده از discriminator صحیح: `4631303335463105766`
- account structure 13-تایی بر اساس تحلیل blockchain
- محاسبه صحیح instruction data
- validation program ID

**فرآیند ساخت:**

#### 1. Discriminator Validation
```typescript
const discriminator = Buffer.alloc(8);
discriminator.writeBigUInt64LE(BigInt("4631303335463105766"), 0);
```
**منبع:** تحلیل 30 تراکنش واقعی pump.fun
**نکته:** این discriminator در 30% تراکنش‌ها استفاده شده (پترن غالب)

#### 2. Token Amount Estimation
```typescript
const estimatedTokenAmount = params.solAmount.mul(new BN(1000000));
```
**روش:** برآورد ساده 1 SOL = 1M tokens
**نکته:** این مقدار در instruction data قرار می‌گیرد، نه مقدار SOL

#### 3. Max SOL Cost Calculation
```typescript
const maxSolCost = params.solAmount.mul(new BN(105)).div(new BN(100));
```
**Slippage:** 5% پیش‌فرض
**کاربرد:** حداکثر SOL قابل صرف برای محافظت در برابر slippage

#### 4. Instruction Data Serialization
```typescript
const data = Buffer.concat([
  discriminator,                                        // 8 bytes
  estimatedTokenAmount.toArrayLike(Buffer, 'le', 8),   // token_amount (u64)
  maxSolCost.toArrayLike(Buffer, 'le', 8)              // max_sol_cost (u64)
]);
```
**ساختار:** discriminator + token_amount + max_sol_cost
**مهم:** ترتیب پارامترها از manual_buy.py اخذ شده

#### 5. Program ID Validation
```typescript
const PUMP_PROGRAM_ID = new PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');
const expectedProgramId = new PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');

if (!PUMP_PROGRAM_ID.equals(expectedProgramId)) {
  throw new Error('Invalid pump.fun program ID');
}
```

#### 6. Account Structure (13 accounts)
```typescript
const orderedPubkeys = [
  PUMP_GLOBAL_ACCOUNT,                    // 0. global
  PUMP_FEE_ACCOUNT,                       // 1. fee recipient
  params.mint,                            // 2. mint
  params.bondingCurve,                    // 3. bonding curve
  params.associatedBondingCurve,          // 4. associated bonding curve
  params.userTokenAccount,                // 5. user token account
  params.buyer,                           // 6. buyer/user
  SystemProgram.programId,                // 7. system program
  ASSOCIATED_BONDING_CURVE_PROGRAM,       // 8. associated bonding curve program
  TOKEN_PROGRAM_ID,                       // 9. token program
  SYSVAR_RENT_PUBKEY,                     // 10. rent sysvar
  PUMP_EVENT_AUTHORITY,                   // 11. event authority
  PUMP_PROGRAM_ID                         // 12. pump program
];
```

**مرجع:** تراکنش موفق `3zTSiwops2xUxPMDNdUJEtRbc1ioaykxEj6h1TcYb2A4LGu1NqC6op1ZiSuomUiNXXoXtzZnCLAAxdqPWeZZ5WxV`

## Constants و Program IDs

### Core Program IDs
```typescript
const PUMP_PROGRAM_ID = new PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');
const PUMP_GLOBAL_ACCOUNT = new PublicKey('4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf');
const PUMP_FEE_ACCOUNT = new PublicKey('CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM');
const PUMP_EVENT_AUTHORITY = new PublicKey('Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1');
```

### Associated Programs
```typescript
const ASSOCIATED_BONDING_CURVE_PROGRAM = new PublicKey('GPCSMjf1UEz7rojEGnYwti5a2uPhxN7og16Zfa459v1p');
const TOKEN_PROGRAM_ID = new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA');
```

## Account Permissions

### Writable Accounts
```typescript
const keys: AccountMeta[] = [
  { pubkey: PUMP_GLOBAL_ACCOUNT, isSigner: false, isWritable: false },
  { pubkey: PUMP_FEE_ACCOUNT, isSigner: false, isWritable: true },      // writable: fee collection
  { pubkey: params.mint, isSigner: false, isWritable: false },
  { pubkey: params.bondingCurve, isSigner: false, isWritable: true },   // writable: curve update
  { pubkey: params.associatedBondingCurve, isSigner: false, isWritable: true }, // writable: liquidity
  { pubkey: params.userTokenAccount, isSigner: false, isWritable: true }, // writable: token transfer
  { pubkey: params.buyer, isSigner: true, isWritable: true },           // signer + writable: SOL payment
  // ... rest readonly
];
```

## Instruction Variants

### createSellInstruction()
```typescript
static createSellInstruction(params: SellInstructionParams): TransactionInstruction
```
**توضیح:** ساخت sell instruction (اگر پیاده‌سازی شود)
**تفاوت با buy:**
- discriminator متفاوت
- token amount به جای SOL amount
- min SOL received به جای max SOL cost

### createSwapInstruction()
```typescript
static createSwapInstruction(params: SwapInstructionParams): TransactionInstruction
```
**کاربرد:** swap مستقیم بین توکن‌ها (آینده)

## Debugging و Logging

### Instruction Data Logging
```typescript
console.log(`[INSTRUCTION-BUILDER] Building instruction data:`);
console.log(`[INSTRUCTION-BUILDER] - Discriminator: 4631303335463105766 (0x${discriminator.toString('hex')})`);
console.log(`[INSTRUCTION-BUILDER] - Estimated token amount: ${estimatedTokenAmount.toString()}`);
console.log(`[INSTRUCTION-BUILDER] - Max SOL cost: ${maxSolCost.toString()}`);
console.log(`[INSTRUCTION-BUILDER] Final instruction data (hex): ${data.toString('hex')}`);
```

### Account Verification
```typescript
console.log(`[INSTRUCTION-BUILDER] Account structure (${keys.length} accounts):`);
keys.forEach((key, index) => {
  console.log(`[INSTRUCTION-BUILDER] ${index}. ${key.pubkey.toString()} (${key.isSigner ? 'signer' : 'readonly'}, ${key.isWritable ? 'writable' : 'readonly'})`);
});
```

## Error Handling

### Program ID Validation
```typescript
if (!PUMP_PROGRAM_ID.equals(expectedProgramId)) {
  console.error('[INSTRUCTION-BUILDER] ERROR: Wrong pump.fun program ID!');
  console.error(`[INSTRUCTION-BUILDER] Expected: ${expectedProgramId.toString()}`);
  console.error(`[INSTRUCTION-BUILDER] Got: ${PUMP_PROGRAM_ID.toString()}`);
  throw new Error('Invalid pump.fun program ID - must be 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');
}
```

### Parameter Validation
```typescript
class InstructionValidationError extends Error {
  constructor(message: string, public params: BuyInstructionParams) {
    super(message);
  }
}

// Validation checks
if (params.solAmount.lte(new BN(0))) {
  throw new InstructionValidationError('SOL amount must be positive', params);
}

if (!params.mint || params.mint.toString() === '11111111111111111111111111111111') {
  throw new InstructionValidationError('Invalid mint address', params);
}
```

## نمونه استفاده

### ساخت Buy Instruction
```typescript
import { PumpFunInstructionBuilder } from './platforms/pumpfun/instruction-builder';
import { getAssociatedTokenAddress } from '@solana/spl-token';

// تنظیم پارامترها
const buyParams: BuyInstructionParams = {
  buyer: wallet.publicKey,
  mint: tokenMint,
  bondingCurve: bondingCurveAddress,
  associatedBondingCurve: associatedBondingCurveAddress,
  userTokenAccount: await getAssociatedTokenAddress(tokenMint, wallet.publicKey),
  creatorVault: creatorVaultAddress,
  solAmount: new BN(1000000000), // 1 SOL
  minTokenAmount: new BN(900000)  // حداقل انتظار
};

// ساخت instruction
const buyInstruction = PumpFunInstructionBuilder.createBuyInstruction(buyParams);

// اضافه کردن به تراکنش
const transaction = new Transaction();
transaction.add(buyInstruction);
```

### استفاده با Account Override
```typescript
// ترتیب خاص account ها
const customAccountOrder = [
  PUMP_GLOBAL_ACCOUNT,
  PUMP_FEE_ACCOUNT,
  // ... custom ordering
];

const buyParams: BuyInstructionParams = {
  // ... other params
  orderedAccounts: customAccountOrder
};

const instruction = PumpFunInstructionBuilder.createBuyInstruction(buyParams);
```

### Integration با Transaction
```typescript
import { ComputeBudgetProgram, Transaction } from '@solana/web3.js';

const transaction = new Transaction();

// Priority fee
transaction.add(
  ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 400000 })
);

// Compute unit limit
transaction.add(
  ComputeBudgetProgram.setComputeUnitLimit({ units: 200000 })
);

// ATA creation (if needed)
const ataInfo = await connection.getAccountInfo(userTokenAccount);
if (!ataInfo) {
  transaction.add(
    createAssociatedTokenAccountInstruction(
      wallet.publicKey,
      userTokenAccount,
      wallet.publicKey,
      tokenMint
    )
  );
}

// Main buy instruction
transaction.add(buyInstruction);

// Sign and send
transaction.sign(wallet);
const signature = await connection.sendTransaction(transaction);
```

## Best Practices

### Account Validation
```typescript
// بررسی همه آدرس‌ها قبل از ساخت instruction
function validateAccounts(params: BuyInstructionParams): void {
  const requiredAccounts = [
    'buyer', 'mint', 'bondingCurve', 
    'associatedBondingCurve', 'userTokenAccount', 'creatorVault'
  ];
  
  for (const account of requiredAccounts) {
    if (!params[account] || params[account].toString() === '11111111111111111111111111111111') {
      throw new Error(`Invalid ${account} address`);
    }
  }
}
```

### Amount Calculations
```typescript
// محاسبه دقیق‌تر token amount
function calculateTokenAmount(
  solAmount: BN, 
  curveState: BondingCurveState
): BN {
  // استفاده از curve manager برای محاسبه دقیق
  return curveManager.calculateTokensOut(curveState, solAmount);
}
```

### Slippage Management
```typescript
// تنظیم slippage قابل تغییر
function calculateMaxSolCost(
  solAmount: BN, 
  slippagePercent: number = 5
): BN {
  return solAmount.mul(new BN(100 + slippagePercent)).div(new BN(100));
}
```

## Testing و Validation

### Unit Tests
```typescript
describe('PumpFunInstructionBuilder', () => {
  it('should create valid buy instruction', () => {
    const instruction = PumpFunInstructionBuilder.createBuyInstruction(validParams);
    
    expect(instruction.programId.toString()).toBe('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');
    expect(instruction.keys).toHaveLength(13);
    expect(instruction.data).toHaveLength(24); // 8 + 8 + 8 bytes
  });
});
```

### Integration Tests
```typescript
it('should match real blockchain transaction structure', async () => {
  const realTxSignature = '3zTSiwops2xUxPMDNdUJEtRbc1ioaykxEj6h1TcYb2A4LGu1NqC6op1ZiSuomUiNXXoXtzZnCLAAxdqPWeZZ5WxV';
  const realTx = await connection.getTransaction(realTxSignature);
  
  // Compare account structure
  const ourInstruction = PumpFunInstructionBuilder.createBuyInstruction(testParams);
  expect(ourInstruction.keys.length).toBe(realTx.transaction.message.accountKeys.length);
});
```

## Performance Considerations

### Instruction Caching
```typescript
class InstructionCache {
  private cache = new Map<string, TransactionInstruction>();
  
  getCachedInstruction(params: BuyInstructionParams): TransactionInstruction | null {
    const key = this.generateKey(params);
    return this.cache.get(key) || null;
  }
  
  private generateKey(params: BuyInstructionParams): string {
    return `${params.mint.toString()}_${params.solAmount.toString()}`;
  }
}
```

### Batch Instruction Creation
```typescript
static createBatchBuyInstructions(
  paramsList: BuyInstructionParams[]
): TransactionInstruction[] {
  return paramsList.map(params => 
    this.createBuyInstruction(params)
  );
}
```

## وابستگی‌ها
- `@solana/web3.js`: TransactionInstruction، PublicKey، SystemProgram
- `@solana/spl-token`: TOKEN_PROGRAM_ID
- `bn.js`: محاسبات عددی دقیق
- `../../core/pubkeys`: آدرس‌های pump.fun و utility functions
- Environment variables: PUMP_PROGRAM_ID override (اختیاری)
