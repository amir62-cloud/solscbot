"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BotManager = void 0;
const events_1 = require("events");
const web3_js_1 = require("@solana/web3.js");
const bn_js_1 = __importDefault(require("bn.js"));
const pump_executor_1 = require("./pump-executor");
const connection_1 = require("./connection");
const error_handler_1 = require("./error-handler");
const config_1 = require("./config");
/**
 * Main bot manager coordinating all components for parallel trading
 * Manages token detection, wallet coordination, and trade execution
 */
class BotManager extends events_1.EventEmitter {
    constructor(walletManager, config) {
        super();
        this.executors = new Map();
        this.isRunning = false;
        this.activePositions = new Map(); // wallet -> mints
        this.walletManager = walletManager;
        this.config = config;
        this.connection = connection_1.ConnectionManager.getInstance();
        // Initialize executors for each wallet
        this.initializeExecutors();
        console.log(`🤖 BotManager initialized with ${this.executors.size} wallets`);
    }
    /**
     * Public method for handling detected tokens from external detector
     */
    async handleDetectedToken(tokenData) {
        if (!this.isRunning)
            return;
        const mintAddress = (tokenData === null || tokenData === void 0 ? void 0 : tokenData.tokenAddress) || (tokenData === null || tokenData === void 0 ? void 0 : tokenData.mint) || '';
        if (!mintAddress) {
            console.warn('⚠️ Detected token event missing mint address:', tokenData);
            return;
        }
        console.log(`🎯 New token detected: ${mintAddress}`);
        if (this.config.enableParallelTrading) {
            await this.executeParallelTrades(mintAddress);
        }
        else {
            await this.executeSequentialTrades(mintAddress);
        }
    }
    /**
     * Initialize trade executors for all wallets from WalletManager
     */
    async initializeExecutors() {
        try {
            const keypairs = this.walletManager.getKeypairs();
            if (keypairs.length === 0) {
                console.error('❌ No wallets found in WalletManager. Please check your configuration.');
                return;
            }
            for (const keypair of keypairs) {
                try {
                    const executor = new pump_executor_1.PumpExecutor(keypair, this.connection.getConnection());
                    const walletAddress = keypair.publicKey.toString();
                    this.executors.set(walletAddress, executor);
                    this.activePositions.set(walletAddress, new Set());
                    console.log(`✅ Executor initialized for wallet: ${walletAddress}`);
                }
                catch (error) {
                    console.error(`❌ Failed to initialize executor for wallet:`, error);
                }
            }
        }
        catch (error) {
            console.error('❌ Failed to initialize executors:', error);
        }
    }
    /**
     * Execute trades in parallel across all wallets
     */
    async executeParallelTrades(mintAddress) {
        const availableWallets = this.getAvailableWallets();
        if (availableWallets.length === 0) {
            console.log('⚠️ No available wallets for trading');
            return;
        }
        console.log(`🚀 Executing parallel trades on ${availableWallets.length} wallets`);
        // Create trade promises for all available wallets
        const tradePromises = availableWallets.map(walletAddress => this.executeTrade(walletAddress, mintAddress));
        // Execute all trades in parallel
        const results = await Promise.allSettled(tradePromises);
        // Process results
        results.forEach((result, index) => {
            var _a;
            const walletAddress = availableWallets[index];
            if (result.status === 'fulfilled') {
                console.log(`✅ Trade successful for wallet ${walletAddress}:`, result.value);
                this.emit('tradeSuccess', result.value);
            }
            else {
                // لاگ کردن خطای کامل (BotError object) به جای فقط message
                console.error(`❌ Trade failed for wallet ${walletAddress}:`, result.reason);
                this.emit('tradeFailed', {
                    walletAddress,
                    mintAddress,
                    error: ((_a = result.reason) === null || _a === void 0 ? void 0 : _a.message) || 'Unknown error'
                });
            }
        });
    }
    /**
     * Execute trades sequentially (fallback mode)
     */
    async executeSequentialTrades(mintAddress) {
        const availableWallets = this.getAvailableWallets();
        for (const walletAddress of availableWallets) {
            try {
                const result = await this.executeTrade(walletAddress, mintAddress);
                console.log(`✅ Sequential trade successful for ${walletAddress}:`, result);
                this.emit('tradeSuccess', result);
                // Small delay between trades to avoid overwhelming RPC
                await new Promise(resolve => setTimeout(resolve, 100));
            }
            catch (error) {
                console.error(`❌ Sequential trade failed for ${walletAddress}:`, error);
                this.emit('tradeFailed', {
                    walletAddress,
                    mintAddress,
                    error: error instanceof Error ? error.message : 'Unknown error'
                });
            }
        }
    }
    /**
     * Execute single trade for a specific wallet with retry logic
     */
    async executeTrade(walletAddress, mintAddress) {
        const executor = this.executors.get(walletAddress);
        if (!executor) {
            throw new Error(`No executor found for wallet ${walletAddress}`);
        }
        // Check position limits
        const activePositions = this.activePositions.get(walletAddress);
        if (activePositions && activePositions.size >= this.config.maxPositionsPerWallet) {
            throw new Error(`Wallet ${walletAddress} has reached max positions limit`);
        }
        // از ErrorHandler.withRetry برای افزایش پایداری استفاده می‌کنیم
        return error_handler_1.ErrorHandler.withRetry(async () => {
            // تبدیل دقیق SOL به lamports
            const lamports = Math.floor(this.config.buyAmountSol * 1e9);
            const tradeParams = {
                mint: new web3_js_1.PublicKey(mintAddress),
                amount: new bn_js_1.default(lamports),
                slippagePercent: this.config.slippagePercent,
                creator: new web3_js_1.PublicKey('11111111111111111111111111111111') // Dummy creator for manual trades
            };
            // Execute the trade
            const result = await executor.buyTokens(tradeParams);
            // Track position
            activePositions === null || activePositions === void 0 ? void 0 : activePositions.add(mintAddress);
            return {
                walletAddress,
                mintAddress,
                signature: result.signature,
                tokensReceived: result.tokensReceived.toString(),
                solAmount: this.config.buyAmountSol,
                success: true
            };
        }, config_1.CONFIG.MAX_RETRIES || 3, { context: `buy-${mintAddress}`, wallet: walletAddress });
    }
    /**
     * Get wallets available for trading (not at position limit)
     */
    getAvailableWallets() {
        const available = [];
        for (const [walletAddress, positions] of this.activePositions) {
            if (positions.size < this.config.maxPositionsPerWallet) {
                available.push(walletAddress);
            }
        }
        return available;
    }
    /**
     * Start the bot
     */
    async start() {
        if (this.isRunning) {
            console.log('⚠️ Bot is already running');
            return;
        }
        try {
            // Test connection
            const isHealthy = await this.connection.testConnection();
            if (!isHealthy) {
                throw new Error('Connection health check failed');
            }
            this.isRunning = true;
            console.log('🟢 Bot started successfully');
            this.emit('started');
        }
        catch (error) {
            console.error('❌ Failed to start bot:', error);
            this.emit('error', error);
            throw error;
        }
    }
    /**
     * Stop the bot
     */
    async stop() {
        if (!this.isRunning) {
            console.log('⚠️ Bot is not running');
            return;
        }
        try {
            this.isRunning = false;
            console.log('🔴 Bot stopped');
            this.emit('stopped');
        }
        catch (error) {
            console.error('❌ Error stopping bot:', error);
            this.emit('error', error);
        }
    }
    /**
     * Get bot status
     */
    getStatus() {
        return {
            isRunning: this.isRunning,
            totalWallets: this.executors.size,
            availableWallets: this.getAvailableWallets().length,
            activePositions: Array.from(this.activePositions.entries()).map(([wallet, positions]) => ({
                wallet,
                positionCount: positions.size
            })),
            config: this.config
        };
    }
    /**
     * Update bot configuration
     */
    updateConfig(newConfig) {
        this.config = Object.assign(Object.assign({}, this.config), newConfig);
        console.log('⚙️ Bot configuration updated:', this.config);
        this.emit('configUpdated', this.config);
    }
}
exports.BotManager = BotManager;
exports.default = BotManager;
//# sourceMappingURL=bot-manager.js.map