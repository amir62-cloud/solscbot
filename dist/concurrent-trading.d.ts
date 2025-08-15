/**
 * 🚀 Concurrent Trading Manager
 * ⚡ پردازش موازی چندین توکن همزمان
 * 📊 مدیریت 25 توکن در دقیقه (هر 3 ثانیه یک توکن)
 */
import { Keypair } from '@solana/web3.js';
import { BotManager } from './bot-manager';
interface ConcurrentTrade {
    id: string;
    tokenAddress: string;
    userKeypair: Keypair;
    userId: number;
    amount: number;
    status: 'pending' | 'buying' | 'monitoring' | 'selling' | 'completed' | 'failed';
    startTime: Date;
    buyTime?: Date;
    sellTime?: Date;
    profitTarget: number;
    stopLoss: number;
    slippage: number;
    currentPrice?: number;
    buyPrice?: number;
    sellPrice?: number;
    profit?: number;
    retryCount: number;
    autoSellTimer?: NodeJS.Timeout;
    monitoringActive: boolean;
}
interface ConcurrentStats {
    totalTrades: number;
    activeTrades: number;
    completedTrades: number;
    failedTrades: number;
    totalProfit: number;
    averageTradeTime: number;
    successRate: number;
    tradesPerMinute: number;
}
export { ConcurrentTrade, ConcurrentStats };
export declare class ConcurrentTradingManager {
    private activeTrades;
    private tradeHistory;
    private botManager;
    private maxConcurrentTrades;
    private tradeQueue;
    private isProcessing;
    private processingInterval;
    private monitoringInterval;
    private stats;
    constructor(botManager: BotManager, maxConcurrentTrades?: number);
    /**
     * 🚀 شروع مدیریت معاملات موازی
     */
    start(): void;
    /**
     * 🛑 توقف مدیریت معاملات موازی
     */
    stop(): void;
    /**
     * ➕ اضافه کردن معامله جدید به صف
     */
    addTrade(tokenAddress: string, userKeypair: Keypair, userId: number, amount: number, profitTarget?: number, stopLoss?: number): string;
    /**
     * 🔄 پردازش صف معاملات
     */
    private processTradeQueue;
    /**
     * 💰 اجرای معامله موازی
     */
    private executeTrade;
    /**
     * � هندل خرید ناموفق
     */
    private handleBuyFailure;
    /**
     * 🚨 هندل خطای عمومی خرید - ساده و مستقیم
     */
    private handleBuyError;
    /**
     * �👁️ نظارت بر معامله برای فروش
     */
    private monitorTradeForSell;
    /**
     * 🔍 بررسی شرایط فروش
     */
    private checkSellConditions;
    /**
     * 📊 محاسبه سود
     */
    private calculateProfit;
    /**
     * 📝 تشخیص دلیل فروش
     */
    private getSellReason;
    /**
     * ✅ تکمیل معامله
     */
    private completeTrade;
    /**
     * 👁️ نظارت بر معاملات فعال
     */
    private monitorActiveTrades;
    /**
     * 📊 بروزرسانی آمار
     */
    private updateStats;
    /**
     * 🔍 پیدا کردن معامله موجود برای توکن و کاربر مشخص
     */
    private findExistingTrade;
    /**
     * 🆔 تولید شناسه معامله
     */
    private generateTradeId;
    /**
     * 📊 دریافت آمار
     */
    getStats(): ConcurrentStats;
    /**
     * 📋 دریافت معاملات فعال
     */
    getActiveTrades(): ConcurrentTrade[];
    /**
     * 📋 دریافت تاریخچه معاملات
     */
    getTradeHistory(limit?: number): ConcurrentTrade[];
    /**
     * 🔍 جستجوی معامله
     */
    getTrade(tradeId: string): ConcurrentTrade | null;
    /**
     * ❌ لغو معامله
     */
    cancelTrade(tradeId: string): boolean;
    /**
     * 🧹 پاکسازی تاریخچه قدیمی
     */
    cleanup(): void;
    /**
     * 📚 دریافت گزارش تاریخچه توکن‌ها
     */
    getTokenHistoryReport(): string;
    /**
     * 💰 دریافت گزارش ATA Recovery
     */
    getATARecoveryReport(): string;
    /**
     * 🔑 تولید آدرس ATA
     */
    private generateATAAddress;
    /**
     * 🕐 شروع Timer برای Auto-Sell
     */
    private startAutoSellTimer;
    /**
     * 🛑 متوقف کردن نظارت قیمت
     */
    private stopPriceMonitoring;
    /**
     * 💸 فروش اجباری معامله
     */
    private forceSellTrade;
}
