# مستندات ماژول Core Pubkeys

## نمای کلی
ماژول `pubkeys.ts` شامل تمام آدرس‌های program، constant ها و utility function های مربوط به محاسبه PDA و مدیریت آدرس‌های pump.fun است. این ماژول مرجع اصلی برای تمام آدرس‌های استفاده شده در پروژه می‌باشد.

## مسیر فایل
```
src/core/pubkeys.ts
```

## ویژگی‌های کلیدی
- 🏠 مرجع مرکزی تمام آدرس‌های pump.fun
- 🔑 محاسبه PDA برای creator vault ها
- 🎯 کشف و validation آدرس‌های مشتق شده
- 📊 pool آدرس‌های کشف شده از تراکنش‌های موفق
- 🔄 compatibility aliases برای سازگاری
- ✅ validation و error handling

## Constants و Program IDs

### Core Pump.fun Addresses
```typescript
export const PUMP_FUN_PROGRAM_ID = new PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');
export const PUMP_GLOBAL_ACCOUNT = new PublicKey('4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf');
export const FEE_RECIPIENT = new PublicKey('CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM');
export const PUMP_EVENT_AUTHORITY = new PublicKey('Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1');
```

### System Program IDs
```typescript
export const TOKEN_PROGRAM_ID = new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA');
export const ASSOCIATED_TOKEN_PROGRAM_ID = new PublicKey('ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL');
export const METADATA_PROGRAM_ID = new PublicKey('metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s');
```

### Additional Program IDs
```typescript
export const AMM_PROGRAM_ID = new PublicKey('675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8');
export const PUMP_PROGRAM_ID = PUMP_FUN_PROGRAM; // Alias
```

### Creator Vault Pool
```typescript
export const CREATOR_VAULT_POOL = [
  new PublicKey('G5UZAVbAf46s7cKWoyKu8kYTip9DGTpbLZ2qa9Aq69dP'), // Main vault (11,800+ SOL)
  new PublicKey('3rYL1Uvuzz9fw2kTkwJNUpMcuqhc3kkpTfgQopZ9H7kJ'), // Second vault
  // ... 9 total vaults کشف شده از blockchain
];
```

## Core Functions

### getCreatorVaultPDA()
```typescript
function getCreatorVaultPDA(mint: PublicKey, creator: PublicKey): PublicKey
```
**توضیح:** محاسبه PDA برای creator vault
**Seeds:** `["creator_vault", creator.toBuffer(), mint.toBuffer()]`
**Program:** PUMP_FUN_PROGRAM_ID

**استفاده:**
```typescript
const creatorVault = getCreatorVaultPDA(tokenMint, creatorAddress);
console.log(`Creator vault: ${creatorVault.toString()}`);
```

### findCreatorVaultAddress()
```typescript
function findCreatorVaultAddress(mint: PublicKey, creator: PublicKey): [PublicKey, number]
```
**توضیح:** محاسبه PDA همراه با bump seed
**خروجی:** tuple شامل [address, bump]

### getRequiredAddressesForBuy()
```typescript
async function getRequiredAddressesForBuy(
  connection: Connection,
  mint: PublicKey,
  creator: PublicKey,
  buyer: PublicKey
): Promise<BuyAddresses>
```
**توضیح:** دریافت تمام آدرس‌های لازم برای عملیات خرید
**خروجی:**
```typescript
interface BuyAddresses {
  mint: PublicKey;
  bondingCurve: PublicKey;
  associatedBondingCurve: PublicKey;
  userTokenAccount: PublicKey;
  creatorVault: PublicKey;
  globalVolumeAccumulator: PublicKey;
}
```

### getRequiredAddressesForBuyEnhanced()
```typescript
async function getRequiredAddressesForBuyEnhanced(
  connection: Connection,
  mint: PublicKey,
  creator: PublicKey,
  buyer: PublicKey,
  signature: string
): Promise<BuyAddresses>
```
**توضیح:** نسخه پیشرفته که از transaction signature برای استخراج آدرس‌ها استفاده می‌کند

## PDA Derivation Functions

### Creator Vault PDAs

#### getCreatorVaultPdaPump()
```typescript
function getCreatorVaultPdaPump(mint: PublicKey, creator: PublicKey): PublicKey
```
**Seeds:** `["creator_vault", creator, mint]`
**Program:** PUMP_FUN_PROGRAM_ID

