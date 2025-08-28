import { Keypair } from '@solana/web3.js';
/**
 * 🏦 WalletManager - نسخه ساده، سریع و امن
 * این کلاس مسئولیت بارگذاری Keypair ها از متغیرهای محیطی را بر عهده دارد.
 * این کلاس دیگر Singleton نیست تا استفاده از آن ساده‌تر باشد.
 */
export declare class WalletManager {
    private keypairs;
    constructor();
    /**
     * 🔑 بارگذاری ولت‌ها از متغیرهای محیطی (.env)
     * این متد به دنبال متغیرهایی با فرمت PRIVATE_KEY_1, PRIVATE_KEY_2 و همچنین SOLANA_PRIVATE_KEY می‌گردد.
     */
    private loadWalletsFromEnv;
    /**
     * 🎯 دریافت تمام Keypair های فعال
     * این متد اصلی‌ترین سرویس این کلاس به بقیه برنامه است.
     * @returns {Keypair[]} آرایه‌ای از Keypair های بارگذاری شده.
     */
    getKeypairs(): Keypair[];
    /**
     * 📋 بررسی اینکه آیا ولتی برای کار وجود دارد یا خیر
     */
    hasWallets(): boolean;
    /**
     * 🔍 بررسی اینکه آیا رشته داده شده در فرمت Base64 است یا خیر
     * @param str رشته ورودی برای بررسی
     * @returns true اگر رشته Base64 باشد، در غیر این صورت false
     */
    private isBase64;
}
