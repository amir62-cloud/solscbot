import { Keypair } from '@solana/web3.js';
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
export declare class WalletManager {
    private readonly ENCRYPTION_ALGORITHM;
    private readonly KEY_DERIVATION_SALT;
    private readonly WALLETS_DIR;
    private readonly MASTER_KEY;
    private userWallets;
    private activeKeypairs;
    constructor(masterPassword: string);
    /**
     * 🆔 ایجاد کیف پول جدید برای کاربر تلگرام
     */
    createWalletForUser(telegramId: number, username?: string): Promise<UserWallet>;
    /**
     * � وارد کردن کیف پول برای کاربر تلگرام
     */
    importWalletForUser(telegramId: number, privateKeyInput: string, username?: string): Promise<UserWallet>;
    /**
     * �🔑 دریافت کیف پول کاربر
     */
    getUserWallet(telegramId: number): UserWallet | null;
    /**
     * 🗝️ دریافت Keypair برای معاملات
     */
    getUserKeypair(telegramId: number): Keypair | null;
    /**
     * 📤 استخراج کلید خصوصی برای کاربر
     */
    exportPrivateKey(telegramId: number, requestId: string): Promise<WalletExport | null>;
    /**
     * 🔒 رمزنگاری کلید خصوصی
     */
    private encryptPrivateKey;
    /**
     * 🔓 رمزگشایی کلید خصوصی
     */
    private decryptPrivateKey;
    /**
     * 📁 ذخیره کیف پول در فایل
     */
    private saveWalletToFile;
    /**
     * 📂 بارگذاری کیف پول‌های موجود
     */
    private loadExistingWallets;
    /**
     * 📁 اطمینان از وجود دایرکتوری data
     */
    private ensureDataDirectory;
    /**
     * 🆔 ایجاد شناسه کاربر یکتا
     */
    private generateUserId;
    /**
     * 📝 ثبت export کلید خصوصی
     */
    private logPrivateKeyExport;
    /**
     * 📊 آمار کیف پول‌ها
     */
    getWalletStats(): {
        totalWallets: number;
        activeWallets: number;
        loadedInMemory: number;
    };
    /**
     * 🧹 پاکسازی کیف پول‌های غیرفعال از memory
     */
    cleanupInactiveWallets(inactiveThresholdHours?: number): number;
    /**
     * 🔒 غیرفعال کردن کیف پول کاربر
     */
    deactivateWallet(telegramId: number): Promise<boolean>;
    /**
     * 🎯 تولید کیف پول برای تلگرام با Mnemonic
     */
    generateWalletForTelegram(telegramId: number, username?: string): Promise<{
        wallet: UserWallet;
        privateKey: string;
        mnemonic: string;
        securityTips: string[];
    }>;
    /**
     * 📝 تولید Mnemonic Phrase (Demo)
     */
    private generateMnemonic;
    /**
     * 📊 گزارش کامل کیف پول برای کاربر تلگرام
     */
    getTelegramWalletInfo(telegramId: number): Promise<{
        hasWallet: boolean;
        publicKey?: string;
        balance?: string;
        lastUsed?: string;
        canExportKey: boolean;
    }>;
}
