import { Keypair, Transaction } from '@solana/web3.js';
import { createCipheriv, createDecipheriv, randomBytes, scrypt } from 'crypto';
import { promisify } from 'util';

/**
 * 🔐 اینترفیس SignatureProvider برای ایزوله کردن امضای تراکنش
 */
export interface SignatureProvider {
  publicKey: string;
  signTransaction(transaction: Transaction): Promise<Transaction>;
}

/**
 * 📊 اینترفیس داده‌های ولت داخلی
 */
interface WalletData {
  encryptedPrivateKey: string;
  isLocked: boolean;
  lastUsedTimestamp: number;
}

/**
 * 🏦 WalletManager - مدیر امن و موازی کیف پول‌ها
 * Singleton class برای مدیریت چندین ولت به صورت همزمان
 */
export class WalletManager {
  private static instance: WalletManager | null = null;
  private wallets: Map<string, WalletData> = new Map();
  private globalPassword: string | null = null;

  /**
   * Constructor خصوصی برای الگوی Singleton
   */
  private constructor() {}

  /**
   * دریافت نمونه واحد WalletManager (Singleton Pattern)
   */
  public static getInstance(): WalletManager {
    if (!WalletManager.instance) {
      WalletManager.instance = new WalletManager();
    }
    return WalletManager.instance;
  }

  /**
   * تنظیم پسورد سراسری برای رمزگشایی ولت‌ها
   */
  public setGlobalPassword(password: string): void {
    this.globalPassword = password;
  }

  /**
   * 💼 اضافه کردن ولت جدید با کلید خصوصی رمزنگاری شده
   */
  public async addWallet(encryptedPrivateKey: string, password: string): Promise<string> {
    // رمزگشایی موقت برای بدست آوردن PublicKey
    const tempKeypair = await this.decryptPrivateKey(encryptedPrivateKey, password);
    const publicKey = tempKeypair.publicKey.toString();

    // ذخیره داده‌های ولت
    this.wallets.set(publicKey, {
      encryptedPrivateKey,
      isLocked: false,
      lastUsedTimestamp: Date.now()
    });

    console.log(`✅ Wallet added: ${publicKey}`);
    return publicKey;
  }

  /**
   * 🔑 دریافت SignatureProvider برای یک ولت خاص
   */
  public getSignatureProvider(publicKey: string): SignatureProvider | null {
    const walletData = this.wallets.get(publicKey);
    if (!walletData || walletData.isLocked) {
      return null;
    }

    return {
      publicKey,
      signTransaction: async (transaction: Transaction) => {
        return await this.signTransactionSafely(publicKey, transaction);
      }
    };
  }

  /**
   * 📋 دریافت لیست ولت‌های موجود
   */
  public getAvailableWallets(): string[] {
    return Array.from(this.wallets.keys()).filter(key => {
      const wallet = this.wallets.get(key);
      return wallet && !wallet.isLocked;
    });
  }

