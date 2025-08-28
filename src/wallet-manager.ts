import { Keypair } from '@solana/web3.js';
import bs58 from 'bs58';
import dotenv from 'dotenv';

// لود کردن متغیرهای محیطی از فایل .env
dotenv.config();

/**
 * 🏦 WalletManager - نسخه ساده، سریع و امن
 * این کلاس مسئولیت بارگذاری Keypair ها از متغیرهای محیطی را بر عهده دارد.
 * این کلاس دیگر Singleton نیست تا استفاده از آن ساده‌تر باشد.
 */
export class WalletManager {
  private keypairs: Keypair[] = [];

  constructor() {
    this.loadWalletsFromEnv();
  }

  /**
   * 🔑 بارگذاری ولت‌ها از متغیرهای محیطی (.env)
   * این متد به دنبال متغیرهایی با فرمت PRIVATE_KEY_1, PRIVATE_KEY_2 و همچنین SOLANA_PRIVATE_KEY می‌گردد.
   */
  private loadWalletsFromEnv(): void {
    console.log('🔐 Loading wallets from environment variables...');
    
    const privateKeys: string[] = [];
    
    // بررسی کلید اصلی SOLANA_PRIVATE_KEY
    const mainPrivateKey = process.env.SOLANA_PRIVATE_KEY;
    if (mainPrivateKey) {
      privateKeys.push(mainPrivateKey);
      console.log('✅ Main SOLANA_PRIVATE_KEY found');
    }
    
    // جستجو برای کلیدهای با فرمت PRIVATE_KEY_{i}
    for (let i = 1; ; i++) {
      const keyName = `PRIVATE_KEY_${i}`;
      const privateKey = process.env[keyName];
      
      if (privateKey) {
        privateKeys.push(privateKey);
      } else {
        // اگر کلیدی با این شماره پیدا نشد، حلقه را متوقف کن
        break;
      }
    }

    if (privateKeys.length === 0) {
      console.warn('⚠️ No private keys found. Ensure SOLANA_PRIVATE_KEY or PRIVATE_KEY_{i} format keys are set in your .env file.');
      return;
    }

    for (const pk of privateKeys) {
      try {
        let keypair: Keypair;
        
        // تشخیص فرمت کلید خصوصی و تبدیل مناسب
        if (this.isBase64(pk)) {
          // اگر کلید در فرمت Base64 است
          const secretKeyBuffer = Buffer.from(pk, 'base64');
          keypair = Keypair.fromSecretKey(secretKeyBuffer);
          console.log('🔑 Parsed Base64 format private key');
        } else {
          // اگر کلید در فرمت Base58 است (فرمت پیش‌فرض)
          keypair = Keypair.fromSecretKey(bs58.decode(pk));
          console.log('🔑 Parsed Base58 format private key');
        }
        this.keypairs.push(keypair);
        console.log(`✅ Wallet loaded successfully: ${keypair.publicKey.toBase58()}`);
      } catch (error) {
        console.error(`❌ Failed to load a wallet. Check if the private key is a valid Base58 string. Error:`, error);
      }
    }

    if (this.keypairs.length === 0) {
        console.error("🚨 CRITICAL: No valid wallets were loaded. The bot cannot proceed with trading.");
    }
  }

  /**
   * 🎯 دریافت تمام Keypair های فعال
   * این متد اصلی‌ترین سرویس این کلاس به بقیه برنامه است.
   * @returns {Keypair[]} آرایه‌ای از Keypair های بارگذاری شده.
   */
  public getKeypairs(): Keypair[] {
    return this.keypairs;
  }

  /**
   * 📋 بررسی اینکه آیا ولتی برای کار وجود دارد یا خیر
   */
  public hasWallets(): boolean {
    return this.keypairs.length > 0;
  }

  /**
   * 🔍 بررسی اینکه آیا رشته داده شده در فرمت Base64 است یا خیر
   * @param str رشته ورودی برای بررسی
   * @returns true اگر رشته Base64 باشد، در غیر این صورت false
   */
  private isBase64(str: string): boolean {
    try {
      // بررسی اینکه آیا رشته قابل تبدیل به Buffer از Base64 است
      const buffer = Buffer.from(str, 'base64');
      // بررسی اینکه آیا طول Buffer برابر با 64 بایت است (کلید خصوصی سولانا)
      return buffer.length === 64 && Buffer.from(buffer.toString('base64'), 'base64').equals(buffer);
    } catch {
      return false;
    }
  }
}
