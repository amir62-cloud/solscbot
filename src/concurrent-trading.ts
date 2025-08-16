/**
 * 🚀 Concurrent Trading Manager
 * ⚡ پردازش موازی چندین توکن همزمان
 * 📊 مدیریت 25 توکن در دقیقه (هر 3 ثانیه یک توکن)
 */

import { Keypair, Connection, PublicKey } from '@solana/web3.js';
import { BotManager } from './bot-manager';
import { tokenHistory } from './token-history';
import { ataRecoveryManager } from './ata-recovery';
import { errorManager, ErrorType, ErrorSeverity, classifyAndReportError } from './error-manager';
import { CONFIG } from './config';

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
    slippage: number; // اضافه شد برای مدیریت slippage در retry
    currentPrice?: number;
    buyPrice?: number;
    sellPrice?: number;
    profit?: number;
    retryCount: number;
    autoSellTimer?: NodeJS.Timeout; // Timer برای auto-sell
    monitoringActive: boolean; // آیا نظارت قیمت فعال است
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

// Export the interfaces
export { ConcurrentTrade, ConcurrentStats };

export class ConcurrentTradingManager {
    private activeTrades = new Map<string, ConcurrentTrade>();
    private tradeHistory: ConcurrentTrade[] = [];
    private botManager: BotManager;
    private maxConcurrentTrades: number;
    private tradeQueue: ConcurrentTrade[] = [];
    private isProcessing = false;
    private processingInterval: NodeJS.Timeout | null = null;
    private monitoringInterval: NodeJS.Timeout | null = null;
    private stats: ConcurrentStats;

    constructor(botManager: BotManager, maxConcurrentTrades = 25) {
        this.botManager = botManager;
        this.maxConcurrentTrades = maxConcurrentTrades;
        this.stats = {
            totalTrades: 0,
            activeTrades: 0,
            completedTrades: 0,
            failedTrades: 0,
            totalProfit: 0,
            averageTradeTime: 0,
            successRate: 0,
            tradesPerMinute: 0
        };
    }

    /**
     * 🚀 شروع مدیریت معاملات موازی
     */
    start(): void {
        if (this.isProcessing) {
            console.log('⚠️ Concurrent trading manager already running');
            return;
        }

        this.isProcessing = true;
        console.log('🚀 Starting concurrent trading manager...');
        console.log(`📊 Max concurrent trades: ${this.maxConcurrentTrades}`);

        // پردازش صف معاملات هر 3 ثانیه
        this.processingInterval = setInterval(() => {
            this.processTradeQueue();
        }, 3000);

        // نظارت بر معاملات فعال هر 5 ثانیه
        this.monitoringInterval = setInterval(() => {
            this.monitorActiveTrades();
        }, 5000);

        console.log('✅ Concurrent trading manager started');
    }

    /**
     * 🛑 توقف مدیریت معاملات موازی
     */
    stop(): void {
        this.isProcessing = false;

        if (this.processingInterval) {
            clearInterval(this.processingInterval);
            this.processingInterval = null;
        }

        if (this.monitoringInterval) {
            clearInterval(this.monitoringInterval);
            this.monitoringInterval = null;
        }

        // پاک کردن همه timer های auto-sell
        this.activeTrades.forEach(trade => {
            if (trade.autoSellTimer) {
                clearTimeout(trade.autoSellTimer);
                trade.autoSellTimer = undefined;
            }
        });

        console.log('🛑 Concurrent trading manager stopped');
    }

    /**
     * ➕ اضافه کردن معامله جدید به صف
     */
    addTrade(
        tokenAddress: string,
        userKeypair: Keypair,
        userId: number,
        amount: number,
        profitTarget = 50,
        stopLoss = -20
    ): string {
        // 🔒 چک کردن که این توکن قبلاً خریداری نشده باشد (تاریخچه کامل)
        if (tokenHistory.hasTokenBeenTraded(tokenAddress)) {
            console.warn(`🚫 Token ${tokenAddress} already traded previously. Skipping duplicate purchase.`);
            throw new Error(`Token ${tokenAddress} has been traded before. Cannot buy duplicate tokens.`);
        }

        // 🔒 چک کردن که این توکن در معاملات فعال نباشد
        const existingTrade = this.findExistingTrade(tokenAddress, userId);
        if (existingTrade) {
            console.warn(`⚠️ Token ${tokenAddress} already exists for user ${userId}. Trade ID: ${existingTrade.id}`);
            throw new Error(`Token ${tokenAddress} already purchased or in queue. Cannot buy duplicate tokens.`);
        }

        const tradeId = this.generateTradeId(tokenAddress, userId);
        
        const trade: ConcurrentTrade = {
            id: tradeId,
            tokenAddress,
            userKeypair,
            userId,
            amount,
            status: 'pending',
            startTime: new Date(),
            profitTarget,
            stopLoss,
            slippage: 0.05, // پیش‌فرض 5%
            retryCount: 0,
            monitoringActive: false // در ابتدا غیرفعال
        };

        this.tradeQueue.push(trade);
        console.log(`➕ Trade added to queue: ${tradeId} (${tokenAddress})`);
        
        return tradeId;
    }

