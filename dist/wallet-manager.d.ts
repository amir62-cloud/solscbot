import { Keypair, Transaction } from '@solana/web3.js';
/**
 * 🔐 اینترفیس SignatureProvider برای ایزوله کردن امضای تراکنش
 */
export interface SignatureProvider {
    publicKey: string;
    signTransaction(transaction: Transaction): Promise<Transaction>;
}
/**
 * 🏦 WalletManager - مدیر امن و موازی کیف پول‌ها
 * Singleton class برای مدیریت چندین ولت به صورت همزمان
 */
export declare class WalletManager {
    private static instance;
    private wallets;
    private globalPassword;
    /**
     * Constructor خصوصی برای الگوی Singleton
     */
    private constructor();
    /**
     * دریافت نمونه واحد WalletManager (Singleton Pattern)
     */
    static getInstance(): WalletManager;
    /**
     * تنظیم پسورد سراسری برای رمزگشایی ولت‌ها
     */
    setGlobalPassword(password: string): void;
    /**
     * 💼 اضافه کردن ولت جدید با کلید خصوصی رمزنگاری شده
     */
    addWallet(encryptedPrivateKey: string, password: string): Promise<string>;
    /**
     * 🔑 دریافت SignatureProvider برای یک ولت خاص
     */
    getSignatureProvider(publicKey: string): SignatureProvider | null;
    /**
     * 📋 دریافت لیست ولت‌های موجود
     */
    getAvailableWallets(): string[];
    /**
     * 🔐 رمزنگاری امن کلید خصوصی با AES-256-GCM
     */
    static encryptPrivateKey(privateKeyBytes: Uint8Array, password: string): Promise<string>;
    /**
     * 🔓 رمزگشایی امن کلید خصوصی با AES-256-GCM (استفاده داخلی)
     */
    private decryptPrivateKey;
    /**
     * ✍️ امضای امن و اتمی تراکنش (استفاده داخلی)
     */
    private signTransactionSafely;
    /**
     * 📊 دریافت آمار عملکرد ولت‌ها
     */
    getWalletStats(): {
        [publicKey: string]: {
            lastUsedTimestamp: number;
        };
    };
    /**
     * 🎯 دریافت تمام SignatureProvider های فعال برای استفاده همزمان
     */
    getAllSignatureProviders(): SignatureProvider[];
    /**
     * 🔑 دریافت تمام Keypair های فعال برای استفاده در BotManager
     * این متد کلیدی ترین سرویس WalletManager به BotManager است
     */
    getKeypairs(): Promise<Keypair[]>;
}
