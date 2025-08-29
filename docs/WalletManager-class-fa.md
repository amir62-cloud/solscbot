# مستندات کلاس WalletManager

## نمای کلی
کلاس `WalletManager` مسئول بارگذاری و مدیریت کیف پول‌های Solana از متغیرهای محیطی است. این کلاس کلیدهای خصوصی را از فایل `.env` می‌خواند و به فرمت `Keypair` تبدیل می‌کند.

## مسیر فایل
```
src/wallet-manager.ts
```

## ویژگی‌های کلیدی
- 🔐 بارگذاری کلیدهای خصوصی از environment variables
- 🔄 پشتیبانی از فرمت‌های Base58 و Base64
- 👥 مدیریت چندین کیف پول همزمان
- ✅ اعتبارسنجی و validation کلیدها
- 🚨 مدیریت خطا و error handling
- 🔍 تشخیص خودکار فرمت کلید

## فیلدهای کلاس

### خصوصیات اصلی
```typescript
private keypairs: Keypair[] = [];
```

## متدهای اصلی

### constructor()
```typescript
constructor()
```
**توضیح:** سازنده کلاس که بلافاصله کلیدهای خصوصی را از environment variables بارگذاری می‌کند
**فرآیند:**
1. فراخوانی `loadWalletsFromEnv()`
2. تبدیل کلیدهای خصوصی به Keypair
3. اعتبارسنجی و validation
4. ذخیره در آرایه داخلی

### loadWalletsFromEnv()
```typescript
private loadWalletsFromEnv(): void
```
**توضیح:** بارگذاری ولت‌ها از متغیرهای محیطی
**الگوهای پشتیبانی شده:**
- `SOLANA_PRIVATE_KEY`: کلید اصلی
- `PRIVATE_KEY_1`, `PRIVATE_KEY_2`, `PRIVATE_KEY_3`, ...: کلیدهای اضافی

**فرآیند:**
1. بررسی `SOLANA_PRIVATE_KEY`
2. جستجوی متوالی `PRIVATE_KEY_{i}`
3. تشخیص فرمت کلید (Base58/Base64)
4. تبدیل به Keypair
5. اعتبارسنجی و validation

**خروجی کنسول:**
```
🔐 Loading wallets from environment variables...
✅ Main SOLANA_PRIVATE_KEY found
🔑 Parsed Base58 format private key
✅ Wallet loaded successfully: {publicKey}
```

**مدیریت خطا:**
```
⚠️ No private keys found. Ensure SOLANA_PRIVATE_KEY or PRIVATE_KEY_{i} format keys are set in your .env file.
❌ Failed to load a wallet. Check if the private key is a valid Base58 string.
🚨 CRITICAL: No valid wallets were loaded. The bot cannot proceed with trading.
```

### getKeypairs()
```typescript
public getKeypairs(): Keypair[]
```
**توضیح:** دریافت تمام Keypair های بارگذاری شده
**خروجی:** آرایه‌ای از Keypair های معتبر
**استفاده:** این متد اصلی‌ترین interface کلاس برای سایر بخش‌های برنامه است

### hasWallets()
```typescript
public hasWallets(): boolean
```
**توضیح:** بررسی وجود کیف پول‌های معتبر
**خروجی:** 
- `true`: حداقل یک کیف پول معتبر وجود دارد
- `false`: هیچ کیف پول معتبری بارگذاری نشده

### isBase64()
```typescript
private isBase64(str: string): boolean
```
**توضیح:** تشخیص فرمت Base64 برای کلیدهای خصوصی
**پارامترها:**
- `str`: رشته کلید خصوصی برای بررسی

**منطق اعتبارسنجی:**
1. تلاش برای تبدیل به Buffer از Base64
2. بررسی طول Buffer (باید 64 بایت باشد)
3. بررسی roundtrip consistency

**خروجی:**
- `true`: کلید در فرمت Base64 است
- `false`: کلید در فرمت Base58 است

## فرمت‌های پشتیبانی شده

### Base58 Format (پیش‌فرض)
```
SOLANA_PRIVATE_KEY=5K7DYzQANM8pBnxJYe3f4R6ixP9K2GXtJ8L4N3pC1QaV7b2dE9mT6x8A4c
```

### Base64 Format
```
SOLANA_PRIVATE_KEY=base64encodedprivatekeyhere==
```

## Environment Variables

### الگوهای نام‌گذاری

#### کلید اصلی
```bash
SOLANA_PRIVATE_KEY=your_private_key_here
```

#### کلیدهای اضافی
```bash
PRIVATE_KEY_1=first_additional_wallet
PRIVATE_KEY_2=second_additional_wallet
PRIVATE_KEY_3=third_additional_wallet
# ... ادامه با الگوی عددی
```

### نمونه فایل .env
```bash
# Main wallet
SOLANA_PRIVATE_KEY=5K7DYzQANM8pBnxJYe3f4R6ixP9K2GXtJ8L4N3pC1QaV7b2dE9mT6x8A4c

# Additional wallets
PRIVATE_KEY_1=3M9LpQ5rE8vX2cB7nJ6iK4sH1dA9fT5wY8uC3gD6hN2mR4pL7eX9bV5aZ3qW
PRIVATE_KEY_2=9F8dK2sN5vB3rE7mC1pY6wL9qA4tH8jD2xS5nR3mK7eP9vB2fD6gL4sN8cA1

# Trade settings
TRADE_AMOUNT=0.001
MAX_SLIPPAGE=0.03
```

## نمونه استفاده

