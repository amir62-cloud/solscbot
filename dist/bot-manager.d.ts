import { Keypair } from '@solana/web3.js';
import { EventEmitter } from 'events';
import { OrderScheduler, ScheduledOrder } from './order-scheduler';
import { ConcurrentTrade, ConcurrentStats } from './concurrent-trading';
export interface BotConfig {
    rpcUrl: string;
    walletPrivateKey: string;
    profitTarget: number;
    stopLoss: number;
    buyAmount: number;
    slippage: number;
    priorityFee?: number;
    maxRetries: number;
    retryDelay: number;
    monitoringEnabled: boolean;
    ataReclaimEnabled: boolean;
}
export interface TradeResult {
    success: boolean;
    signature?: string;
    error?: string;
    tokenAddress?: string;
    amount?: number;
    price?: number;
    profit?: number;
}
export interface BotStatus {
    isRunning: boolean;
    activePositions: number;
    totalTrades: number;
    totalProfit: number;
    walletBalance: number;
    monitoringActive: boolean;
}
export declare class BotManager extends EventEmitter {
    private connection;
    private wallet;
    private pumpExecutor;
    private config;
    private isInitialized;
    private activePositions;
    private totalTrades;
    private totalProfit;
    private orderScheduler;
    private rpcManager;
    private concurrentTrading;
    private initialized;
    private taskQueue;
    private lockManager;
    private priceCoalescer;
    private perfTimer;
    constructor(config: BotConfig);
    /**
     * Initialize RPC Manager separately for early setup
     */
    private initializeRPCManager;
    /**
     * Initialize all components with lazy loading
     */
    private initializeComponents;
    /**
     * Initialize the bot with wallet
     */
    initialize(): Promise<boolean>;
    /**
     * 🚀 Real buy token function with bonding curve swap
     */
    buyToken(tokenAddress: string, amount?: number, userKeypair?: Keypair): Promise<TradeResult>;
    /**
     * 💰 Handle immediate buy request from enhanced detector
     */
    processBuyRequest(request: {
        tokenAddress: string;
        timestamp: number;
        priority: 'immediate' | 'normal';
    }): Promise<{
        success: boolean;
        signature?: string;
        amount?: number;
        price?: number;
        error?: string;
    }>;
    /**
     * 🚀 Concurrent buy token - اضافه کردن به صف معاملات موازی
     */
    concurrentBuyToken(tokenAddress: string, userKeypair: Keypair, userId: number, amount?: number, profitTarget?: number, stopLoss?: number): Promise<string>;
    /**
     * Simple sell token function
     */
    sell(params: {
        tokenAddress: string;
        percentage?: number;
        reason?: string;
    }): Promise<TradeResult>;
    /**
     * مانیتورینگ Functions - بهبود یافته با مدیریت lifecycle
     */
    startMonitoring(tokenAddress: string, profitTarget?: number, stopLoss?: number): Promise<boolean>;
    stopMonitoring(tokenAddress: string): boolean;
    /**
     * Get current bot status
     */
    getStatus(): Promise<BotStatus>;
    /**
     * Get wallet balance in SOL
     */
    getWalletBalance(): Promise<number>;
    /**
     * Get active positions
     */
    getActivePositions(): Array<{
        tokenAddress: string;
        position: any;
    }>;
    /**
     * 🕒 زمان‌بندی سفارش خرید
     * Schedule a buy order with automatic sell timer
     */
    scheduleTimedBuy(params: {
        tokenAddress: string;
        buyAmount?: number;
        sellTimeoutSeconds: number;
        targetProfit?: number;
        maxLossPercent?: number;
    }): Promise<{
        success: boolean;
        orderId?: string;
        error?: string;
    }>;
    /**
     * 📋 دریافت سفارشات فعال
     */
    getScheduledOrders(): ScheduledOrder[];
    /**
     * 🚫 لغو سفارش زمان‌بندی شده
     */
    cancelScheduledOrder(orderId: string): boolean;
    /**
     * 📊 آمار سفارشات زمان‌بندی شده
     */
    getSchedulerStats(): {
        activeOrders: number;
        totalProfit: number;
        totalLoss: number;
        successfulOrders: number;
        failedOrders: number;
    };
    /**
     * 🔗 مدیریت RPC Endpoints
     */
    /**
     * اضافه کردن RPC endpoint جدید
     */
    addRPCEndpoint(name: string, url: string, priority: number): void;
    /**
     * حذف RPC endpoint
     */
    removeRPCEndpoint(name: string): boolean;
    /**
     * دریافت لیست RPC endpoints
     */
    getRPCEndpoints(): any[];
    /**
     * فعال/غیرفعال کردن RPC endpoint
     */
    toggleRPCEndpoint(name: string, isActive: boolean): boolean;
    /**
     * تلاش دستی برای اتصال مجدد RPC
     */
    manualRPCReconnect(): Promise<boolean>;
    /**
     * دریافت وضعیت اتصال RPC
     */
    getRPCStatus(): {
        isConnected: boolean;
    };
    /**
     * غیرفعال کردن دستی سیستم RPC
     */
    disableRPCManually(): void;
    /**
     * 📊 Getter methods for public access
     */
    getIsInitialized(): boolean;
    getTotalTrades(): number;
    getTotalProfit(): number;
    getActivePositionsCount(): number;
    getOrderScheduler(): OrderScheduler;
    /**
     * Update bot configuration
     */
    updateConfig(newConfig: Partial<BotConfig>): void;
    /**
     * Get current configuration
     */
    getConfig(): BotConfig;
    /**
     * Emergency stop all operations
     */
    emergencyStop(): Promise<void>;
    /**
     * Sell all positions - بهبود یافته با لاگ‌گذاری بهتر
     */
    sellAllPositions(): Promise<TradeResult[]>;
    /**
     * 🔍 بررسی وضعیت position ها و حذف موارد invalid
     */
    validateAndCleanPositions(): number;
    /**
     * 🔄 شروع بررسی دوره‌ای وضعیت positions
     */
    private startPositionValidation;
    /**
     * Mock ATA rent reclaim
     */
    reclaimAllATARent(): Promise<boolean>;
    /**
     * Cleanup and shutdown
     */
    shutdown(): Promise<void>;
    /**
     * 🚀 شروع سیستم معاملات موازی
     */
    startConcurrentTrading(): void;
    /**
     * 🛑 توقف سیستم معاملات موازی
     */
    stopConcurrentTrading(): void;
    /**
     * 📊 دریافت آمار معاملات موازی
     */
    getConcurrentTradingStats(): ConcurrentStats | null;
    /**
     * 📋 دریافت معاملات فعال موازی
     */
    getConcurrentActiveTrades(): ConcurrentTrade[];
    /**
     * 🔍 دریافت معامله موازی خاص
     */
    getConcurrentTrade(tradeId: string): ConcurrentTrade | null;
    /**
     * ❌ لغو معامله موازی
     */
    cancelConcurrentTrade(tradeId: string): boolean;
    /**
     * 🧹 پاکسازی تاریخچه معاملات موازی
     */
    cleanupConcurrentTrading(): void;
    /**
     * 💰 دریافت قیمت فعلی (برای concurrent trading)
     */
    getCurrentPrice(tokenAddress: string): Promise<number | null>;
    /**
     * 🔍 Find bonding curve address for a token
     */
    private findBondingCurveAddress;
    /**
     * 🔍 Find associated bonding curve address for a token
     */
    private findAssociatedBondingCurveAddress;
    /**
     * � مدیریت رویدادهای قیمت (coalesced)
     */
    private onRawPriceTick;
    /**
     * 📈 پردازش نهایی رویدادهای قیمت
     */
    private onPriceUpdate;
    /**
     * 💰 خرید توکن با قفل idempotency
     */
    buyTokenWithLock(mint: string, amountSol: number): Promise<boolean>;
    /**
     * 💸 فروش توکن با قفل idempotency و cleanup
     */
    sellTokenWithLock(mint: string, percent: number): Promise<boolean>;
    /**
     * 🧹 پاکسازی منابع توکن پس از فروش کامل
     */
    private cleanupTokenResources;
    /**
     * 💸 Sell tokens using real bonding curve
     */
    sellToken(tokenAddress: string, amountPercent?: number): Promise<{
        success: boolean;
        signature?: string;
        solReceived?: number;
        error?: string;
    }>;
    /**
     * 💸 منطق داخلی فروش
     */
    private sellTokenInternal;
    /**
     * �🗑️ حذف توکن از مانیتورینگ (برای concurrent trading)
     */
    removeFromMonitoring(tokenAddress: string): void;
    /**
     * 📊 Get current positions summary
     */
    getPositions(): Array<{
        tokenAddress: string;
        amount: number;
        averagePrice: number;
        currentValue?: number;
    }>;
    /**
     * 📈 Get position by token address
     */
    getPosition(tokenAddress: string): any;
    /**
     * 🧪 Test real-time token detection
     */
    testRealTimeDetection(): Promise<void>;
}