  /**
   * 🔐 رمزنگاری امن کلید خصوصی با AES-256-GCM
   */
  public static async encryptPrivateKey(privateKeyBytes: Uint8Array, password: string): Promise<string> {
    const scryptAsync = promisify(scrypt);
    
    // تولید salt تصادفی و یکتا
    const salt = randomBytes(32);
    
    // تولید کلید رمزنگاری از password
    const key = (await scryptAsync(password, salt, 32)) as Buffer;
    
    // تولید IV تصادفی
    const iv = randomBytes(16);
    
    // ایجاد cipher با AES-256-GCM
    const cipher = createCipheriv('aes-256-gcm', key, iv);
    
    // رمزنگاری داده
    const privateKeyHex = Buffer.from(privateKeyBytes).toString('hex');
    let encrypted = cipher.update(privateKeyHex, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    // دریافت authentication tag
    const authTag = cipher.getAuthTag();
    
    // ترکیب اجزا در یک رشته واحد: salt:iv:authTag:encryptedData
    const combined = `${salt.toString('hex')}:${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
    
    return combined;
  }

  /**
   * 🔓 رمزگشایی امن کلید خصوصی با AES-256-GCM (استفاده داخلی)
   */
  private async decryptPrivateKey(encryptedData: string, password: string): Promise<Keypair> {
    try {
      const scryptAsync = promisify(scrypt);
      
      // تجزیه اجزا: salt:iv:authTag:encryptedData
      const parts = encryptedData.split(':');
      if (parts.length !== 4) {
        throw new Error('❌ فرمت رمزنگاری شده نامعتبر است');
      }
      
      const salt = Buffer.from(parts[0], 'hex');
      const iv = Buffer.from(parts[1], 'hex');
      const authTag = Buffer.from(parts[2], 'hex');
      const encrypted = parts[3];
      
      // تولید کلید رمزنگاری از password
      const key = (await scryptAsync(password, salt, 32)) as Buffer;
      
      // ایجاد decipher با AES-256-GCM
      const decipher = createDecipheriv('aes-256-gcm', key, iv);
      decipher.setAuthTag(authTag);
      
      // رمزگشایی داده
      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      
      if (!decrypted) {
        throw new Error('Invalid password or corrupted data');
      }

      // تبدیل hex به Uint8Array و ساخت Keypair
      const privateKeyBytes = new Uint8Array(Buffer.from(decrypted, 'hex'));
      return Keypair.fromSecretKey(privateKeyBytes);
    } catch (error) {
      throw new Error(`Failed to decrypt private key: ${error}`);
    }
  }

  /**
   * ✍️ امضای امن و اتمی تراکنش (استفاده داخلی)
   */
  private async signTransactionSafely(publicKey: string, transaction: Transaction): Promise<Transaction> {
    const walletData = this.wallets.get(publicKey);
    if (!walletData) {
      throw new Error(`Wallet not found: ${publicKey}`);
    }

    // رمزگشایی موقت و ایجاد Keypair اختصاصی برای این عملیات
    const tempKeypair = await this.decryptPrivateKey(
      walletData.encryptedPrivateKey, 
      this.globalPassword || ''
    );

    // امضای تراکنش (عملیات اتمی)
    transaction.sign(tempKeypair);

    // بروزرسانی timestamp
    walletData.lastUsedTimestamp = Date.now();

    return transaction;
  }

  /**
   * 📊 دریافت آمار عملکرد ولت‌ها
   */
  public getWalletStats(): { [publicKey: string]: { lastUsedTimestamp: number } } {
    const stats: { [key: string]: { lastUsedTimestamp: number } } = {};
    
    this.wallets.forEach((data, publicKey) => {
      stats[publicKey] = {
        lastUsedTimestamp: data.lastUsedTimestamp
      };
    });

    return stats;
  }

  /**
   * 🎯 دریافت تمام SignatureProvider های فعال برای استفاده همزمان
   */
  public getAllSignatureProviders(): SignatureProvider[] {
    const providers: SignatureProvider[] = [];
    
    this.wallets.forEach((data, publicKey) => {
      if (!data.isLocked) {
        providers.push({
          publicKey,
          signTransaction: async (transaction: Transaction) => {
            return await this.signTransactionSafely(publicKey, transaction);
          }
        });
      }
    });

    return providers;
  }

  /**
   * 🔑 دریافت تمام Keypair های فعال برای استفاده در BotManager
   * این متد کلیدی ترین سرویس WalletManager به BotManager است
   */
  public async getKeypairs(): Promise<Keypair[]> {
    const keypairs: Keypair[] = [];
    
    // اگر پسورد سراسری تنظیم نشده، سعی کن از متغیر محیطی استفاده کنی
    const password = this.globalPassword || process.env.WALLET_PASSWORD || 'defaultPassword';
    
    for (const [publicKey, walletData] of this.wallets) {
      if (!walletData.isLocked) {
        try {
          const keypair = await this.decryptPrivateKey(walletData.encryptedPrivateKey, password);
          keypairs.push(keypair);
        } catch (error) {
          console.error(`❌ Failed to decrypt wallet ${publicKey}:`, error);
        }
      }
    }

    // اگر هیچ ولت رمزگشایی شده‌ای نداریم، سعی کن از متغیر محیطی یک ولت بسازی
    if (keypairs.length === 0) {
      try {
        const testPrivateKey = process.env.SOLANA_PRIVATE_KEY;
        if (testPrivateKey) {
          const keypair = Keypair.fromSecretKey(
            Buffer.from(testPrivateKey.split(',').map(Number))
          );
          keypairs.push(keypair);
          console.log(`✅ Loaded fallback wallet from environment: ${keypair.publicKey.toString()}`);
        }
      } catch (error) {
        console.error('❌ Failed to load fallback wallet from environment:', error);
      }
    }

    return keypairs;
  }
}
