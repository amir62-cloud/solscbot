"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WalletManager = void 0;
const web3_js_1 = require("@solana/web3.js");
const crypto = __importStar(require("crypto"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const bs58_1 = __importDefault(require("bs58"));
class WalletManager {
    constructor(masterPassword) {
        this.ENCRYPTION_ALGORITHM = 'aes-256-gcm';
        this.KEY_DERIVATION_SALT = 'pumpfun_sniper_salt_2025';
        this.WALLETS_DIR = './data/wallets';
        this.userWallets = new Map();
        this.activeKeypairs = new Map();
        // ایجاد master key از پسورد
        this.MASTER_KEY = crypto.scryptSync(masterPassword, this.KEY_DERIVATION_SALT, 32);
        // ایجاد دایرکتوری data
        this.ensureDataDirectory();
        // بارگذاری کیف پول‌های موجود
        this.loadExistingWallets();
    }
    /**
     * 🆔 ایجاد کیف پول جدید برای کاربر تلگرام
     */
    async createWalletForUser(telegramId, username) {
        try {
            // بررسی وجود کیف پول قبلی
            const existingWallet = this.userWallets.get(telegramId);
            if (existingWallet && existingWallet.isActive) {
                console.log(`✅ Wallet already exists for user ${telegramId}`);
                return existingWallet;
            }
            // ایجاد keypair جدید
            const keypair = web3_js_1.Keypair.generate();
            const userId = this.generateUserId(telegramId, username);
            // رمزنگاری کلید خصوصی
            const encryptedPrivateKey = this.encryptPrivateKey(keypair.secretKey);
            // ایجاد شی کیف پول
            const userWallet = {
                userId,
                telegramId,
                publicKey: keypair.publicKey.toBase58(),
                encryptedPrivateKey,
                createdAt: new Date(),
                lastUsed: new Date(),
                isActive: true
            };
            // ذخیره در memory
            this.userWallets.set(telegramId, userWallet);
            this.activeKeypairs.set(telegramId, keypair);
            // ذخیره در فایل
            await this.saveWalletToFile(userWallet);
            console.log(`🆕 New wallet created for user ${telegramId}: ${userWallet.publicKey}`);
            return userWallet;
        }
        catch (error) {
            console.error('❌ Error creating wallet:', error);
            throw new Error('Failed to create wallet');
        }
    }
    /**
     * � وارد کردن کیف پول برای کاربر تلگرام
     */
    async importWalletForUser(telegramId, privateKeyInput, username) {
        try {
            // بررسی وجود کیف پول قبلی
            const existingWallet = this.userWallets.get(telegramId);
            if (existingWallet && existingWallet.isActive) {
                throw new Error('User already has an active wallet. Deactivate it first.');
            }
            // تبدیل کلید خصوصی
            let privateKeyBytes;
            try {
                // سعی کنیم به عنوان JSON array
                privateKeyBytes = new Uint8Array(JSON.parse(privateKeyInput));
            }
            catch {
                try {
                    // سعی کنیم به عنوان base58
                    const bs58 = require('bs58');
                    privateKeyBytes = bs58.decode(privateKeyInput);
                }
                catch {
                    throw new Error('Invalid private key format. Use JSON array or base58 string.');
                }
            }
            // ایجاد keypair از کلید خصوصی
            const keypair = web3_js_1.Keypair.fromSecretKey(privateKeyBytes);
            const userId = this.generateUserId(telegramId, username);
            // رمزنگاری کلید خصوصی
            const encryptedPrivateKey = this.encryptPrivateKey(privateKeyBytes);
            // ایجاد شی کیف پول
            const userWallet = {
                userId,
                telegramId,
                publicKey: keypair.publicKey.toBase58(),
                encryptedPrivateKey,
                createdAt: new Date(),
                lastUsed: new Date(),
                isActive: true
            };
            // ذخیره در memory
            this.userWallets.set(telegramId, userWallet);
            this.activeKeypairs.set(telegramId, keypair);
            // ذخیره در فایل
            await this.saveWalletToFile(userWallet);
            console.log(`📥 Wallet imported for user ${telegramId}: ${userWallet.publicKey}`);
            return userWallet;
        }
        catch (error) {
            console.error('❌ Error importing wallet:', error);
            throw error;
        }
    }
    /**
     * �🔑 دریافت کیف پول کاربر
     */
    getUserWallet(telegramId) {
        const wallet = this.userWallets.get(telegramId);
        if (wallet && wallet.isActive) {
            // بروزرسانی زمان استفاده
            wallet.lastUsed = new Date();
            return wallet;
        }
        return null;
    }
    /**
     * 🗝️ دریافت Keypair برای معاملات
     */
    getUserKeypair(telegramId) {
        const keypair = this.activeKeypairs.get(telegramId);
        if (keypair) {
            // بروزرسانی زمان استفاده
            const wallet = this.userWallets.get(telegramId);
            if (wallet) {
                wallet.lastUsed = new Date();
            }
            return keypair;
        }
        // اگر در memory نیست، سعی کن از فایل بارگذاری کن
        const wallet = this.userWallets.get(telegramId);
        if (wallet && wallet.isActive) {
            try {
                const decryptedKey = this.decryptPrivateKey(wallet.encryptedPrivateKey);
                const keypair = web3_js_1.Keypair.fromSecretKey(decryptedKey);
                this.activeKeypairs.set(telegramId, keypair);
                return keypair;
            }
            catch (error) {
                console.error(`❌ Error decrypting wallet for user ${telegramId}:`, error);
            }
        }
        return null;
    }
    /**
     * 📤 استخراج کلید خصوصی برای کاربر
     */
    async exportPrivateKey(telegramId, requestId) {
        const wallet = this.userWallets.get(telegramId);
        if (!wallet || !wallet.isActive) {
            return null;
        }
        try {
            // رمزگشایی کلید خصوصی
            const decryptedKey = this.decryptPrivateKey(wallet.encryptedPrivateKey);
            const privateKeyBase58 = bs58_1.default.encode(decryptedKey);
            // ایجاد export object
            const exportData = {
                publicKey: wallet.publicKey,
                privateKey: privateKeyBase58,
                createdAt: wallet.createdAt.toISOString(),
                warning: "⚠️ هرگز کلید خصوصی خود را با دیگران به اشتراک نگذارید!"
            };
            // لاگ‌گذاری برای امنیت
            console.warn(`🚨 PRIVATE KEY EXPORTED - User: ${telegramId}, Request: ${requestId}, Time: ${new Date().toISOString()}`);
            // ثبت در فایل audit
            await this.logPrivateKeyExport(telegramId, requestId);
            return exportData;
        }
        catch (error) {
            console.error(`❌ Error exporting private key for user ${telegramId}:`, error);
            return null;
        }
    }
    /**
     * 🔒 رمزنگاری کلید خصوصی
     */
    encryptPrivateKey(privateKey) {
        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipheriv(this.ENCRYPTION_ALGORITHM, this.MASTER_KEY, iv);
        const encrypted = Buffer.concat([
            cipher.update(Buffer.from(privateKey)),
            cipher.final()
        ]);
        // ترکیب IV + EncryptedData
        const combined = Buffer.concat([iv, encrypted]);
        return combined.toString('base64');
    }
    /**
     * 🔓 رمزگشایی کلید خصوصی
     */
    decryptPrivateKey(encryptedData) {
        const combined = Buffer.from(encryptedData, 'base64');
        const iv = combined.subarray(0, 16);
        const encrypted = combined.subarray(16);
        const decipher = crypto.createDecipheriv(this.ENCRYPTION_ALGORITHM, this.MASTER_KEY, iv);
        const decrypted = Buffer.concat([
            decipher.update(encrypted),
            decipher.final()
        ]);
        return new Uint8Array(decrypted);
    }
    /**
     * 📁 ذخیره کیف پول در فایل
     */
    async saveWalletToFile(wallet) {
        const filePath = path.join(this.WALLETS_DIR, `user_${wallet.telegramId}.json`);
        const walletData = {
            ...wallet,
            createdAt: wallet.createdAt.toISOString(),
            lastUsed: wallet.lastUsed.toISOString()
        };
        await fs.promises.writeFile(filePath, JSON.stringify(walletData, null, 2), 'utf8');
    }
    /**
     * 📂 بارگذاری کیف پول‌های موجود
     */
    loadExistingWallets() {
        try {
            if (!fs.existsSync(this.WALLETS_DIR)) {
                return;
            }
            const files = fs.readdirSync(this.WALLETS_DIR);
            let loadedCount = 0;
            for (const file of files) {
                if (file.startsWith('user_') && file.endsWith('.json')) {
                    try {
                        const filePath = path.join(this.WALLETS_DIR, file);
                        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
                        const wallet = {
                            ...data,
                            createdAt: new Date(data.createdAt),
                            lastUsed: new Date(data.lastUsed)
                        };
                        if (wallet.isActive) {
                            this.userWallets.set(wallet.telegramId, wallet);
                            loadedCount++;
                        }
                    }
                    catch (error) {
                        console.warn(`⚠️ Error loading wallet file ${file}:`, error);
                    }
                }
            }
            console.log(`📂 Loaded ${loadedCount} existing wallets`);
        }
        catch (error) {
            console.error('❌ Error loading existing wallets:', error);
        }
    }
    /**
     * 📁 اطمینان از وجود دایرکتوری data
     */
    ensureDataDirectory() {
        if (!fs.existsSync('./data')) {
            fs.mkdirSync('./data', { recursive: true });
        }
        if (!fs.existsSync(this.WALLETS_DIR)) {
            fs.mkdirSync(this.WALLETS_DIR, { recursive: true });
        }
    }
    /**
     * 🆔 ایجاد شناسه کاربر یکتا
     */
    generateUserId(telegramId, username) {
        const timestamp = Date.now();
        const random = crypto.randomBytes(4).toString('hex');
        return `user_${telegramId}_${timestamp}_${random}`;
    }
    /**
     * 📝 ثبت export کلید خصوصی
     */
    async logPrivateKeyExport(telegramId, requestId) {
        const logEntry = {
            telegramId,
            requestId,
            timestamp: new Date().toISOString(),
            action: 'PRIVATE_KEY_EXPORT'
        };
        const logPath = path.join('./data', 'audit.log');
        const logLine = JSON.stringify(logEntry) + '\n';
        await fs.promises.appendFile(logPath, logLine, 'utf8');
    }
    /**
     * 📊 آمار کیف پول‌ها
     */
    getWalletStats() {
        const activeWallets = Array.from(this.userWallets.values()).filter(w => w.isActive).length;
        return {
            totalWallets: this.userWallets.size,
            activeWallets,
            loadedInMemory: this.activeKeypairs.size
        };
    }
    /**
     * 🧹 پاکسازی کیف پول‌های غیرفعال از memory
     */
    cleanupInactiveWallets(inactiveThresholdHours = 24) {
        const threshold = new Date(Date.now() - inactiveThresholdHours * 60 * 60 * 1000);
        let cleanedCount = 0;
        for (const [telegramId, wallet] of this.userWallets.entries()) {
            if (wallet.lastUsed < threshold && this.activeKeypairs.has(telegramId)) {
                this.activeKeypairs.delete(telegramId);
                cleanedCount++;
            }
        }
        console.log(`🧹 Cleaned ${cleanedCount} inactive wallets from memory`);
        return cleanedCount;
    }
    /**
     * 🔒 غیرفعال کردن کیف پول کاربر
     */
    async deactivateWallet(telegramId) {
        const wallet = this.userWallets.get(telegramId);
        if (!wallet) {
            return false;
        }
        wallet.isActive = false;
        this.activeKeypairs.delete(telegramId);
        await this.saveWalletToFile(wallet);
        console.log(`🔒 Wallet deactivated for user ${telegramId}`);
        return true;
    }
    /**
     * 🎯 تولید کیف پول برای تلگرام با Mnemonic
     */
    async generateWalletForTelegram(telegramId, username) {
        try {
            // ایجاد کیف پول جدید
            const wallet = await this.createWalletForUser(telegramId, username);
            // دریافت کلید خصوصی
            const exportData = await this.exportPrivateKey(telegramId, `telegram_generate_${Date.now()}`);
            if (!exportData) {
                throw new Error('Failed to export private key');
            }
            // تولید mnemonic phrase ساده (برای Demo)
            const mnemonic = this.generateMnemonic();
            // نکات امنیتی
            const securityTips = [
                "🔐 هرگز کلید خصوصی خود را با کسی به اشتراک نگذارید",
                "💾 کلید خصوصی را در جای امن نگهداری کنید",
                "⚠️ اگر کلید خصوصی شما به دست دیگران برسد، پول‌های شما در خطر است",
                "🔄 همیشه backup تهیه کنید",
                "🚫 هرگز در پیام‌های تلگرام کلید خصوصی ارسال نکنید"
            ];
            return {
                wallet,
                privateKey: exportData.privateKey,
                mnemonic,
                securityTips
            };
        }
        catch (error) {
            console.error(`❌ Error generating wallet for Telegram user ${telegramId}:`, error);
            throw error;
        }
    }
    /**
     * 📝 تولید Mnemonic Phrase (Demo)
     */
    generateMnemonic() {
        const words = [
            'abandon', 'ability', 'able', 'about', 'above', 'absent', 'absorb', 'abstract',
            'absurd', 'abuse', 'access', 'accident', 'account', 'accuse', 'achieve', 'acid',
            'acoustic', 'acquire', 'across', 'act', 'action', 'actor', 'actress', 'actual',
            'adapt', 'add', 'addict', 'address', 'adjust', 'admit', 'adult', 'advance'
        ];
        // انتخاب 12 کلمه تصادفی
        const selectedWords = [];
        for (let i = 0; i < 12; i++) {
            const randomIndex = Math.floor(Math.random() * words.length);
            selectedWords.push(words[randomIndex]);
        }
        return selectedWords.join(' ');
    }
    /**
     * 📊 گزارش کامل کیف پول برای کاربر تلگرام
     */
    async getTelegramWalletInfo(telegramId) {
        const wallet = this.userWallets.get(telegramId);
        if (!wallet || !wallet.isActive) {
            return {
                hasWallet: false,
                canExportKey: false
            };
        }
        return {
            hasWallet: true,
            publicKey: wallet.publicKey,
            lastUsed: wallet.lastUsed.toLocaleString(),
            canExportKey: true
        };
    }
}
exports.WalletManager = WalletManager;
//# sourceMappingURL=wallet-manager.js.map