    /**
     * 🔄 پردازش صف معاملات
     */
    private async processTradeQueue(): Promise<void> {
        if (this.tradeQueue.length === 0) {
            return;
        }

        const activeCount = this.activeTrades.size;
        const availableSlots = this.maxConcurrentTrades - activeCount;

        if (availableSlots <= 0) {
            console.log(`⏳ Maximum concurrent trades reached (${activeCount}/${this.maxConcurrentTrades})`);
            return;
        }

        // پردازش معاملات از صف
        const tradesToProcess = this.tradeQueue.splice(0, availableSlots);
        
        for (const trade of tradesToProcess) {
            this.activeTrades.set(trade.id, trade);
            this.executeTrade(trade);
        }

        this.updateStats();
    }

    /**
     * 💰 اجرای معامله موازی
     */
    private async executeTrade(trade: ConcurrentTrade): Promise<void> {
        try {
            console.log(`🚀 Starting trade ${trade.id} for ${trade.tokenAddress}`);
            trade.status = 'buying';

            // مرحله خرید
            const buyResult = await this.botManager.buyToken(
                trade.tokenAddress,
                trade.amount
            );

            if (buyResult.success && buyResult.signature) {
                trade.status = 'monitoring';
                trade.buyTime = new Date();
                trade.buyPrice = buyResult.price;
                trade.monitoringActive = true; // فعال کردن نظارت
                
                // ✅ اضافه کردن به تاریخچه توکن‌ها
                tokenHistory.addToken(trade.tokenAddress, 'bought');
                
                // 💰 ثبت ATA برای بازیافت کارمزد
                const ataAddress = this.generateATAAddress(trade.tokenAddress, trade.userKeypair.publicKey);
                ataRecoveryManager.addATAForRecovery(trade.tokenAddress, ataAddress, trade.userId);
                
                console.log(`✅ Buy successful for ${trade.id}: ${buyResult.signature}`);
                
                // 🕐 شروع Timer برای auto-sell
                this.startAutoSellTimer(trade);
                
                // شروع نظارت برای فروش
                this.monitorTradeForSell(trade);
            } else {
                // 🚨 خرید ناموفق - هندل کردن بر اساس نوع خطا
                await this.handleBuyFailure(trade, buyResult);
            }

        } catch (error) {
            // 🚨 ثبت خطا در سیستم مدیریت خطا
            const errorInfo = classifyAndReportError(error, {
                tradeId: trade.id,
                tokenAddress: trade.tokenAddress,
                retryCount: trade.retryCount,
                operation: 'buy'
            });

            console.error(`❌ Trade execution failed for ${trade.id}:`, error);
            await this.handleBuyError(trade, error, errorInfo);
        }
    }

    /**
     * � هندل خرید ناموفق
     */
    private async handleBuyFailure(trade: ConcurrentTrade, buyResult: any): Promise<void> {
        console.error(`❌ Buy failed for ${trade.id}: ${buyResult.error}`);
        trade.status = 'failed';
        trade.retryCount++;

        // 🔄 حداکثر 3 تلاش بدون وقفه
        if (trade.retryCount < 3) {
            console.log(`🔄 Retrying trade ${trade.id} immediately (attempt ${trade.retryCount + 1}/3)`);
            
            // بازگشت فوری به صف بدون تاخیر
            trade.status = 'pending';
            this.tradeQueue.unshift(trade); // اولویت بالا برای retry
            this.activeTrades.delete(trade.id);
        } else {
            console.log(`❌ Max retries (3) exceeded for ${trade.id} - giving up`);
            
            // ❌ اضافه کردن به تاریخچه با وضعیت failed (handleBuyFailure)
            tokenHistory.addToken(trade.tokenAddress, 'failed', 'Max retries exceeded in handleBuyFailure');
            
            this.completeTrade(trade);
        }
    }

