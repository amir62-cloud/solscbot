/**
 * 📚 Token History Manager
 * ⚡ مدیریت تاریخچه توکن‌های خریداری شده
 * 🚫 جلوگیری از خرید مجدد توکن‌های قبلی
 */
interface TokenHistoryEntry {
    tokenAddress: string;
    buyTime: Date;
    sellTime?: Date;
    status: 'bought' | 'sold' | 'failed';
    profit?: number;
    reason?: string;
}
interface TokenHistoryStats {
    totalTokens: number;
    uniqueTokens: number;
    successfulTrades: number;
    failedTrades: number;
    totalProfit: number;
    averageHoldTime: number;
}
export declare class TokenHistoryManager {
    private static instance;
    private tokenHistory;
    private maxHistorySize;
    private constructor();
    /**
     * 🏢 Singleton pattern
     */
    static getInstance(): TokenHistoryManager;
    /**
     * ✅ اضافه کردن توکن جدید به تاریخچه
     */
    addToken(tokenAddress: string, status?: 'bought' | 'failed', reason?: string): void;
    /**
     * 💰 به‌روزرسانی وضعیت فروش توکن
     */
    updateTokenSold(tokenAddress: string, profit: number, reason: string): void;
    /**
     * ❌ به‌روزرسانی وضعیت شکست توکن
     */
    updateTokenFailed(tokenAddress: string, reason: string): void;
    /**
     * 🔍 بررسی اینکه توکن قبلاً خریداری شده یا نه
     */
    hasTokenBeenTraded(tokenAddress: string): boolean;
    /**
     * 📊 دریافت تاریخچه توکن مشخص
     */
    getTokenHistory(tokenAddress: string): TokenHistoryEntry | null;
    /**
     * 📋 دریافت آمار کلی
     */
    getStats(): TokenHistoryStats;
    /**
     * 📋 دریافت لیست توکن‌های اخیر
     */
    getRecentTokens(limit?: number): TokenHistoryEntry[];
    /**
     * 🧹 پاک‌سازی ورودی‌های قدیمی
     */
    private cleanupOldEntries;
    /**
     * 🗑️ پاک کردن کل تاریخچه
     */
    clearHistory(): void;
    /**
     * 📄 دریافت گزارش کامل
     */
    getDetailedReport(): string;
}
export declare const tokenHistory: TokenHistoryManager;
export {};