#### getCreatorVaultPdaAmm()
```typescript
function getCreatorVaultPdaAmm(mint: PublicKey, creator: PublicKey): PublicKey
```
**Seeds:** `["creator_vault", creator, mint]`
**Program:** AMM_PROGRAM_ID

#### getCreatorVaultAuthorityPda()
```typescript
function getCreatorVaultAuthorityPda(mint: PublicKey, creator: PublicKey): PublicKey
```
**Seeds:** `["creator_vault_authority", creator, mint]`

### Volume Accumulator PDAs

#### getGlobalVolumeAccumulatorAddress()
```typescript
function getGlobalVolumeAccumulatorAddress(): PublicKey
```
**Seeds:** `["global_volume_accumulator"]`
**Program:** PUMP_FUN_PROGRAM_ID

#### getUserVolumeAccumulatorAddress()
```typescript
function getUserVolumeAccumulatorAddress(user: PublicKey): PublicKey
```
**Seeds:** `["user_volume_accumulator", user]`
**Program:** PUMP_FUN_PROGRAM_ID

### Associated Token Account

#### getCreatorVaultAta()
```typescript
function getCreatorVaultAta(mint: PublicKey, creator: PublicKey): PublicKey
```
**توضیح:** محاسبه ATA برای creator vault

## Bonding Curve Functions

### getBondingCurveAddress()
```typescript
function getBondingCurveAddress(mint: PublicKey): PublicKey
```
**Seeds:** `["bonding-curve", mint]`
**Program:** PUMP_FUN_PROGRAM_ID

### getAssociatedBondingCurveAddress()
```typescript
function getAssociatedBondingCurveAddress(mint: PublicKey): PublicKey
```
**Seeds:** `["associated-bonding-curve", mint]`
**Program:** PUMP_FUN_PROGRAM_ID

### getBondingCurveVaultAddress()
```typescript
function getBondingCurveVaultAddress(mint: PublicKey): PublicKey
```
**Seeds:** `["bonding-curve-vault", mint]`

## Creator Detection Functions

### getCreatorFromLog()
```typescript
async function getCreatorFromLog(
  connection: Connection,
  signature: string
): Promise<PublicKey | null>
```
**توضیح:** استخراج creator از transaction logs
**فرآیند:**
1. دریافت transaction از signature
2. تجزیه logs برای یافتن create event
3. استخراج creator address

### getCreatorFromTransaction()
```typescript
async function getCreatorFromTransaction(
  connection: Connection,
  signature: string
): Promise<PublicKey | null>
```
**توضیح:** استخراج creator از account keys تراکنش

### getCreatorFromCurve()
```typescript
async function getCreatorFromCurve(
  connection: Connection,
  bondingCurve: PublicKey
): Promise<PublicKey | null>
```
**توضیح:** استخراج creator از bonding curve data

## Validation Functions

### validatePumpFunAddress()
```typescript
function validatePumpFunAddress(address: PublicKey): boolean
```
**توضیح:** بررسی معتبر بودن آدرس pump.fun

### isValidCreatorVault()
```typescript
async function isValidCreatorVault(
  connection: Connection,
  vault: PublicKey,
  mint: PublicKey,
  creator: PublicKey
): Promise<boolean>
```
**توضیح:** تأیید صحت creator vault

### validateBondingCurve()
```typescript
async function validateBondingCurve(
  connection: Connection,
  curve: PublicKey,
  mint: PublicKey
): Promise<boolean>
```
**توضیح:** بررسی معتبر بودن bonding curve

## Discovery Functions

### discoverCreatorVaults()
```typescript
async function discoverCreatorVaults(
  connection: Connection,
  mint: PublicKey
): Promise<PublicKey[]>
```
**توضیح:** کشف تمام creator vault های ممکن برای یک توکن

### findActiveVaults()
```typescript
async function findActiveVaults(
  connection: Connection,
  vaults: PublicKey[]
): Promise<PublicKey[]>
```
**توضیح:** یافتن vault های فعال از لیست

## Error Handling

### AddressValidationError
```typescript
class AddressValidationError extends Error {
  constructor(message: string, public address: PublicKey) {
    super(message);
  }
}
```