    /**
     * 🚨 هندل خطای عمومی خرید - ساده و مستقیم
     */
    private async handleBuyError(trade: ConcurrentTrade, error: any, errorInfo?: any): Promise<void> {
        console.error(`❌ Buy error for ${trade.id}:`, error);
        trade.status = 'failed';
        trade.retryCount++;

        // 🔍 بررسی امکان retry بر اساس نوع خطا
        let shouldRetry = trade.retryCount < 3; // پیش‌فرض
        
        if (errorInfo && !errorManager.shouldRetry(errorInfo)) {
            shouldRetry = false;
            console.log(`🚫 Error type ${errorInfo.type} is not retryable for ${trade.id}`);
        }

        // 🔄 حداکثر 3 تلاش بدون وقفه
        if (shouldRetry) {
            console.log(`🔄 Retrying trade ${trade.id} immediately (attempt ${trade.retryCount + 1}/3)`);
            
            // بازگشت فوری به صف بدون تاخیر
            trade.status = 'pending';
            this.tradeQueue.unshift(trade); // اولویت بالا برای retry
            this.activeTrades.delete(trade.id);
        } else {
            console.log(`❌ Max retries (3) exceeded for ${trade.id} - giving up`);
            
            // ❌ اضافه کردن به تاریخچه با وضعیت failed (handleBuyError)
            tokenHistory.addToken(trade.tokenAddress, 'failed', 'Max retries exceeded in handleBuyError');
            
            this.completeTrade(trade);
        }
    }

    /**
     * �👁️ نظارت بر معامله برای فروش
     */
    private async monitorTradeForSell(trade: ConcurrentTrade): Promise<void> {
        try {
            // شرایط فروش را بررسی کن
            const shouldSell = await this.checkSellConditions(trade);
            
            if (shouldSell) {
                trade.status = 'selling';
                
                const sellResult = await this.botManager.sellToken(
                    trade.tokenAddress,
                    100 // فروش 100%
                );

                if (sellResult.success && sellResult.signature) {
                    trade.status = 'completed';
                    trade.sellTime = new Date();
                    trade.sellPrice = 0; // sellResult.price not available
                    trade.profit = this.calculateProfit(trade);
                    
                    // 💰 به‌روزرسانی تاریخچه با وضعیت فروش موفق
                    const reason = this.getSellReason(trade);
                    tokenHistory.updateTokenSold(trade.tokenAddress, trade.profit || 0, reason);
                    
                    console.log(`💰 Sell successful for ${trade.id}: ${sellResult.signature}`);
                    console.log(`📊 Profit: ${trade.profit?.toFixed(4)} SOL`);
                    
                    this.completeTrade(trade);
                } else {
                    throw new Error(`Sell failed: ${sellResult.error}`);
                }
            }

        } catch (error) {
            console.error(`❌ Monitoring error for ${trade.id}:`, error);
            trade.retryCount++;
            
            if (trade.retryCount >= 5) {
                trade.status = 'failed';
                this.completeTrade(trade);
            }
        }
    }

    /**
     * 🔍 بررسی شرایط فروش
     */
    private async checkSellConditions(trade: ConcurrentTrade): Promise<boolean> {
        if (!trade.buyPrice) return false;

        try {
            // دریافت قیمت فعلی
            const currentPrice = await this.botManager.getCurrentPrice(trade.tokenAddress);
            if (currentPrice !== null) {
                trade.currentPrice = currentPrice;
            }

            if (!currentPrice) return false;

            // محاسبه درصد تغییر
            const priceChange = ((currentPrice - trade.buyPrice) / trade.buyPrice) * 100;

            // شرایط فروش
            const profitReached = priceChange >= trade.profitTarget;
            const stopLossHit = priceChange <= trade.stopLoss;
            const timeLimit = Date.now() - trade.buyTime!.getTime() > 300000; // 5 دقیقه

            return profitReached || stopLossHit || timeLimit;

        } catch (error) {
            console.error(`❌ Error checking sell conditions for ${trade.id}:`, error);
            return false;
        }
    }

    /**
     * 📊 محاسبه سود
     */
    private calculateProfit(trade: ConcurrentTrade): number {
        if (!trade.buyPrice || !trade.sellPrice) return 0;
        return (trade.sellPrice - trade.buyPrice) * trade.amount;
    }

