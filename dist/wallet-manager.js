"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WalletManager = void 0;
const web3_js_1 = require("@solana/web3.js");
const crypto_1 = require("crypto");
const util_1 = require("util");
/**
 * 🏦 WalletManager - مدیر امن و موازی کیف پول‌ها
 * Singleton class برای مدیریت چندین ولت به صورت همزمان
 */
class WalletManager {
    /**
     * Constructor خصوصی برای الگوی Singleton
     */
    constructor() {
        this.wallets = new Map();
        this.globalPassword = null;
    }
    /**
     * دریافت نمونه واحد WalletManager (Singleton Pattern)
     */
    static getInstance() {
        if (!WalletManager.instance) {
            WalletManager.instance = new WalletManager();
        }
        return WalletManager.instance;
    }
    /**
     * تنظیم پسورد سراسری برای رمزگشایی ولت‌ها
     */
    setGlobalPassword(password) {
        this.globalPassword = password;
    }
    /**
     * 💼 اضافه کردن ولت جدید با کلید خصوصی رمزنگاری شده
     */
    async addWallet(encryptedPrivateKey, password) {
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
    getSignatureProvider(publicKey) {
        const walletData = this.wallets.get(publicKey);
        if (!walletData || walletData.isLocked) {
            return null;
        }
        return {
            publicKey,
            signTransaction: async (transaction) => {
                return await this.signTransactionSafely(publicKey, transaction);
            }
        };
    }
    /**
     * 📋 دریافت لیست ولت‌های موجود
     */
    getAvailableWallets() {
        return Array.from(this.wallets.keys()).filter(key => {
            const wallet = this.wallets.get(key);
            return wallet && !wallet.isLocked;
        });
    }
    /**
     * 🔐 رمزنگاری امن کلید خصوصی با AES-256-GCM
     */
    static async encryptPrivateKey(privateKeyBytes, password) {
        const scryptAsync = (0, util_1.promisify)(crypto_1.scrypt);
        // تولید salt تصادفی و یکتا
        const salt = (0, crypto_1.randomBytes)(32);
        // تولید کلید رمزنگاری از password
        const key = (await scryptAsync(password, salt, 32));
        // تولید IV تصادفی
        const iv = (0, crypto_1.randomBytes)(16);
        // ایجاد cipher با AES-256-GCM
        const cipher = (0, crypto_1.createCipheriv)('aes-256-gcm', key, iv);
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
    async decryptPrivateKey(encryptedData, password) {
        try {
            const scryptAsync = (0, util_1.promisify)(crypto_1.scrypt);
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
            const key = (await scryptAsync(password, salt, 32));
            // ایجاد decipher با AES-256-GCM
            const decipher = (0, crypto_1.createDecipheriv)('aes-256-gcm', key, iv);
            decipher.setAuthTag(authTag);
            // رمزگشایی داده
            let decrypted = decipher.update(encrypted, 'hex', 'utf8');
            decrypted += decipher.final('utf8');
            if (!decrypted) {
                throw new Error('Invalid password or corrupted data');
            }
            // تبدیل hex به Uint8Array و ساخت Keypair
            const privateKeyBytes = new Uint8Array(Buffer.from(decrypted, 'hex'));
            return web3_js_1.Keypair.fromSecretKey(privateKeyBytes);
        }
        catch (error) {
            throw new Error(`Failed to decrypt private key: ${error}`);
        }
    }
    /**
     * ✍️ امضای امن و اتمی تراکنش (استفاده داخلی)
     */
    async signTransactionSafely(publicKey, transaction) {
        const walletData = this.wallets.get(publicKey);
        if (!walletData) {
            throw new Error(`Wallet not found: ${publicKey}`);
        }
        // رمزگشایی موقت و ایجاد Keypair اختصاصی برای این عملیات
        const tempKeypair = await this.decryptPrivateKey(walletData.encryptedPrivateKey, this.globalPassword || '');
        // امضای تراکنش (عملیات اتمی)
        transaction.sign(tempKeypair);
        // بروزرسانی timestamp
        walletData.lastUsedTimestamp = Date.now();
        return transaction;
    }
    /**
     * 📊 دریافت آمار عملکرد ولت‌ها
     */
    getWalletStats() {
        const stats = {};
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
    getAllSignatureProviders() {
        const providers = [];
        this.wallets.forEach((data, publicKey) => {
            if (!data.isLocked) {
                providers.push({
                    publicKey,
                    signTransaction: async (transaction) => {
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
    async getKeypairs() {
        const keypairs = [];
        // اگر پسورد سراسری تنظیم نشده، سعی کن از متغیر محیطی استفاده کنی
        const password = this.globalPassword || process.env.WALLET_PASSWORD || 'defaultPassword';
        for (const [publicKey, walletData] of this.wallets) {
            if (!walletData.isLocked) {
                try {
                    const keypair = await this.decryptPrivateKey(walletData.encryptedPrivateKey, password);
                    keypairs.push(keypair);
                }
                catch (error) {
                    console.error(`❌ Failed to decrypt wallet ${publicKey}:`, error);
                }
            }
        }
        // اگر هیچ ولت رمزگشایی شده‌ای نداریم، سعی کن از متغیر محیطی یک ولت بسازی
        if (keypairs.length === 0) {
            try {
                const testPrivateKey = process.env.SOLANA_PRIVATE_KEY;
                if (testPrivateKey) {
                    const keypair = web3_js_1.Keypair.fromSecretKey(Buffer.from(testPrivateKey.split(',').map(Number)));
                    keypairs.push(keypair);
                    console.log(`✅ Loaded fallback wallet from environment: ${keypair.publicKey.toString()}`);
                }
            }
            catch (error) {
                console.error('❌ Failed to load fallback wallet from environment:', error);
            }
        }
        return keypairs;
    }
}
exports.WalletManager = WalletManager;
WalletManager.instance = null;
//# sourceMappingURL=wallet-manager.js.map