### PDADerivationError
```typescript
class PDADerivationError extends Error {
  constructor(message: string, public seeds: any[]) {
    super(message);
  }
}
```

## نمونه‌های استفاده

### محاسبه آدرس‌های خرید
```typescript
import { getRequiredAddressesForBuy } from './core/pubkeys';

const addresses = await getRequiredAddressesForBuy(
  connection,
  tokenMint,
  creatorAddress,
  buyerAddress
);

console.log('Required addresses for buy:');
console.log('- Mint:', addresses.mint.toString());
console.log('- Bonding Curve:', addresses.bondingCurve.toString());
console.log('- User Token Account:', addresses.userTokenAccount.toString());
console.log('- Creator Vault:', addresses.creatorVault.toString());
```

### استخراج creator از تراکنش
```typescript
import { getCreatorFromLog } from './core/pubkeys';

const signature = 'transaction_signature_here';
const creator = await getCreatorFromLog(connection, signature);

if (creator) {
  console.log(`Creator found: ${creator.toString()}`);
  
  // محاسبه creator vault
  const vault = getCreatorVaultPDA(tokenMint, creator);
  console.log(`Creator vault: ${vault.toString()}`);
} else {
  console.log('Creator not found in transaction');
}
```

### validation آدرس‌ها
```typescript
import { validatePumpFunAddress, isValidCreatorVault } from './core/pubkeys';

// بررسی آدرس pump.fun
if (validatePumpFunAddress(someAddress)) {
  console.log('Valid pump.fun address');
}

// بررسی creator vault
const isValid = await isValidCreatorVault(
  connection,
  vaultAddress,
  tokenMint,
  creatorAddress
);

if (isValid) {
  console.log('Creator vault is valid');
}
```

### کشف vault ها
```typescript
import { discoverCreatorVaults, findActiveVaults } from './core/pubkeys';

// کشف تمام vault های ممکن
const allVaults = await discoverCreatorVaults(connection, tokenMint);
console.log(`Found ${allVaults.length} potential vaults`);

// یافتن vault های فعال
const activeVaults = await findActiveVaults(connection, allVaults);
console.log(`${activeVaults.length} active vaults`);
```

## Configuration

### Environment Variables
```bash
# Override program IDs
PUMP_PROGRAM_ID=6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P
PUMP_GLOBAL_ACCOUNT=4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf
```

### Custom Address Lists
```typescript
// اضافه کردن vault جدید به pool
const CUSTOM_VAULT_POOL = [
  ...CREATOR_VAULT_POOL,
  new PublicKey('new_discovered_vault_address')
];
```

## Performance Optimizations

### Address Caching
```typescript
class AddressCache {
  private cache = new Map<string, PublicKey>();
  
  getCreatorVault(mint: PublicKey, creator: PublicKey): PublicKey {
    const key = `${mint.toString()}_${creator.toString()}`;
    
    if (!this.cache.has(key)) {
      const vault = getCreatorVaultPDA(mint, creator);
      this.cache.set(key, vault);
    }
    
    return this.cache.get(key)!;
  }
}
```

### Batch Address Resolution
```typescript
async function batchGetAddresses(
  connection: Connection,
  tokens: { mint: PublicKey; creator: PublicKey }[]
): Promise<BuyAddresses[]> {
  return Promise.all(
    tokens.map(token => 
      getRequiredAddressesForBuy(
        connection, 
        token.mint, 
        token.creator, 
        buyerAddress
      )
    )
  );
}
```

## Testing Utilities

### Mock Addresses
```typescript
export const MOCK_ADDRESSES = {
  MINT: new PublicKey('11111111111111111111111111111111'),
  CREATOR: new PublicKey('22222222222222222222222222222222'),
  BUYER: new PublicKey('33333333333333333333333333333333')
};
```

### Address Validation Tests
```typescript
describe('PDA Derivation', () => {
  it('should derive correct creator vault PDA', () => {
    const vault = getCreatorVaultPDA(MOCK_ADDRESSES.MINT, MOCK_ADDRESSES.CREATOR);
    expect(vault).toBeInstanceOf(PublicKey);
  });
});
```

## وابستگی‌ها
- `@solana/web3.js`: PublicKey، Connection operations
- `../config`: Program ID constants
- Internal utility functions for PDA derivation
- Error handling utilities
