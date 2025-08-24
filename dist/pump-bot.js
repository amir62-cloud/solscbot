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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PumpFunBot = void 0;
const web3_js_1 = require("@solana/web3.js");
const ws_1 = __importDefault(require("ws"));
const auto_buyer_1 = require("./auto-buyer");
const trade_logger_1 = require("./trade-logger");
const pubkeys_1 = require("./core/pubkeys"); // ✅ ایمپورت جدید
const dotenv = __importStar(require("dotenv"));
// Load environment variables
dotenv.config();
/**
 * 🚀 Advanced Pump.fun Sniper Bot with Auto-Buy
 *
 * Features:
 * - Real-time token detection via WebSocket
 * - Automatic buying with configurable parameters
 * - Advanced filtering and risk management
 * - Performance tracking and statistics
 * - Auto-reconnection with exponential backoff
 */
class PumpFunBot {
    constructor(connection, wallet, config, priorityFeeManager) {
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 10;
        this.reconnectDelay = 1000; // Start with 1 second
        this.isReconnecting = false;
        // Bot state
        this.isActive = false;
        this.seenTokens = new Set();
        // Worker Pool Management
        this.jobQueue = [];
        this.activeWorkers = 0;
        this.maxConcurrentWorkers = parseInt(process.env.MAX_CONCURRENT_WORKERS || '5'); // از .env یا default 5
        this.connection = connection;
        this.wallet = wallet;
        this.priorityFeeManager = priorityFeeManager;
        this.tradeLogger = new trade_logger_1.TradeLogger();
        // Log Worker Pool Configuration
        console.log(`🏗️ Worker Pool Configuration: ${this.maxConcurrentWorkers} max workers (from ENV: ${process.env.MAX_CONCURRENT_WORKERS || 'undefined'})`);
        // Initialize configuration
        this.config = Object.assign(Object.assign({}, auto_buyer_1.AutoBuyer.getDefaultConfig()), config);
        // Initialize AutoBuyer with TradeLogger
        this.autoBuyer = new auto_buyer_1.AutoBuyer(connection, wallet, this.config, priorityFeeManager, this.tradeLogger);
        // Log wallet info
        this.tradeLogger.logWalletInfo(wallet.publicKey.toString(), 0); // Balance will be updated later
        // Initialize stats
        this.stats = {
            tokensDetected: 0,
            buyAttempts: 0,
            successfulBuys: 0,
            totalSpent: 0,
            totalTokens: 0,
            averageExecutionTime: 0,
            uptime: 0,
            startTime: Date.now()
        };
        // Initialize filters
        this.filters = {
            minLiquidity: config === null || config === void 0 ? void 0 : config.minLiquidity,
            maxMarketCap: config === null || config === void 0 ? void 0 : config.maxMarketCap,
            onlyNewTokens: true, // Only buy newly created tokens
            maxAgeSeconds: 30 // Only buy tokens created within last 30 seconds
        };
        console.log(`🤖 PumpFunBot initialized`);
        console.log(`   📡 Endpoint: ${connection.rpcEndpoint}`);
        console.log(`   👛 Wallet: ${wallet.publicKey.toString()}`);
        console.log(`   💰 Buy Amount: ${this.config.buyAmountSol} SOL`);
    }
    /**
     * Start the bot with WebSocket connection
     */
    async start() {
        if (this.isActive) {
            console.log('⚠️ Bot is already active');
            return;
        }
        console.log('🚀 Starting PumpFun Sniper Bot...');
        this.isActive = true;
        this.stats.startTime = Date.now();
        await this.connectWebSocket();
        // Start memory cleanup interval (every 10 minutes)
        this.cleanupInterval = setInterval(() => {
            this.cleanupSeenTokens();
        }, 10 * 60 * 1000);
        // Start statistics logging
        this.startStatsLogging();
        console.log('✅ Bot started successfully! Waiting for new tokens...');
    }
    /**
     * Stop the bot
     */
    async stop() {
        console.log('🛑 Stopping PumpFun Sniper Bot...');
        this.isActive = false;
        // Clear cleanup interval
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
            this.cleanupInterval = undefined;
        }
        if (this.ws) {
            this.ws.close();
            this.ws = undefined;
        }
        // Log final session summary
        this.tradeLogger.logSessionSummary();
        this.logFinalStats();
        console.log('✅ Bot stopped successfully');
        // Display log file path
        console.log(`📝 Detailed trade log saved to: ${this.tradeLogger.getLogFilePath()}`);
        // Display last purchased token if any
        const lastToken = this.tradeLogger.getLastPurchasedToken();
        if (lastToken) {
            console.log(`🪙 Last Purchased Token: ${lastToken}`);
        }
    }
    /**
     * Connect to PumpPortal WebSocket
     */
    async connectWebSocket() {
        if (!this.isActive)
            return;
        try {
            console.log('📡 Connecting to PumpPortal WebSocket...');
            this.ws = new ws_1.default('wss://pumpportal.fun/api/data');
            this.ws.on('open', () => {
                console.log('✅ WebSocket connected to PumpPortal');
                this.reconnectAttempts = 0;
                this.reconnectDelay = 1000;
                this.isReconnecting = false;
                // Subscribe to new token events
                if (this.ws) {
                    this.ws.send(JSON.stringify({
                        method: "subscribeNewToken"
                    }));
                    console.log('📊 Subscribed to new token events');
                }
            });
            this.ws.on('message', async (data) => {
                try {
                    const message = JSON.parse(data.toString());
                    await this.handleTokenDetection(message);
                }
                catch (error) {
                    console.error('❌ Error processing WebSocket message:', error);
                }
            });
            this.ws.on('close', (code, reason) => {
                console.log(`📡 WebSocket closed: ${code} - ${reason.toString()}`);
                if (this.isActive && !this.isReconnecting) {
                    this.scheduleReconnect();
                }
            });
            this.ws.on('error', (error) => {
                console.error('❌ WebSocket error:', error);
                if (this.isActive && !this.isReconnecting) {
                    this.scheduleReconnect();
                }
            });
        }
        catch (error) {
            console.error('❌ Failed to connect WebSocket:', error);
            if (this.isActive) {
                this.scheduleReconnect();
            }
        }
    }
    /**
     * Handle new token detection
     */
    async handleTokenDetection(message) {
        try {
            // Only process 'create' events for new tokens
            if (message.txType !== 'create') {
                return;
            }
            this.stats.tokensDetected++;
            const mint = new web3_js_1.PublicKey(message.mint);
            const mintStr = mint.toString();
            // Calculate time since token creation
            const currentTime = Date.now();
            let tokenCreatedTime;
            let secondsSinceCreation;
            // Validate and handle createdTimestamp
            if (message.createdTimestamp && !isNaN(message.createdTimestamp) && message.createdTimestamp > 0) {
                tokenCreatedTime = message.createdTimestamp * 1000; // Convert to milliseconds
                const timeSinceCreation = currentTime - tokenCreatedTime;
                secondsSinceCreation = Math.floor(timeSinceCreation / 1000);
                // Ensure positive values
                if (secondsSinceCreation < 0) {
                    secondsSinceCreation = 0;
                }
            }
            else {
                // Fallback: treat as fresh token if timestamp is invalid
                tokenCreatedTime = currentTime;
                secondsSinceCreation = 0;
                console.log(`⚠️ Invalid createdTimestamp, treating as fresh token`);
            }
            console.log(`\n🎯 NEW TOKEN DETECTED: ${mintStr}`);
            console.log(`   📛 Name: ${message.name || 'Unknown'}`);
            console.log(`   🏷️ Symbol: ${message.symbol || 'Unknown'}`);
            console.log(`   💰 Market Cap: ${message.marketCapSol} SOL`);
            console.log(`   ⏰ Created: ${secondsSinceCreation}s ago`);
            // Check if we've already seen this token
            if (this.seenTokens.has(mintStr)) {
                console.log(`⏭️ Token already processed, skipping...`);
                return;
            }
            this.seenTokens.add(mintStr);
            // Apply filters (includes age check)
            if (!this.passesFilters(message)) {
                console.log(`🚫 Token filtered out`);
                return;
            }
            // Prepare token info and add to job queue
            const bondingCurveKey = message.bondingCurveKey || message.mint;
            const tokenInfo = {
                mint,
                bondingCurve: new web3_js_1.PublicKey(bondingCurveKey),
                associatedBondingCurve: new web3_js_1.PublicKey(bondingCurveKey),
                name: message.name,
                symbol: message.symbol,
                detected_at: Date.now(),
                createdTimestamp: tokenCreatedTime,
                secondsSinceCreation: secondsSinceCreation,
                signature: message.signature // ✅ اضافه کردن signature برای استخراج creator
            };
            // Add to job queue (تولیدکننده)
            this.jobQueue.push(tokenInfo);
            console.log(`📋 Token added to job queue. Queue size: ${this.jobQueue.length}`);
            // Launch worker to process jobs (بیدار کردن کارگرها)
            this.launchWorker();
        }
        catch (error) {
            console.error('❌ Error handling token detection:', error);
        }
    }
    /**
     * Launch a worker to process jobs from the queue (Worker Pool Architecture)
     */
    launchWorker() {
        // بررسی ظرفیت کارگرها
        if (this.activeWorkers >= this.maxConcurrentWorkers) {
            console.log(`🚧 Max workers (${this.maxConcurrentWorkers}) already active`);
            return;
        }
        // بررسی وجود کار در صف
        if (this.jobQueue.length === 0) {
            console.log(`📭 Job queue is empty`);
            return;
        }
        // بیدار کردن یک کارگر جدید
        this.activeWorkers++;
        console.log(`🚀 Launching worker ${this.activeWorkers}/${this.maxConcurrentWorkers}`);
        // شروع پردازش غیرهمزمان
        this.processJob().catch(error => {
            console.error('❌ Worker error:', error);
        }).finally(() => {
            this.activeWorkers--;
            console.log(`✅ Worker finished. Active: ${this.activeWorkers}/${this.maxConcurrentWorkers}`);
            // تلاش برای راه‌اندازی کارگر بعدی اگر کار باقی مانده
            if (this.jobQueue.length > 0) {
                this.launchWorker();
            }
        });
    }
    /**
     * Process a single job from the queue with retry logic
     */
    async processJob() {
        const tokenInfo = this.jobQueue.shift();
        if (!tokenInfo) {
            return;
        }
        const mintStr = tokenInfo.mint.toString();
        console.log(`\n⚡ Worker processing token: ${mintStr}`);
        console.log(`   📋 Remaining in queue: ${this.jobQueue.length}`);
        // ✅ **گام کلیدی: استخراج Creator واقعی با استفاده از امضای تراکنش**
        let creator = null;
        const maxRetries = 3;
        const retryDelay = 500; // 500ms delay برای کاهش RPC pressure
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                // استفاده از signature واقعی از پیام pump portal
                const signature = tokenInfo.signature;
                if (!signature) {
                    throw new Error('No signature available for creator extraction');
                }
                creator = await (0, pubkeys_1.getCreatorFromLog)(this.connection, signature);
                if (creator) {
                    console.log(`✅ Creator extracted on attempt ${attempt}: ${creator.toString()}`);
                    break;
                }
            }
            catch (error) {
                console.log(`⚠️ Creator extraction attempt ${attempt}/${maxRetries} failed: ${error}`);
                if (attempt < maxRetries) {
                    console.log(`⏳ Retrying in ${retryDelay}ms...`);
                    await new Promise(resolve => setTimeout(resolve, retryDelay));
                }
            }
        }
        if (!creator) {
            console.warn(`⚠️ Could not extract creator for mint ${mintStr} after ${maxRetries} attempts.`);
            console.log(`🔄 Using fallback creator strategy for continuing purchase...`);
            // استفاده از fallback creator برای ادامه فرآیند خرید
            creator = new web3_js_1.PublicKey('11111111111111111111111111111112'); // System Program as fallback
        }
        // Update tokenInfo with extracted creator
        const completeTokenInfo = Object.assign(Object.assign({}, tokenInfo), { creator: creator });
        // Execute auto-buy
        console.log(`🚀 TRIGGERING AUTO-BUY for ${mintStr}`);
        console.log(`   ⏰ Time since launch: ${tokenInfo.secondsSinceCreation}s`);
        console.log(`   🎯 Buy timing: ${tokenInfo.secondsSinceCreation}s post-launch`);
        this.stats.buyAttempts++;
        const result = await this.autoBuyer.executeBuy(completeTokenInfo);
        // Process result
        this.processBuyResult(result, completeTokenInfo);
    }
    /**
     * Apply filters to determine if token should be bought
     */
    passesFilters(message) {
        // Age filter - Check if token is too old
        if (this.filters.maxAgeSeconds) {
            const currentTime = Date.now();
            // Validate createdTimestamp
            if (message.createdTimestamp && !isNaN(message.createdTimestamp) && message.createdTimestamp > 0) {
                const tokenCreatedTime = message.createdTimestamp * 1000; // Convert to milliseconds
                const timeSinceCreation = currentTime - tokenCreatedTime;
                const secondsSinceCreation = Math.floor(timeSinceCreation / 1000);
                // Only apply age filter if we have valid timestamp and positive age
                if (secondsSinceCreation > 0 && secondsSinceCreation > this.filters.maxAgeSeconds) {
                    console.log(`🚫 Token too old: ${secondsSinceCreation}s > ${this.filters.maxAgeSeconds}s since creation`);
                    return false;
                }
            }
            // If timestamp is invalid, we'll allow it through (treated as fresh)
        }
        // Market cap filter
        if (this.filters.maxMarketCap) {
            const marketCap = parseFloat(message.marketCapSol);
            if (marketCap > this.filters.maxMarketCap) {
                console.log(`🚫 Market cap too high: ${marketCap} > ${this.filters.maxMarketCap}`);
                return false;
            }
        }
        // Name filter
        if (this.filters.nameFilter && message.name) {
            if (!this.filters.nameFilter.test(message.name)) {
                console.log(`🚫 Name doesn't match filter: ${message.name}`);
                return false;
            }
        }
        // Symbol filter  
        if (this.filters.symbolFilter && message.symbol) {
            if (!this.filters.symbolFilter.test(message.symbol)) {
                console.log(`🚫 Symbol doesn't match filter: ${message.symbol}`);
                return false;
            }
        }
        return true;
    }
    /**
     * Process auto-buy result and update statistics
     */
    processBuyResult(result, tokenInfo) {
        var _a, _b;
        const timingInfo = tokenInfo.secondsSinceCreation ? `(${tokenInfo.secondsSinceCreation}s post-launch)` : '';
        if (result.success) {
            this.stats.successfulBuys++;
            this.stats.totalSpent += this.config.buyAmountSol;
            if (result.tokensReceived) {
                this.stats.totalTokens += result.tokensReceived.toNumber();
            }
            console.log(`✅ AUTO-BUY SUCCESSFUL!`);
            console.log(`   🎯 Token: ${tokenInfo.mint.toString()}`);
            console.log(`   🧾 Signature: ${result.signature}`);
            console.log(`   🪙 Tokens Received: ${((_a = result.tokensReceived) === null || _a === void 0 ? void 0 : _a.toNumber()) || 'Unknown'}`);
            console.log(`   ⏱️ Execution Time: ${result.executionTimeMs}ms`);
            console.log(`   💲 Final Price: ${(_b = result.finalPrice) === null || _b === void 0 ? void 0 : _b.toFixed(8)} SOL`);
            console.log(`   🕐 Buy Timing: ${timingInfo}`);
        }
        else {
            console.log(`❌ AUTO-BUY FAILED!`);
            console.log(`   🎯 Token: ${tokenInfo.mint.toString()}`);
            console.log(`   ❌ Error: ${result.error}`);
            console.log(`   ⏱️ Execution Time: ${result.executionTimeMs}ms`);
            console.log(`   🕐 Buy Timing: ${timingInfo}`);
        }
        // Update average execution time
        const totalExecutions = this.stats.buyAttempts;
        this.stats.averageExecutionTime =
            (this.stats.averageExecutionTime * (totalExecutions - 1) + result.executionTimeMs) / totalExecutions;
    }
    /**
     * Schedule WebSocket reconnection with exponential backoff
     */
    scheduleReconnect() {
        if (!this.isActive || this.isReconnecting)
            return;
        this.isReconnecting = true;
        this.reconnectAttempts++;
        if (this.reconnectAttempts > this.maxReconnectAttempts) {
            console.error('💥 Max reconnection attempts reached. Bot stopping...');
            this.stop();
            return;
        }
        console.log(`🔄 Scheduling reconnection attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts} in ${this.reconnectDelay}ms`);
        setTimeout(() => {
            if (this.isActive) {
                this.connectWebSocket();
            }
        }, this.reconnectDelay);
        // Exponential backoff: 1s, 2s, 4s, 8s, 16s, 30s (max)
        this.reconnectDelay = Math.min(this.reconnectDelay * 2, 30000);
    }
    /**
     * Start periodic statistics logging
     */
    startStatsLogging() {
        const logInterval = setInterval(() => {
            if (!this.isActive) {
                clearInterval(logInterval);
                return;
            }
            this.stats.uptime = Date.now() - this.stats.startTime;
            this.logCurrentStats();
        }, 60000); // Log every minute
    }
    /**
     * Log current statistics
     */
    logCurrentStats() {
        const uptimeMinutes = Math.floor(this.stats.uptime / 60000);
        const successRate = this.stats.buyAttempts > 0 ?
            ((this.stats.successfulBuys / this.stats.buyAttempts) * 100).toFixed(1) : '0.0';
        console.log(`\n📊 === BOT STATISTICS ===`);
        console.log(`   ⏰ Uptime: ${uptimeMinutes} minutes`);
        console.log(`   🎯 Tokens Detected: ${this.stats.tokensDetected}`);
        console.log(`   🔄 Buy Attempts: ${this.stats.buyAttempts}`);
        console.log(`   ✅ Successful Buys: ${this.stats.successfulBuys}`);
        console.log(`   📈 Success Rate: ${successRate}%`);
        console.log(`   💰 Total Spent: ${this.stats.totalSpent.toFixed(4)} SOL`);
        console.log(`   ⚡ Avg Execution: ${this.stats.averageExecutionTime.toFixed(0)}ms`);
        console.log(`========================\n`);
    }
    /**
     * Log final statistics when stopping
     */
    logFinalStats() {
        console.log(`\n🏁 === FINAL STATISTICS ===`);
        this.logCurrentStats();
    }
    /**
     * Update bot filters
     */
    updateFilters(newFilters) {
        this.filters = Object.assign(Object.assign({}, this.filters), newFilters);
        console.log(`🔧 Bot filters updated:`, this.filters);
    }
    /**
     * Clean up seen tokens to prevent memory leaks
     */
    cleanupSeenTokens() {
        const beforeCount = this.seenTokens.size;
        // Keep only recent tokens (clear all for simplicity, or keep last 1000)
        if (this.seenTokens.size > 1000) {
            this.seenTokens.clear();
            console.log(`🧹 Cleaned up seen tokens. Before: ${beforeCount}, After: ${this.seenTokens.size}`);
        }
    }
    /**
     * Get current bot statistics
     */
    getStats() {
        return Object.assign(Object.assign({}, this.stats), { uptime: Date.now() - this.stats.startTime });
    }
    /**
     * Check if bot is currently active
     */
    isRunning() {
        return this.isActive;
    }
}
exports.PumpFunBot = PumpFunBot;
//# sourceMappingURL=pump-bot.js.map