    /**
     * 📝 تشخیص دلیل فروش
     */
    private getSellReason(trade: ConcurrentTrade): string {
        if (!trade.buyPrice || !trade.currentPrice) return 'unknown';
        
        const priceChange = ((trade.currentPrice - trade.buyPrice) / trade.buyPrice) * 100;
        const holdTime = trade.sellTime ? trade.sellTime.getTime() - trade.buyTime!.getTime() : 0;
        
        if (priceChange >= trade.profitTarget) {
            return 'profit target hit';
        } else if (priceChange <= trade.stopLoss) {
            return 'stop loss hit';
        } else if (holdTime > 300000) { // 5 دقیقه
            return 'timeout';
        } else {
            return 'manual sell';
        }
    }

    /**
     * ✅ تکمیل معامله
     */
    private completeTrade(trade: ConcurrentTrade): void {
        // متوقف کردن نظارت قیمت
        this.stopPriceMonitoring(trade);
        
        this.activeTrades.delete(trade.id);
        this.tradeHistory.push(trade);
        
        this.updateStats();
        
        console.log(`✅ Trade completed: ${trade.id} (${trade.status})`);
    }

    /**
     * 👁️ نظارت بر معاملات فعال
     */
    private async monitorActiveTrades(): Promise<void> {
        const activeTrades = Array.from(this.activeTrades.values());
        
        for (const trade of activeTrades) {
            if (trade.status === 'monitoring') {
                await this.monitorTradeForSell(trade);
            }
        }
    }

    /**
     * 📊 بروزرسانی آمار
     */
    private updateStats(): void {
        const now = Date.now();
        const oneMinuteAgo = now - 60000;
        
        this.stats.activeTrades = this.activeTrades.size;
        this.stats.totalTrades = this.tradeHistory.length;
        this.stats.completedTrades = this.tradeHistory.filter(t => t.status === 'completed').length;
        this.stats.failedTrades = this.tradeHistory.filter(t => t.status === 'failed').length;
        this.stats.totalProfit = this.tradeHistory.reduce((sum, t) => sum + (t.profit || 0), 0);
        this.stats.successRate = this.stats.totalTrades > 0 ? 
            (this.stats.completedTrades / this.stats.totalTrades) * 100 : 0;
        
        // معاملات در دقیقه گذشته
        const recentTrades = this.tradeHistory.filter(t => 
            t.startTime.getTime() > oneMinuteAgo
        );
        this.stats.tradesPerMinute = recentTrades.length;
        
        // میانگین زمان معامله
        const completedTrades = this.tradeHistory.filter(t => 
            t.status === 'completed' && t.sellTime
        );
        if (completedTrades.length > 0) {
            const avgTime = completedTrades.reduce((sum, t) => {
                return sum + (t.sellTime!.getTime() - t.startTime.getTime());
            }, 0) / completedTrades.length;
            this.stats.averageTradeTime = avgTime / 1000; // در ثانیه
        }
    }

    /**
     * 🔍 پیدا کردن معامله موجود برای توکن و کاربر مشخص
     */
    private findExistingTrade(tokenAddress: string, userId: number): ConcurrentTrade | null {
        // جستجو در صف انتظار
        for (const trade of this.tradeQueue) {
            if (trade.tokenAddress === tokenAddress && trade.userId === userId) {
                return trade;
            }
        }

        // جستجو در معاملات فعال
        for (const trade of this.activeTrades.values()) {
            if (trade.tokenAddress === tokenAddress && trade.userId === userId) {
                // فقط اگر معامله هنوز در حال پردازش است (نه completed یا failed)
                if (!['completed', 'failed'].includes(trade.status)) {
                    return trade;
                }
            }
        }

        return null;
    }