### راه‌اندازی پایه
```typescript
import { WalletManager } from './wallet-manager';

// بارگذاری کیف پول‌ها
const walletManager = new WalletManager();

// بررسی وجود کیف پول
if (!walletManager.hasWallets()) {
  console.error('No wallets loaded!');
  process.exit(1);
}

// دریافت کیف پول‌ها
const keypairs = walletManager.getKeypairs();
console.log(`Loaded ${keypairs.length} wallets`);

// استفاده از اولین کیف پول
const primaryWallet = keypairs[0];
console.log(`Primary wallet: ${primaryWallet.publicKey.toBase58()}`);
```

### Multi-Wallet Usage
```typescript
const walletManager = new WalletManager();
const wallets = walletManager.getKeypairs();

// استفاده از هر کیف پول برای عملیات مختلف
wallets.forEach((wallet, index) => {
  console.log(`Wallet ${index + 1}: ${wallet.publicKey.toBase58()}`);
  
  // هر کیف پول می‌تواند برای bot جداگانه استفاده شود
  const bot = new PumpFunBot(connection, wallet, config);
});
```

### Error Handling
```typescript
import dotenv from 'dotenv';

// بارگذاری متغیرهای محیطی
dotenv.config();

try {
  const walletManager = new WalletManager();
  
  if (!walletManager.hasWallets()) {
    throw new Error('No valid wallets found in environment variables');
  }
  
  const wallets = walletManager.getKeypairs();
  console.log(`Successfully loaded ${wallets.length} wallets`);
  
} catch (error) {
  console.error('Failed to initialize wallets:', error);
  process.exit(1);
}
```

## ایمنی و امنیت

### نکات امنیتی مهم

#### محافظت از کلیدهای خصوصی
```bash
# .env فایل باید در .gitignore باشد
echo ".env" >> .gitignore

# مجوزهای فایل را محدود کنید
chmod 600 .env
```

#### Validation کلیدها
```typescript
// کلاس خودکار validation انجام می‌دهد
const walletManager = new WalletManager();

// بررسی اضافی
const wallets = walletManager.getKeypairs();
wallets.forEach(wallet => {
  // تأیید اینکه publicKey معتبر است
  console.log(`Valid wallet: ${wallet.publicKey.toBase58()}`);
});
```

#### مدیریت خطا
```typescript
// کلاس در برابر کلیدهای غیرمعتبر محافظت می‌کند
if (!walletManager.hasWallets()) {
  console.error('🚨 CRITICAL: No valid wallets loaded');
  console.error('Check your .env file and private key formats');
  process.exit(1);
}
```

## مدیریت خطا

### انواع خطاهای ممکن

#### کلید خصوصی نامعتبر
```
❌ Failed to load a wallet. Check if the private key is a valid Base58 string.
```
**علت:** فرمت کلید خصوصی اشتباه است
**راه‌حل:** بررسی فرمت Base58 یا Base64

#### عدم وجود متغیر محیطی
```
⚠️ No private keys found. Ensure SOLANA_PRIVATE_KEY or PRIVATE_KEY_{i} format keys are set in your .env file.
```
**علت:** فایل .env وجود ندارد یا متغیرها تنظیم نشده‌اند
**راه‌حل:** ایجاد فایل .env با کلیدهای مناسب

#### عدم بارگذاری کیف پول‌ها
```
🚨 CRITICAL: No valid wallets were loaded. The bot cannot proceed with trading.
```
**علت:** هیچ کلید معتبری پیدا نشده
**راه‌حل:** بررسی دقیق تنظیمات و فرمت‌ها

## بهترین شیوه‌ها

### ساختار پروژه
```
project/
├── .env                 # کلیدهای خصوصی
├── .env.example        # نمونه تنظیمات
├── .gitignore          # حاوی .env
└── src/
    ├── wallet-manager.ts
    └── ...
```

### تنظیمات .env.example
```bash
# Copy this file to .env and fill in your private keys
SOLANA_PRIVATE_KEY=your_main_wallet_private_key_here
PRIVATE_KEY_1=your_additional_wallet_1_here
PRIVATE_KEY_2=your_additional_wallet_2_here

# Trade settings
TRADE_AMOUNT=0.001
MAX_SLIPPAGE=0.03
```

### Initialization Pattern
```typescript
import dotenv from 'dotenv';
import { WalletManager } from './wallet-manager';

// Load environment variables first
dotenv.config();

// Initialize wallet manager
const walletManager = new WalletManager();

// Validate before proceeding
if (!walletManager.hasWallets()) {
  console.error('💀 No wallets available - exiting');
  process.exit(1);
}

console.log(`✅ ${walletManager.getKeypairs().length} wallets loaded successfully`);
```

## تغییرات نسبت به Singleton Pattern

### قبل (Singleton)
```typescript
// Old approach - complex
const walletManager = WalletManager.getInstance();
```

### حال (Simple Class)
```typescript
// New approach - simple
const walletManager = new WalletManager();
```

**مزایای تغییر:**
- ساده‌تر در استفاده
- بهتر برای testing
- کمتر memory overhead
- واضح‌تر در dependency injection

## Performance Considerations

### Memory Usage
- کلیدهای خصوصی فقط یک‌بار بارگذاری می‌شوند
- کم‌ترین memory footprint
- No memory leaks

### Initialization Time
- بارگذاری سریع در زمان construction
- validation فوری کلیدها
- early error detection

### Thread Safety
- immutable data بعد از initialization
- safe برای concurrent access
- no state mutations

## وابستگی‌ها
- `@solana/web3.js`: Keypair operations
- `bs58`: Base58 encoding/decoding
- `dotenv`: Environment variables loading
