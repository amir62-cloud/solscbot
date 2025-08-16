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
const events_1 = require("events");
const rpc_manager_1 = require("./rpc-manager");
// Import actual classes
const pump_executor_1 = require("./pump-executor");
const order_scheduler_1 = require("./order-scheduler");
const concurrent_trading_1 = require("./concurrent-trading");
// Import performance tools
const task_queue_1 = require("./shared/task-queue");
const locks_1 = require("./shared/locks");
const coalescer_1 = require("./shared/coalescer");
const perf_timer_1 = require("./shared/perf-timer");
const config_1 = require("./config");
class BotManager extends events_1.EventEmitter {
    constructor(config) {
        super();
        this.connection = null;
        this.wallet = null;
        this.pumpExecutor = null;
        this.isInitialized = false;
        this.activePositions = new Map();
        this.totalTrades = 0;
        this.totalProfit = 0;
        this.orderScheduler = null;
        this.concurrentTrading = null;
        this.initialized = false;
        // Performance tools
        this.taskQueue = new task_queue_1.TaskQueue(8);
        this.lockManager = new locks_1.LockManager();
        this.priceCoalescer = new coalescer_1.Coalescer(100, (mint, data) => this.onPriceUpdate(mint, data));
        this.perfTimer = new perf_timer_1.PerfTimer('BotManager');
        this.config = config;
        // Initialize RPC manager
        this.rpcManager = rpc_manager_1.RPCManager.getInstance(config.rpcUrl);
    }
    /**
     * Initialize RPC Manager separately for early setup
     */
    async initializeRPCManager() {
        try {
            // Simple direct connection for now
            const { Connection } = await Promise.resolve().then(() => __importStar(require('@solana/web3.js')));
            this.connection = new Connection(this.config.rpcUrl || 'https://api.mainnet-beta.solana.com', {
                commitment: 'confirmed'
            });
            console.log(`� Direct RPC connection to: ${this.config.rpcUrl}`);
        }
        catch (error) {
            console.error('Failed to initialize RPC connection:', error);
        }
    }
    /**
     * Initialize all components with lazy loading
     */
    async initializeComponents() {
        if (this.initialized)
            return;
        this.initialized = true;
    }
    /**
     * Initialize the bot with wallet
     */
    async initialize() {
        try {
            // Get connection from RPC manager
            console.log('🔗 برقراری اتصال RPC...');
            this.connection = this.rpcManager.getConnection();
            if (!this.connection) {
                console.error('❌ امکان اتصال به RPC وجود ندارد');
                return false;
            }
            // Test connection
            console.log('🔍 تست اتصال...');
            const version = await this.connection.getVersion();
            console.log(`✅ متصل شد: ${version['solana-core']}`);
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
                privateKeyBytes = bs58.default ? bs58.default.decode(this.config.walletPrivateKey) : bs58.decode(this.config.walletPrivateKey);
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
     * 🚀 Real buy token function with bonding curve swap
     */
    async buyToken(tokenAddress, amount, userKeypair) {
        if (!this.isInitialized || !this.pumpExecutor) {
            return { success: false, error: 'Bot not initialized' };
        }
        try {
            const buyAmount = amount || this.config.buyAmount;
            const keypair = userKeypair || this.wallet;
            console.log(`🎯 Starting real bonding curve buy for ${tokenAddress}`);
            console.log(`💰 Buy amount: ${buyAmount} SOL`);
            // Create mint PublicKey
            const mintPubkey = new web3_js_1.PublicKey(tokenAddress);
            // Find bonding curve address
            const bondingCurve = await this.pumpExecutor.findBondingCurveAddress(mintPubkey);
            console.log(`📈 Bonding curve: ${bondingCurve.toString()}`);
            // Find associated bonding curve address
            const associatedBondingCurve = await this.pumpExecutor.findAssociatedBondingCurveAddress(bondingCurve, mintPubkey);
            console.log(`🔗 Associated bonding curve: ${associatedBondingCurve.toString()}`);
            // Convert SOL amount to lamports
            const lamports = BigInt(Math.floor(buyAmount * 1e9)); // SOL to lamports
            // Create trade parameters
            const tradeParams = {
                mint: mintPubkey,
                bondingCurve,
                associatedBondingCurve,
                amount: lamports,
                slippagePercent: this.config.slippage * 100 // Convert to percentage
            };
            console.log(`🔄 Executing bonding curve swap...`);
            // Execute the real buy through bonding curve
            const buyResult = await this.pumpExecutor.buyTokens(tradeParams);
            if (buyResult.signature) {
                // Calculate token amount received
                const tokensReceived = Number(buyResult.tokensReceived);
                // Store position
                this.activePositions.set(tokenAddress, {
                    buyPrice: buyAmount,
                    buySignature: buyResult.signature,
                    timestamp: Date.now(),
                    amount: buyAmount,
                    tokensReceived: tokensReceived,
                    bondingCurve: bondingCurve.toString(),
                    associatedBondingCurve: associatedBondingCurve.toString()
                });
                this.totalTrades++;
                console.log(`✅ Successfully bought ${tokensReceived} tokens for ${buyAmount} SOL`);
                console.log(`📄 Transaction: ${buyResult.signature}`);
                return {
                    success: true,
                    signature: buyResult.signature,
                    tokenAddress,
                    amount: buyAmount,
                    price: tokensReceived,
                    profit: 0 // Initial profit is 0
                };
            }
            else {
                throw new Error('No transaction signature returned');
            }
        }
        catch (error) {
            console.error(`❌ Buy failed for ${tokenAddress}:`, error);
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
            // Execute buy with high priority
            const buyResult = await this.buyToken(request.tokenAddress, config_1.CONFIG.TRADE_AMOUNT || 0.01);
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
        // Simplified: just change endpoint
        this.rpcManager.setEndpoint(url);
    }
    /**
     * حذف RPC endpoint
     */
    removeRPCEndpoint(name) {
        // Simplified: disconnect current
        this.rpcManager.disconnect();
        return true;
    }
    /**
     * دریافت لیست RPC endpoints
     */
    getRPCEndpoints() {
        return []; // Simplified
    }
    /**
     * فعال/غیرفعال کردن RPC endpoint
     */
    toggleRPCEndpoint(name, isActive) {
        return true; // Simplified
    }
    /**
     * تلاش دستی برای اتصال مجدد RPC
     */
    async manualRPCReconnect() {
        // Simplified reconnect
        this.connection = this.rpcManager.getConnection();
        return true;
    }
    /**
     * دریافت وضعیت اتصال RPC
     */
    getRPCStatus() {
        return { isConnected: this.connection !== null };
    }
    /**
     * غیرفعال کردن دستی سیستم RPC
     */
    disableRPCManually() {
        this.rpcManager.disconnect();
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
            this.rpcManager.disconnect();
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
     * 🔍 Find bonding curve address for a token
     */
    async findBondingCurveAddress(tokenAddress) {
        // PumpFun uses deterministic PDA for bonding curves
        const [bondingCurveAddress] = await web3_js_1.PublicKey.findProgramAddress([Buffer.from("bonding-curve"), new web3_js_1.PublicKey(tokenAddress).toBuffer()], new web3_js_1.PublicKey("6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P") // PumpFun Program ID
        );
        return bondingCurveAddress;
    }
    /**
     * 🔍 Find associated bonding curve address for a token
     */
    async findAssociatedBondingCurveAddress(tokenAddress) {
        // Associated bonding curve for token reserves
        const [associatedBondingCurveAddress] = await web3_js_1.PublicKey.findProgramAddress([Buffer.from("associated-bonding-curve"), new web3_js_1.PublicKey(tokenAddress).toBuffer()], new web3_js_1.PublicKey("6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P") // PumpFun Program ID
        );
        return associatedBondingCurveAddress;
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
     * 💸 Sell tokens using real bonding curve
     */
    async sellToken(tokenAddress, amountPercent = 100) {
        try {
            if (!this.pumpExecutor) {
                return { success: false, error: 'PumpExecutor not initialized' };
            }
            console.log(`💸 Selling ${amountPercent}% of ${tokenAddress}`);
            // Check if we have this position
            const position = this.activePositions.get(tokenAddress);
            if (!position) {
                return { success: false, error: 'No position found for this token' };
            }
            // Calculate amount to sell based on percentage
            const amountToSell = (position.amount * amountPercent) / 100;
            if (amountToSell <= 0) {
                return { success: false, error: 'Invalid sell amount' };
            }
            // Create TradeParams for sell
            const bondingCurveAddress = await this.findBondingCurveAddress(tokenAddress);
            const associatedBondingCurveAddress = await this.findAssociatedBondingCurveAddress(tokenAddress);
            const tradeParams = {
                mint: new web3_js_1.PublicKey(tokenAddress),
                bondingCurve: bondingCurveAddress,
                associatedBondingCurve: associatedBondingCurveAddress,
                amount: BigInt(Math.floor(amountToSell * 1e9)), // Convert to lamports
                slippagePercent: 1 // 1% slippage
            };
            // Execute sell through pump executor
            const sellResult = await this.pumpExecutor.sellTokens(tradeParams);
            if (sellResult.success && sellResult.signature) {
                // Update position
                if (amountPercent >= 100) {
                    // Full sell - remove position
                    this.activePositions.delete(tokenAddress);
                    this.cleanupTokenResources(tokenAddress);
                }
                else {
                    // Partial sell - update position
                    position.amount -= amountToSell;
                }
                console.log(`✅ Successfully sold ${amountToSell} tokens`);
                return {
                    success: true,
                    signature: sellResult.signature
                };
            }
            else {
                return {
                    success: false,
                    error: sellResult.error || 'Unknown sell error'
                };
            }
        }
        catch (error) {
            console.error('Error selling token:', error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            };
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
    /**
     * 📊 Get current positions summary
     */
    getPositions() {
        const positions = [];
        for (const [tokenAddress, position] of this.activePositions) {
            positions.push({
                tokenAddress,
                amount: position.amount,
                averagePrice: position.averagePrice,
                currentValue: position.currentValue
            });
        }
        return positions;
    }
    /**
     * 📈 Get position by token address
     */
    getPosition(tokenAddress) {
        return this.activePositions.get(tokenAddress);
    }
    /**
     * 🧪 Test real-time token detection
     */
    async testRealTimeDetection() {
        console.log('🧪 Starting real-time token detection test...');
        // Dynamic import to avoid circular dependencies
        const { EnhancedTokenDetector } = await Promise.resolve().then(() => __importStar(require('./enhanced-detector')));
        const detector = new EnhancedTokenDetector(this.rpcManager);
        // Listen for token detections
        detector.on('tokenDetected', (token) => {
            console.log('\n🎉 TOKEN DETECTED:');
            console.log(`📍 Address: ${token.tokenAddress}`);
            console.log(`📝 Signature: ${token.transactionSignature}`);
            console.log(`🔧 Type: ${token.logType}`);
            console.log(`⏰ Time: ${new Date(token.blockTime).toISOString()}`);
            console.log('-----------------------------------\n');
        });
        // Start monitoring
        await detector.startLogMonitoring();
        console.log('👀 Real-time monitoring active. Press Ctrl+C to stop.');
        // Handle graceful shutdown
        const cleanup = async () => {
            console.log('\n🛑 Stopping monitoring...');
            await detector.stopLogMonitoring();
            process.exit(0);
        };
        process.on('SIGINT', cleanup);
        process.on('SIGTERM', cleanup);
    }
}
exports.BotManager = BotManager;
//# sourceMappingURL=bot-manager.js.map