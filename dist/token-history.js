"use strict";
/**
 * 📚 Token History Manager
 * ⚡ مدیریت تاریخچه توکن‌های خریداری شده
 * 🚫 جلوگیری از خرید مجدد توکن‌های قبلی
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.tokenHistory = exports.TokenHistoryManager = void 0;
class TokenHistoryManager {
    constructor() {
        this.tokenHistory = new Map();
        this.maxHistorySize = 10000; // حداکثر 10000 توکن در تاریخچه
    }
    /**
     * 🏢 Singleton pattern
     */
    static getInstance() {
        if (!TokenHistoryManager.instance) {
            TokenHistoryManager.instance = new TokenHistoryManager();
        }
        return TokenHistoryManager.instance;
    }
    /**
     * ✅ اضافه کردن توکن جدید به تاریخچه
     */
    addToken(tokenAddress, status = 'bought', reason) {
        const entry = {
            tokenAddress,
            buyTime: new Date(),
            status,
            reason
        };
        this.tokenHistory.set(tokenAddress, entry);
        // مدیریت حافظه - حذف قدیمی‌ترین توکن‌ها اگر تعداد زیاد شد
        if (this.tokenHistory.size > this.maxHistorySize) {
            this.cleanupOldEntries();
        }
        console.log(`📚 Token added to history: ${tokenAddress} (${status})`);
    }
    /**
     * 💰 به‌روزرسانی وضعیت فروش توکن
     */
    updateTokenSold(tokenAddress, profit, reason) {
        const entry = this.tokenHistory.get(tokenAddress);
        if (entry) {
            entry.sellTime = new Date();
            entry.status = 'sold';
            entry.profit = profit;
            entry.reason = reason;
            console.log(`💰 Token sold updated: ${tokenAddress} (profit: ${profit}, reason: ${reason})`);
        }
    }
    /**
     * ❌ به‌روزرسانی وضعیت شکست توکن
     */
    updateTokenFailed(tokenAddress, reason) {
        const entry = this.tokenHistory.get(tokenAddress);
        if (entry) {
            entry.status = 'failed';
            entry.reason = reason;
            console.log(`❌ Token failed updated: ${tokenAddress} (reason: ${reason})`);
        }
    }
    /**
     * 🔍 بررسی اینکه توکن قبلاً خریداری شده یا نه
     */
    hasTokenBeenTraded(tokenAddress) {
        const exists = this.tokenHistory.has(tokenAddress);
        if (exists) {
            const entry = this.tokenHistory.get(tokenAddress);
            console.log(`🚫 Token ${tokenAddress} already traded (${entry.status} at ${entry.buyTime.toISOString()})`);
        }
        return exists;
    }
    /**
     * 📊 دریافت تاریخچه توکن مشخص
     */
    getTokenHistory(tokenAddress) {
        return this.tokenHistory.get(tokenAddress) || null;
    }
    /**
     * 📋 دریافت آمار کلی
     */
    getStats() {
        const entries = Array.from(this.tokenHistory.values());
        const successfulTrades = entries.filter(e => e.status === 'sold').length;
        const failedTrades = entries.filter(e => e.status === 'failed').length;
        const totalProfit = entries
            .filter(e => e.profit !== undefined)
            .reduce((sum, e) => sum + (e.profit || 0), 0);
        // محاسبه میانگین زمان نگهداری
        const soldTrades = entries.filter(e => e.status === 'sold' && e.sellTime);
        const averageHoldTime = soldTrades.length > 0
            ? soldTrades.reduce((sum, e) => {
                const holdTime = e.sellTime.getTime() - e.buyTime.getTime();
                return sum + holdTime;
            }, 0) / soldTrades.length / 1000 // تبدیل به ثانیه
            : 0;
        return {
            totalTokens: entries.length,
            uniqueTokens: this.tokenHistory.size,
            successfulTrades,
            failedTrades,
            totalProfit,
            averageHoldTime
        };
    }
    /**
     * 📋 دریافت لیست توکن‌های اخیر
     */
    getRecentTokens(limit = 50) {
        const entries = Array.from(this.tokenHistory.values());
        return entries
            .sort((a, b) => b.buyTime.getTime() - a.buyTime.getTime())
            .slice(0, limit);
    }
    /**
     * 🧹 پاک‌سازی ورودی‌های قدیمی
     */
    cleanupOldEntries() {
        const entries = Array.from(this.tokenHistory.entries());
        const sortedEntries = entries.sort((a, b) => a[1].buyTime.getTime() - b[1].buyTime.getTime());
        // حذف 20% قدیمی‌ترین ورودی‌ها
        const toRemove = Math.floor(entries.length * 0.2);
        for (let i = 0; i < toRemove; i++) {
            this.tokenHistory.delete(sortedEntries[i][0]);
        }
        console.log(`🧹 Cleaned up ${toRemove} old token entries from history`);
    }
    /**
     * 🗑️ پاک کردن کل تاریخچه
     */
    clearHistory() {
        this.tokenHistory.clear();
        console.log('🗑️ Token history cleared');
    }
    /**
     * 📄 دریافت گزارش کامل
     */
    getDetailedReport() {
        const stats = this.getStats();
        const recentTokens = this.getRecentTokens(10);
        let report = '\n============================================================\n';
        report += '📚 TOKEN HISTORY REPORT\n';
        report += '============================================================\n\n';
        report += '📊 GENERAL STATS:\n';
        report += `├─ Total Tokens: ${stats.totalTokens}\n`;
        report += `├─ Unique Tokens: ${stats.uniqueTokens}\n`;
        report += `├─ Successful Trades: ${stats.successfulTrades}\n`;
        report += `├─ Failed Trades: ${stats.failedTrades}\n`;
        report += `├─ Success Rate: ${stats.totalTokens > 0 ? ((stats.successfulTrades / stats.totalTokens) * 100).toFixed(1) : 0}%\n`;
        report += `├─ Total Profit: ${stats.totalProfit.toFixed(4)} SOL\n`;
        report += `└─ Average Hold Time: ${(stats.averageHoldTime / 60).toFixed(1)} minutes\n\n`;
        if (recentTokens.length > 0) {
            report += '📋 RECENT TOKENS (Last 10):\n';
            recentTokens.forEach((token, index) => {
                const profit = token.profit ? `${token.profit.toFixed(4)} SOL` : 'N/A';
                const holdTime = token.sellTime
                    ? `${Math.round((token.sellTime.getTime() - token.buyTime.getTime()) / 1000)}s`
                    : 'N/A';
                report += `${index + 1}. ${token.tokenAddress.slice(0, 8)}... | ${token.status} | ${profit} | ${holdTime}\n`;
            });
        }
        report += '\n============================================================\n';
        return report;
    }
}
exports.TokenHistoryManager = TokenHistoryManager;
TokenHistoryManager.instance = null;
// Export singleton instance
exports.tokenHistory = TokenHistoryManager.getInstance();
//# sourceMappingURL=token-history.js.map