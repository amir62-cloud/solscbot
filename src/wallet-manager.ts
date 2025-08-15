import { Keypair, PublicKey } from '@solana/web3.js';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import bs58 from 'bs58';

/**
 * 🔐 مدیریت کیف پول چند کاربره با رمزنگاری
 * Multi-User Wallet Management with Encryption
 */

export interface UserWallet {
    userId: string;
    telegramId: number;
    publicKey: string;
    encryptedPrivateKey: string;
    createdAt: Date;
    lastUsed: Date;
    isActive: boolean;
}

export interface WalletExport {
    publicKey: string;
    privateKey: string;
    mnemonic?: string;
    createdAt: string;
    warning: string;
}

export class WalletManager {
    private readonly ENCRYPTION_ALGORITHM = 'aes-256-gcm';
    private readonly KEY_DERIVATION_SALT = 'pumpfun_sniper_salt_2025';
    private readonly WALLETS_DIR = './data/wallets';
    private readonly MASTER_KEY: Buffer;
    
    private userWallets = new Map<number, UserWallet>();
    private activeKeypairs = new Map<number, Keypair>();

    constructor(masterPassword: string) {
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
    async createWalletForUser(telegramId: number, username?: string): Promise<UserWallet> {
        try {
            // بررسی وجود کیف پول قبلی
            const existingWallet = this.userWallets.get(telegramId);
            if (existingWallet && existingWallet.isActive) {
                console.log(`✅ Wallet already exists for user ${telegramId}`);
                return existingWallet;
            }

            // ایجاد keypair جدید
            const keypair = Keypair.generate();
            const userId = this.generateUserId(telegramId, username);

            // رمزنگاری کلید خصوصی
            const encryptedPrivateKey = this.encryptPrivateKey(keypair.secretKey);

            // ایجاد شی کیف پول
            const userWallet: UserWallet = {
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

        } catch (error) {
            console.error('❌ Error creating wallet:', error);
            throw new Error('Failed to create wallet');
        }
    }

    /**
     * � وارد کردن کیف پول برای کاربر تلگرام
     */
    async importWalletForUser(telegramId: number, privateKeyInput: string, username?: string): Promise<UserWallet> {
        try {
            // بررسی وجود کیف پول قبلی
            const existingWallet = this.userWallets.get(telegramId);
            if (existingWallet && existingWallet.isActive) {
                throw new Error('User already has an active wallet. Deactivate it first.');
            }

            // تبدیل کلید خصوصی
            let privateKeyBytes: Uint8Array;
            
            try {
                // سعی کنیم به عنوان JSON array
                privateKeyBytes = new Uint8Array(JSON.parse(privateKeyInput));
            } catch {
                try {
                    // سعی کنیم به عنوان base58
                    const bs58 = require('bs58');
                    privateKeyBytes = bs58.decode(privateKeyInput);
                } catch {
                    throw new Error('Invalid private key format. Use JSON array or base58 string.');
                }
            }

            // ایجاد keypair از کلید خصوصی
            const keypair = Keypair.fromSecretKey(privateKeyBytes);
            const userId = this.generateUserId(telegramId, username);

            // رمزنگاری کلید خصوصی
            const encryptedPrivateKey = this.encryptPrivateKey(privateKeyBytes);

            // ایجاد شی کیف پول
            const userWallet: UserWallet = {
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

        } catch (error) {
            console.error('❌ Error importing wallet:', error);
            throw error;
        }
    }

    /**
     * �🔑 دریافت کیف پول کاربر
     */
    getUserWallet(telegramId: number): UserWallet | null {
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
    getUserKeypair(telegramId: number): Keypair | null {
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
                const keypair = Keypair.fromSecretKey(decryptedKey);
                this.activeKeypairs.set(telegramId, keypair);
                return keypair;
            } catch (error) {
                console.error(`❌ Error decrypting wallet for user ${telegramId}:`, error);
            }
        }

        return null;
    }

    /**
     * 📤 استخراج کلید خصوصی برای کاربر
     */
    async exportPrivateKey(telegramId: number, requestId: string): Promise<WalletExport | null> {
        const wallet = this.userWallets.get(telegramId);
        if (!wallet || !wallet.isActive) {
            return null;
        }

        try {
            // رمزگشایی کلید خصوصی
            const decryptedKey = this.decryptPrivateKey(wallet.encryptedPrivateKey);
            const privateKeyBase58 = bs58.encode(decryptedKey);

            // ایجاد export object
            const exportData: WalletExport = {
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

        } catch (error) {
            console.error(`❌ Error exporting private key for user ${telegramId}:`, error);
            return null;
        }
    }

    /**
     * 🔒 رمزنگاری کلید خصوصی
     */
    private encryptPrivateKey(privateKey: Uint8Array): string {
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
    private decryptPrivateKey(encryptedData: string): Uint8Array {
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
    private async saveWalletToFile(wallet: UserWallet): Promise<void> {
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
    private loadExistingWallets(): void {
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
                        
                        const wallet: UserWallet = {
                            ...data,
                            createdAt: new Date(data.createdAt),
                            lastUsed: new Date(data.lastUsed)
                        };

                        if (wallet.isActive) {
                            this.userWallets.set(wallet.telegramId, wallet);
                            loadedCount++;
                        }
                    } catch (error) {
                        console.warn(`⚠️ Error loading wallet file ${file}:`, error);
                    }
                }
            }

            console.log(`📂 Loaded ${loadedCount} existing wallets`);
        } catch (error) {
            console.error('❌ Error loading existing wallets:', error);
        }
    }

    /**
     * 📁 اطمینان از وجود دایرکتوری data
     */
    private ensureDataDirectory(): void {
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
    private generateUserId(telegramId: number, username?: string): string {
        const timestamp = Date.now();
        const random = crypto.randomBytes(4).toString('hex');
        return `user_${telegramId}_${timestamp}_${random}`;
    }

    /**
     * 📝 ثبت export کلید خصوصی
     */
    private async logPrivateKeyExport(telegramId: number, requestId: string): Promise<void> {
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
    getWalletStats(): {
        totalWallets: number;
        activeWallets: number;
        loadedInMemory: number;
    } {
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
    cleanupInactiveWallets(inactiveThresholdHours: number = 24): number {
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
    async deactivateWallet(telegramId: number): Promise<boolean> {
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
    async generateWalletForTelegram(telegramId: number, username?: string): Promise<{
        wallet: UserWallet;
        privateKey: string;
        mnemonic: string;
        securityTips: string[];
    }> {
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

        } catch (error) {
            console.error(`❌ Error generating wallet for Telegram user ${telegramId}:`, error);
            throw error;
        }
    }

    /**
     * 📝 تولید Mnemonic Phrase (Demo)
     */
    private generateMnemonic(): string {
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
    async getTelegramWalletInfo(telegramId: number): Promise<{
        hasWallet: boolean;
        publicKey?: string;
        balance?: string;
        lastUsed?: string;
        canExportKey: boolean;
    }> {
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