    /**
     * 🆔 تولید شناسه معامله
     */
    private generateTradeId(tokenAddress: string, userId: number): string {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 10000);
        // شامل آدرس توکن برای شناسه منحصر به فرد
        const tokenShort = tokenAddress.slice(0, 8);
        return `trade_${userId}_${tokenShort}_${timestamp}_${random}`;
    }

    /**
     * 📊 دریافت آمار
     */
    getStats(): ConcurrentStats {
        this.updateStats();
        return { ...this.stats };
    }

    /**
     * 📋 دریافت معاملات فعال
     */
    getActiveTrades(): ConcurrentTrade[] {
        return Array.from(this.activeTrades.values());
    }

    /**
     * 📋 دریافت تاریخچه معاملات
     */
    getTradeHistory(limit = 50): ConcurrentTrade[] {
        return this.tradeHistory.slice(-limit);
    }

    /**
     * 🔍 جستجوی معامله
     */
    getTrade(tradeId: string): ConcurrentTrade | null {
        return this.activeTrades.get(tradeId) || 
               this.tradeHistory.find(t => t.id === tradeId) || null;
    }

    /**
     * ❌ لغو معامله
     */
    cancelTrade(tradeId: string): boolean {
        const trade = this.activeTrades.get(tradeId);
        if (trade && trade.status === 'pending') {
            this.activeTrades.delete(tradeId);
            trade.status = 'failed';
            this.tradeHistory.push(trade);
            return true;
        }
        return false;
    }

    /**
     * 🧹 پاکسازی تاریخچه قدیمی
     */
    cleanup(): void {
        const oneDayAgo = Date.now() - 86400000; // 24 ساعت
        this.tradeHistory = this.tradeHistory.filter(t => 
            t.startTime.getTime() > oneDayAgo
        );
        console.log('🧹 Old trade history cleaned up');
    }

    /**
     * 📚 دریافت گزارش تاریخچه توکن‌ها
     */
    getTokenHistoryReport(): string {
        return tokenHistory.getDetailedReport();
    }

    /**
     * 💰 دریافت گزارش ATA Recovery
     */
    getATARecoveryReport(): string {
        return ataRecoveryManager.getDetailedReport();
    }

    /**
     * 🔑 تولید آدرس ATA
     */
    private generateATAAddress(tokenAddress: string, userPublicKey: any): string {
        // برای تست، آدرس ATA فیک تولید می‌کنیم
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let ataAddress = '';
        for (let i = 0; i < 44; i++) {
            ataAddress += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return ataAddress;
    }

    /**
     * 🕐 شروع Timer برای Auto-Sell
     */
    private startAutoSellTimer(trade: ConcurrentTrade): void {
        const timeoutMs = CONFIG.AUTO_SELL_TIMEOUT || 300000; // پیش‌فرض 5 دقیقه
        
        console.log(`⏰ Starting auto-sell timer for ${trade.id}: ${timeoutMs / 1000}s`);
        
        trade.autoSellTimer = setTimeout(async () => {
            if (trade.status === 'monitoring' && trade.monitoringActive) {
                console.log(`⏰ AUTO-SELL TIMEOUT: Forcing sell for ${trade.id} after ${timeoutMs / 1000}s`);
                
                // متوقف کردن نظارت قیمت
                this.stopPriceMonitoring(trade);
                
                // فروش اجباری
                await this.forceSellTrade(trade, 'timeout');
            }
        }, timeoutMs);
    }

    /**
     * 🛑 متوقف کردن نظارت قیمت
     */
    private stopPriceMonitoring(trade: ConcurrentTrade): void {
        trade.monitoringActive = false;
        
        // متوقف کردن timer اگر هنوز فعال است
        if (trade.autoSellTimer) {
            clearTimeout(trade.autoSellTimer);
            trade.autoSellTimer = undefined;
        }
        
        // حذف از botManager monitoring
        this.botManager.removeFromMonitoring(trade.tokenAddress);
        
        console.log(`🛑 Price monitoring stopped for ${trade.id} (${trade.tokenAddress})`);
    }

    /**
     * 💸 فروش اجباری معامله
     */
    private async forceSellTrade(trade: ConcurrentTrade, reason: string): Promise<void> {
        try {
            trade.status = 'selling';
            
            console.log(`💸 Force selling ${trade.id} due to: ${reason}`);
            
            const sellResult = await this.botManager.sellToken(
                trade.tokenAddress,
                trade.amount // فروش تمام مقدار
            );
            
            if (sellResult.success) {
                trade.sellTime = new Date();
                trade.sellPrice = 0; // sellResult.price not available
                trade.profit = this.calculateProfit(trade);
                trade.status = 'completed';
                
                console.log(`✅ Force sell completed for ${trade.id}: ${sellResult.signature}`);
                
                // ✅ اضافه کردن به تاریخچه توکن‌ها  
                tokenHistory.addToken(trade.tokenAddress, 'bought'); // فقط bought و failed پذیرفته می‌شود
            } else {
                console.error(`❌ Force sell failed for ${trade.id}: ${sellResult.error}`);
                trade.status = 'failed';
            }
            
            // تکمیل معامله
            this.completeTrade(trade);
            
        } catch (error) {
            console.error(`❌ Error in force sell for ${trade.id}:`, error);
            trade.status = 'failed';
            this.completeTrade(trade);
        }
    }
}
