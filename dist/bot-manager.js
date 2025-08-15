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
Object.defineProperty(exports, "__esModule", { value: true });
exports.BotManager = void 0;
// ⚡ Optimized imports with lazy loading
const web3_js_1 = require("@solana/web3.js");
// Import actual classes
const pump_executor_1 = require("./pump-executor");
const order_scheduler_1 = require("./order-scheduler");
const concurrent_trading_1 = require("./concurrent-trading");
// Import performance tools
const task_queue_1 = require("./shared/task-queue");
const locks_1 = require("./shared/locks");
const coalescer_1 = require("./shared/coalescer");
const perf_timer_1 = require("./shared/perf-timer");
// Lazy import cache
const ModuleCache = {
    PumpExecutor: null,
    CONFIG: null,
    OrderScheduler: null,
    RPCConnectionManager: null,
    ConcurrentTradingManager: null
};
// Lazy loading functions
async function getPumpExecutorModule() {
    if (!ModuleCache.PumpExecutor) {
        ModuleCache.PumpExecutor = await Promise.resolve().then(() => __importStar(require('./pump-executor')));
    }
    return ModuleCache.PumpExecutor;
}
async function getConfigModule() {
    if (!ModuleCache.CONFIG) {
        ModuleCache.CONFIG = await Promise.resolve().then(() => __importStar(require('./config')));
    }
    return ModuleCache.CONFIG;
}
async function getOrderSchedulerModule() {
    if (!ModuleCache.OrderScheduler) {
        ModuleCache.OrderScheduler = await Promise.resolve().then(() => __importStar(require('./order-scheduler')));
    }
    return ModuleCache.OrderScheduler;
}
async function getRPCManagerModule() {
    if (!ModuleCache.RPCConnectionManager) {
        ModuleCache.RPCConnectionManager = await Promise.resolve().then(() => __importStar(require('./rpc-manager')));
    }
    return ModuleCache.RPCConnectionManager;
}
async function getConcurrentTradingModule() {
    if (!ModuleCache.ConcurrentTradingManager) {
        ModuleCache.ConcurrentTradingManager = await Promise.resolve().then(() => __importStar(require('./concurrent-trading')));
    }
    return ModuleCache.ConcurrentTradingManager;
}
class BotManager {
    constructor(config) {
        this.connection = null;
        this.wallet = null;
        this.pumpExecutor = null;
        this.isInitialized = false;
        this.activePositions = new Map();
        this.totalTrades = 0;
        this.totalProfit = 0;
        this.orderScheduler = null;
        this.rpcManager = null;
        this.concurrentTrading = null;
        this.initialized = false;
        // Performance tools
        this.taskQueue = new task_queue_1.TaskQueue(8);
        this.lockManager = new locks_1.LockManager();
        this.priceCoalescer = new coalescer_1.Coalescer(100, (mint, data) => this.onPriceUpdate(mint, data));
        this.perfTimer = new perf_timer_1.PerfTimer('BotManager');
        this.config = config;
    }
    /**
     * Initialize all components with lazy loading
     */
    async initializeComponents() {
        if (this.initialized)
            return;
        // Initialize RPC Manager
        const { RPCConnectionManager } = await getRPCManagerModule();
        this.rpcManager = new RPCConnectionManager({
            maxRetries: 10,
            retryDelayMs: 5000,
            healthCheckIntervalMs: 30000,
            connectionTimeoutMs: 10000,
            enableAutoFailover: true,
            notifyOnFailure: true
        });
        this.setupRPCEventListeners();
        this.initialized = true;
    }
    /**
     * تنظیم event listener های RPC Manager
     */
    setupRPCEventListeners() {
        if (!this.rpcManager)
            return;
        // اطلاع‌رسانی اتصال موفق
        this.rpcManager.on('connected', (data) => {
            console.log(`✅ اتصال RPC برقرار شد: ${data.endpoint.name}`);
        });
        // اطلاع‌رسانی خرابی اتصال
        this.rpcManager.on('connectionFailed', (data) => {
            console.log(`❌ خرابی اتصال RPC: ${data.endpoint.name} - ${data.error}`);
        });
        // اطلاع‌رسانی تلاش مجدد
        this.rpcManager.on('retryAttempt', (retryCount) => {
            console.log(`🔄 تلاش مجدد ${retryCount}/10 برای اتصال RPC`);
        });
        // اطلاع‌رسانی رسیدن به حداکثر تلاش
        this.rpcManager.on('maxRetriesReached', (retryCount) => {
            console.log(`❌ پس از ${retryCount} بار تلاش، اتصال RPC برقرار نشد`);
        });
        // اطلاع‌رسانی خرابی بحرانی
        this.rpcManager.on('criticalFailure', (data) => {
            console.log(`🚨 خرابی بحرانی RPC: ${data.message}`);
        });
        // اطلاع‌رسانی اتصال مجدد موفق
        this.rpcManager.on('reconnected', (retryCount) => {
            console.log(`✅ اتصال مجدد موفق در تلاش ${retryCount}`);
        });
        // اطلاع‌رسانی خرابی بررسی سلامت
        this.rpcManager.on('healthCheckFailed', (data) => {
            console.log(`💔 بررسی سلامت ناموفق: ${data.endpoint.name}`);
        });
    }
    /**
     * Initialize the bot with wallet
     */
    async initialize() {
        try {
            // ابتدا اتصال RPC برقرار کن
            console.log('🔗 برقراری اتصال RPC...');
            const rpcConnected = await this.rpcManager.connect();
            if (!rpcConnected) {
                console.error('❌ امکان اتصال به RPC وجود ندارد');
                return false;
            }
            this.connection = this.rpcManager.getConnection();
            if (!this.connection) {
                console.error('❌ اتصال RPC نال است');
                return false;
            }
            // Initialize wallet from private key
            if (!this.config.walletPrivateKey) {
                console.error('Wallet private key is required');
                return false;
            }
            // Convert private key to Keypair
            let privateKeyBytes;
            try {
                // Try base58 format first
                const bs58 = require('bs58');
                privateKeyBytes = bs58.decode(this.config.walletPrivateKey);
            }
            catch {
                try {
                    // Try base64 format
                    privateKeyBytes = Buffer.from(this.config.walletPrivateKey, 'base64');
                }
                catch {
                    try {
                        // Try hex format
                        privateKeyBytes = Buffer.from(this.config.walletPrivateKey, 'hex');
                    }
                    catch {
                        throw new Error('Invalid private key format. Use base58, base64, or hex');
                    }
                }
            }
            this.wallet = web3_js_1.Keypair.fromSecretKey(privateKeyBytes);
            // Initialize pump executor
            this.pumpExecutor = new pump_executor_1.PumpExecutor(this.wallet, this.connection);
            // Initialize order scheduler
            this.orderScheduler = new order_scheduler_1.OrderScheduler(this, {
                defaultSellTimeoutSeconds: 300, // 5 minutes
                checkIntervalMs: 1000, // 1 second
                maxActiveOrders: 10,
                defaultTargetProfit: 20, // 20%
                defaultMaxLoss: 10 // 10%
            });
            // Initialize concurrent trading manager
            this.concurrentTrading = new concurrent_trading_1.ConcurrentTradingManager(this, 25); // 25 concurrent trades
            console.log('🚀 Concurrent trading manager initialized');
            // شروع بررسی دوره‌ای positions
            this.startPositionValidation();
            this.isInitialized = true;
            console.log('✅ Bot initialized successfully');
            return true;
        }
        catch (error) {
            console.error('Failed to initialize bot:', error);
            return false;
        }
    }
    /**
     * Simple buy token function
     */
    async buyToken(tokenAddress, amount, userKeypair) {
        if (!this.isInitialized || !this.pumpExecutor) {
            return { success: false, error: 'Bot not initialized' };
        }
        try {
            const buyAmount = amount || this.config.buyAmount;
            const keypair = userKeypair || this.wallet;
            // For now, return a simulated result
            // In real implementation, you would use pumpExecutor.buyTokens()
            const mockResult = {
                success: true,
                signature: 'mock_signature_' + Date.now(),
                tokenAddress,
                amount: buyAmount,
                price: buyAmount * 1000000 // Mock token amount
            };
            if (mockResult.success) {
                this.activePositions.set(tokenAddress, {
                    buyPrice: mockResult.price,
                    buySignature: mockResult.signature,
                    timestamp: Date.now(),
                    amount: buyAmount
                });
                this.totalTrades++;
            }
            return mockResult;
        }
        catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                tokenAddress
            };
        }
    }
    /**
     * 💰 Handle immediate buy request from enhanced detector
     */
    async processBuyRequest(request) {
        try {
            if (!this.isInitialized || !this.pumpExecutor) {
                return { success: false, error: 'Bot not initialized' };
            }
            console.log(`🔥 Processing immediate buy request for ${request.tokenAddress}`);
            // Load config
            const { CONFIG, TRADING } = await getConfigModule();
            // Execute buy with high priority
            const buyResult = await this.buyToken(request.tokenAddress, CONFIG.TRADE_AMOUNT || 0.01);
            if (buyResult.success) {
                console.log('✅ Immediate buy executed successfully:', {
                    token: request.tokenAddress,
                    amount: buyResult.amount,
                    signature: buyResult.signature
                });
                // Update stats
                this.totalTrades++;
            }
            else {
                console.warn('❌ Immediate buy execution failed:', buyResult.error);
            }
            return buyResult;
        }
        catch (error) {
            console.error('Error processing buy request:', error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }
    /**
     * 🚀 Concurrent buy token - اضافه کردن به صف معاملات موازی
     */
    async concurrentBuyToken(tokenAddress, userKeypair, userId, amount, profitTarget, stopLoss) {
        if (!this.concurrentTrading) {
            throw new Error('Concurrent trading not initialized');
        }
        const buyAmount = amount || this.config.buyAmount;
        const profit = profitTarget || this.config.profitTarget;
        const loss = stopLoss || this.config.stopLoss;
        const tradeId = this.concurrentTrading.addTrade(tokenAddress, userKeypair, userId, buyAmount, profit, loss);
        console.log(`🚀 Trade added to concurrent queue: ${tradeId}`);
        return tradeId;
    }
    /**
     * Simple sell token function
     */
    async sell(params) {
        return this.sellToken(params.tokenAddress, params.percentage);
    }
    async sellToken(tokenAddress, percentage = 100) {
        if (!this.isInitialized || !this.pumpExecutor) {
            return { success: false, error: 'Bot not initialized' };
        }
        try {
            const position = this.activePositions.get(tokenAddress);
            if (!position) {
                return { success: false, error: 'No position found for this token' };
            }
            console.log(`🔄 Initiating sell for ${tokenAddress} (${percentage}% of position)`);
            // Mock sell result
            const mockSolReceived = position.amount * 1.1; // 10% profit simulation
            const profit = mockSolReceived - position.amount;
            const mockResult = {
                success: true,
                signature: 'mock_sell_signature_' + Date.now(),
                tokenAddress,
                amount: mockSolReceived,
                profit
            };
            if (mockResult.success) {
                // اگر 100% فروش رفت، position را حذف کن
                if (percentage === 100) {
                    this.totalProfit += profit;
                    this.activePositions.delete(tokenAddress);
                    this.totalTrades++;
                    // 🚨 مهم: متوقف کردن مانیتورینگ بعد از فروش کامل
                    this.stopMonitoring(tokenAddress);
                    // لغو سفارشات زمان‌بند شده برای این توکن
                    if (this.orderScheduler) {
                        this.orderScheduler.cancelOrdersByToken(tokenAddress);
                    }
                    console.log(`✅ Position completely sold and monitoring stopped for ${tokenAddress}`);
                }
                else {
                    // اگر فروش جزئی بود، مقدار position را کم کن
                    position.amount *= (100 - percentage) / 100;
                    this.activePositions.set(tokenAddress, position);
                    console.log(`✅ Partial sell completed for ${tokenAddress}. Remaining: ${position.amount.toFixed(4)} SOL`);
                }
            }
            return mockResult;
        }
        catch (error) {
            console.error(`❌ Error selling ${tokenAddress}:`, error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                tokenAddress
            };
        }
    }
    /**
     * مانیتورینگ Functions - بهبود یافته با مدیریت lifecycle
     */
    async startMonitoring(tokenAddress, profitTarget, stopLoss) {
        if (!this.activePositions.has(tokenAddress)) {
            console.warn(`⚠️ No active position found for ${tokenAddress} - monitoring not started`);
            return false;
        }
        console.log(`🟢 Monitoring started for ${tokenAddress}`);
        if (profitTarget) {
            console.log(`🎯 Profit target: ${profitTarget}%`);
        }
        if (stopLoss) {
            console.log(`🛑 Stop loss: ${stopLoss}%`);
        }
        return true;
    }
    stopMonitoring(tokenAddress) {
        try {
            // بررسی اینکه آیا position هنوز وجود دارد
            const hasPosition = this.activePositions.has(tokenAddress);
            if (hasPosition) {
                console.log(`⚠️ Warning: Stopping monitoring for ${tokenAddress} while position still exists`);
            }
            else {
                console.log(`✅ Monitoring stopped for ${tokenAddress} - position cleared`);
            }
            // اینجا می‌توان price monitoring یا websocket connections را قطع کرد
            // مثال: this.priceMonitor.stop(tokenAddress)
            // مثال: this.websocketManager.unsubscribe(tokenAddress)
            return true;
        }
        catch (error) {
            console.error(`❌ Error stopping monitoring for ${tokenAddress}:`, error);
            return false;
        }
    }
    /**
     * Get current bot status
     */
    async getStatus() {
        const walletBalance = await this.getWalletBalance();
        return {
            isRunning: this.isInitialized,
            activePositions: this.activePositions.size,
            totalTrades: this.totalTrades,
            totalProfit: this.totalProfit,
            walletBalance,
            monitoringActive: false // Mock value
        };
    }
    /**
     * Get wallet balance in SOL
     */
    async getWalletBalance() {
        if (!this.isInitialized || !this.wallet || !this.connection) {
            return 0;
        }
        try {
            const balance = await this.connection.getBalance(this.wallet.publicKey);
            return balance / web3_js_1.LAMPORTS_PER_SOL;
        }
        catch (error) {
            console.error('Failed to get wallet balance:', error);
            return 0;
        }
    }
    /**
     * Get active positions
     */
    getActivePositions() {
        return Array.from(this.activePositions.entries()).map(([tokenAddress, position]) => ({
            tokenAddress,
            position
        }));
    }
    /**
     * 🕒 زمان‌بندی سفارش خرید
     * Schedule a buy order with automatic sell timer
     */
    async scheduleTimedBuy(params) {
        if (!this.isInitialized || !this.orderScheduler) {
            return { success: false, error: 'Bot not initialized' };
        }
        try {
            // اجرای خرید اولیه
            const buyResult = await this.buyToken(params.tokenAddress, params.buyAmount);
            if (!buyResult.success) {
                return { success: false, error: buyResult.error };
            }
            // ایجاد سفارش زمان‌بندی شده
            const scheduledOrder = await this.orderScheduler.scheduleOrder({
                positionId: `pos_${Date.now()}`,
                tokenAddress: params.tokenAddress,
                buyPrice: buyResult.price || 0,
                sellTimeoutSeconds: params.sellTimeoutSeconds,
                targetProfit: params.targetProfit,
                maxLossPercent: params.maxLossPercent
            });
            console.log(`🎯 سفارش زمان‌بندی شده: ${params.tokenAddress}`);
            console.log(`⏰ مدت زمان: ${params.sellTimeoutSeconds} ثانیه`);
            return { success: true, orderId: scheduledOrder.id };
        }
        catch (error) {
            return { success: false, error: error.message };
        }
    }
    /**
     * 📋 دریافت سفارشات فعال
     */
    getScheduledOrders() {
        if (!this.orderScheduler)
            return [];
        return this.orderScheduler.getActiveOrders();
    }
    /**
     * 🚫 لغو سفارش زمان‌بندی شده
     */
    cancelScheduledOrder(orderId) {
        if (!this.orderScheduler)
            return false;
        return this.orderScheduler.cancelOrder(orderId);
    }
    /**
     * 📊 آمار سفارشات زمان‌بندی شده
     */
    getSchedulerStats() {
        if (!this.orderScheduler) {
            return {
                activeOrders: 0,
                totalProfit: 0,
                totalLoss: 0,
                successfulOrders: 0,
                failedOrders: 0
            };
        }
        return this.orderScheduler.getStats();
    }
    /**
     * 🔗 مدیریت RPC Endpoints
     */
    /**
     * اضافه کردن RPC endpoint جدید
     */
    addRPCEndpoint(name, url, priority) {
        this.rpcManager.addEndpoint({ name, url, priority });
    }
    /**
     * حذف RPC endpoint
     */
    removeRPCEndpoint(name) {
        return this.rpcManager.removeEndpoint(name);
    }
    /**
     * دریافت لیست RPC endpoints
     */
    getRPCEndpoints() {
        return this.rpcManager.getEndpoints();
    }
    /**
     * فعال/غیرفعال کردن RPC endpoint
     */
    toggleRPCEndpoint(name, isActive) {
        return this.rpcManager.toggleEndpoint(name, isActive);
    }
    /**
     * تلاش دستی برای اتصال مجدد RPC
     */
    async manualRPCReconnect() {
        const connected = await this.rpcManager.manualReconnect();
        if (connected) {
            this.connection = this.rpcManager.getConnection();
            // بروزرسانی pump executor با اتصال جدید
            if (this.wallet && this.connection) {
                this.pumpExecutor = new pump_executor_1.PumpExecutor(this.wallet, this.connection);
            }
        }
        return connected;
    }
    /**
     * دریافت وضعیت اتصال RPC
     */
    getRPCStatus() {
        return this.rpcManager.getStatus();
    }
    /**
     * غیرفعال کردن دستی سیستم RPC
     */
    disableRPCManually() {
        this.rpcManager.disableManually();
        this.connection = null;
    }
    /**
     * 📊 Getter methods for public access
     */
    getIsInitialized() {
        return this.isInitialized;
    }
    getTotalTrades() {
        return this.totalTrades;
    }
    getTotalProfit() {
        return this.totalProfit;
    }
    getActivePositionsCount() {
        return this.activePositions.size;
    }
    getOrderScheduler() {
        return this.orderScheduler;
    }
    /**
     * Update bot configuration
     */
    updateConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
    }
    /**
     * Get current configuration
     */
    getConfig() {
        return { ...this.config };
    }
    /**
     * Emergency stop all operations
     */
    async emergencyStop() {
        try {
            console.log('🛑 Emergency stop executed');
        }
        catch (error) {
            console.error('Error during emergency stop:', error);
        }
    }
    /**
     * Sell all positions - بهبود یافته با لاگ‌گذاری بهتر
     */
    async sellAllPositions() {
        const results = [];
        const positionCount = this.activePositions.size;
        if (positionCount === 0) {
            console.log('ℹ️ No active positions to sell');
            return results;
        }
        console.log(`🔄 Selling all ${positionCount} active positions...`);
        for (const [tokenAddress] of this.activePositions) {
            console.log(`📤 Selling position: ${tokenAddress}`);
            const result = await this.sellToken(tokenAddress, 100);
            results.push(result);
            if (result.success) {
                console.log(`✅ Successfully sold ${tokenAddress}`);
            }
            else {
                console.error(`❌ Failed to sell ${tokenAddress}: ${result.error}`);
            }
        }
        console.log(`✅ Sell all completed. ${results.filter(r => r.success).length}/${positionCount} successful`);
        return results;
    }
    /**
     * 🔍 بررسی وضعیت position ها و حذف موارد invalid
     */
    validateAndCleanPositions() {
        let cleanedCount = 0;
        const positionsToRemove = [];
        for (const [tokenAddress, position] of this.activePositions) {
            // بررسی‌های مختلف برای valid بودن position
            if (!position || position.amount <= 0) {
                positionsToRemove.push(tokenAddress);
                cleanedCount++;
            }
        }
        // حذف position های invalid
        for (const tokenAddress of positionsToRemove) {
            this.activePositions.delete(tokenAddress);
            this.stopMonitoring(tokenAddress);
            // لغو سفارشات مرتبط
            if (this.orderScheduler) {
                this.orderScheduler.cancelOrdersByToken(tokenAddress);
            }
            console.log(`🧹 Cleaned invalid position: ${tokenAddress}`);
        }
        if (cleanedCount > 0) {
            console.log(`✅ Cleaned ${cleanedCount} invalid positions`);
        }
        return cleanedCount;
    }
    /**
     * 🔄 شروع بررسی دوره‌ای وضعیت positions
     */
    startPositionValidation() {
        // بررسی هر 5 دقیقه
        setInterval(() => {
            try {
                this.validateAndCleanPositions();
            }
            catch (error) {
                console.error('❌ Error during position validation:', error);
            }
        }, 5 * 60 * 1000); // 5 minutes
        console.log('🔄 Position validation started (every 5 minutes)');
    }
    /**
     * Mock ATA rent reclaim
     */
    async reclaimAllATARent() {
        console.log('💎 ATA rent reclaim completed (mock)');
        return true;
    }
    /**
     * Cleanup and shutdown
     */
    async shutdown() {
        try {
            await this.emergencyStop();
            // توقف concurrent trading
            if (this.concurrentTrading) {
                this.concurrentTrading.stop();
                this.concurrentTrading = null;
            }
            // توقف order scheduler
            if (this.orderScheduler) {
                this.orderScheduler.stop();
                this.orderScheduler = null;
            }
            // توقف RPC manager
            this.rpcManager.shutdown();
            this.isInitialized = false;
            this.connection = null;
            console.log('✅ Bot shutdown completed');
        }
        catch (error) {
            console.error('Error during shutdown:', error);
        }
    }
    // =============== CONCURRENT TRADING METHODS ===============
    /**
     * 🚀 شروع سیستم معاملات موازی
     */
    startConcurrentTrading() {
        if (this.concurrentTrading) {
            this.concurrentTrading.start();
            console.log('🚀 Concurrent trading system started');
        }
        else {
            console.error('❌ Concurrent trading not initialized');
        }
    }
    /**
     * 🛑 توقف سیستم معاملات موازی
     */
    stopConcurrentTrading() {
        if (this.concurrentTrading) {
            this.concurrentTrading.stop();
            console.log('🛑 Concurrent trading system stopped');
        }
    }
    /**
     * 📊 دریافت آمار معاملات موازی
     */
    getConcurrentTradingStats() {
        if (this.concurrentTrading) {
            return this.concurrentTrading.getStats();
        }
        return null;
    }
    /**
     * 📋 دریافت معاملات فعال موازی
     */
    getConcurrentActiveTrades() {
        if (this.concurrentTrading) {
            return this.concurrentTrading.getActiveTrades();
        }
        return [];
    }
    /**
     * 🔍 دریافت معامله موازی خاص
     */
    getConcurrentTrade(tradeId) {
        if (this.concurrentTrading) {
            return this.concurrentTrading.getTrade(tradeId);
        }
        return null;
    }
    /**
     * ❌ لغو معامله موازی
     */
    cancelConcurrentTrade(tradeId) {
        if (this.concurrentTrading) {
            return this.concurrentTrading.cancelTrade(tradeId);
        }
        return false;
    }
    /**
     * 🧹 پاکسازی تاریخچه معاملات موازی
     */
    cleanupConcurrentTrading() {
        if (this.concurrentTrading) {
            this.concurrentTrading.cleanup();
            console.log('🧹 Concurrent trading history cleaned up');
        }
    }
    /**
     * 💰 دریافت قیمت فعلی (برای concurrent trading)
     */
    async getCurrentPrice(tokenAddress) {
        try {
            // Mock implementation - در واقعیت باید قیمت واقعی از DEX دریافت شود
            const mockPrice = Math.random() * 1000 + 500; // قیمت بین 500 تا 1500
            return mockPrice;
        }
        catch (error) {
            console.error(`❌ Error getting current price for ${tokenAddress}:`, error);
            return null;
        }
    }
    /**
     * � مدیریت رویدادهای قیمت (coalesced)
     */
    onRawPriceTick(mint, price) {
        // ارسال به coalescer برای ادغام رویدادهای پرتکرار
        this.priceCoalescer.push(mint, { price, ts: Date.now() });
    }
    /**
     * 📈 پردازش نهایی رویدادهای قیمت
     */
    onPriceUpdate(mint, data) {
        try {
            // پردازش تصمیم‌گیری برای خرید/فروش
            const position = this.activePositions.get(mint);
            if (!position)
                return;
            // محاسبه سود/ضرر
            const currentProfit = ((data.price - position.buyPrice) / position.buyPrice) * 100;
            // تصمیم‌گیری فروش
            if (currentProfit >= this.config.profitTarget || currentProfit <= -this.config.stopLoss) {
                // ارسال سیگنال فروش به صف
                this.taskQueue.enqueue(() => this.sellTokenInternal(mint, 100));
            }
        }
        catch (error) {
            console.error(`❌ Error processing price update for ${mint}:`, error);
        }
    }
    /**
     * 💰 خرید توکن با قفل idempotency
     */
    async buyTokenWithLock(mint, amountSol) {
        return this.taskQueue.enqueue(async () => {
            return this.lockManager.withLock(`${mint}:buy`, async () => {
                // اینجا منطق خرید واقعی
                console.log(`🛒 Buying ${mint} with ${amountSol} SOL`);
                return true;
            });
        });
    }
    /**
     * 💸 فروش توکن با قفل idempotency و cleanup
     */
    async sellTokenWithLock(mint, percent) {
        return this.taskQueue.enqueue(async () => {
            return this.lockManager.withLock(`${mint}:sell`, async () => {
                const result = await this.sellTokenInternal(mint, percent);
                // پس از فروش کامل، cleanup منابع
                if (percent >= 100) {
                    this.cleanupTokenResources(mint);
                }
                return result;
            });
        });
    }
    /**
     * 🧹 پاکسازی منابع توکن پس از فروش کامل
     */
    cleanupTokenResources(mint) {
        try {
            // توقف مانیتورینگ قیمت
            this.priceCoalescer.clear(mint);
            // لغو سفارشات زمان‌بندی شده
            if (this.orderScheduler) {
                const cancelled = this.orderScheduler.cancelOrdersByToken(mint);
                console.log(`🗑️ Cancelled ${cancelled} scheduled orders for ${mint}`);
            }
            // حذف position
            this.activePositions.delete(mint);
            console.log(`🧹 Cleaned up resources for ${mint}`);
        }
        catch (error) {
            console.error(`❌ Error cleaning up resources for ${mint}:`, error);
        }
    }
    /**
     * 💸 منطق داخلی فروش
     */
    async sellTokenInternal(mint, percent) {
        // اینجا منطق فروش واقعی
        console.log(`💸 Selling ${percent}% of ${mint}`);
        return true;
    }
    /**
     * �🗑️ حذف توکن از مانیتورینگ (برای concurrent trading)
     */
    removeFromMonitoring(tokenAddress) {
        this.stopMonitoring(tokenAddress);
        this.activePositions.delete(tokenAddress);
        if (this.orderScheduler) {
            this.orderScheduler.cancelOrdersByToken(tokenAddress);
        }
        console.log(`🗑️ Token removed from monitoring: ${tokenAddress}`);
    }
}
exports.BotManager = BotManager;
//# sourceMappingURL=bot-manager.js.map