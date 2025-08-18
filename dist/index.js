"use strict";
/**
 * 🚀 PumpFun Sniper Bot - Main Application Entry Point
 * ⚡ Simplified, High-performance, Production-ready Bot
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.PumpfunSniperBot = void 0;
exports.main = main;
const events_1 = require("events");
const enhanced_detector_1 = require("./enhanced-detector");
const config_1 = require("./config");
const bot_manager_1 = require("./bot-manager");
// Simple Logger
const logger = {
    info: (message, data) => {
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] INFO: ${message}`, data ? JSON.stringify(data, null, 2) : '');
    },
    error: (message, error) => {
        const timestamp = new Date().toISOString();
        console.error(`[${timestamp}] ERROR: ${message}`, error || '');
    },
    warn: (message) => {
        const timestamp = new Date().toISOString();
        console.warn(`[${timestamp}] WARN: ${message}`);
    }
};
/**
 * 🤖 Main PumpFun Sniper Bot Class
 * Simplified architecture with core functionality
 */
class PumpfunSniperBot extends events_1.EventEmitter {
    constructor() {
        super();
        this.isRunning = false;
        this.startTime = 0;
        this.statsInterval = null;
        // Validate configuration on startup
        const { isValid, errors } = (0, config_1.validateConfig)();
        if (!isValid) {
            errors.forEach(err => logger.error(err));
            throw new Error('Invalid configuration. Please check your .env file.');
        }
        // Initialize core components
        this.detector = new enhanced_detector_1.EnhancedTokenDetector();
        this.manager = new bot_manager_1.BotManager({
            rpcUrl: config_1.CONFIG.RPC_URL,
            walletPrivateKey: process.env.SOLANA_PRIVATE_KEY || '',
            profitTarget: config_1.CONFIG.TAKE_PROFIT_PERCENTAGE,
            stopLoss: Math.abs(config_1.CONFIG.STOP_LOSS_PERCENTAGE),
            buyAmount: config_1.CONFIG.TRADE_AMOUNT,
            slippage: config_1.CONFIG.MAX_SLIPPAGE,
            priorityFee: config_1.CONFIG.PRIORITY_FEE,
            maxRetries: config_1.CONFIG.MAX_RETRIES,
            retryDelay: config_1.CONFIG.RETRY_DELAY,
            monitoringEnabled: true,
            ataReclaimEnabled: false
        });
        this.setupEventListeners();
        this.setupGracefulShutdown();
        logger.info('🤖 PumpfunSniperBot instance created.');
        logger.info('Configuration Summary:', (0, config_1.getConfigSummary)());
    }
    /**
     * 🚀 Starts the bot and all its components
     */
    async start() {
        if (this.isRunning) {
            logger.warn('Bot is already running.');
            return;
        }
        logger.info('🚀 Starting PumpFun Sniper Bot...');
        const startupTime = performance.now();
        try {
            // Initialize the bot manager
            await this.manager.initialize();
            // Start the token detector
            await this.detector.startLogMonitoring();
            this.isRunning = true;
            this.startTime = Date.now();
            this.startStatsMonitoring();
            const duration = (performance.now() - startupTime).toFixed(2);
            logger.info(`✅ Bot started successfully in ${duration}ms.`);
            this.emit('started');
        }
        catch (error) {
            logger.error('❌ Bot startup failed:', error);
            this.isRunning = false;
            throw error;
        }
    }
    /**
     * 🛑 Stops the bot and performs graceful shutdown
     */
    async stop() {
        if (!this.isRunning) {
            logger.warn('Bot is not running.');
            return;
        }
        logger.info('🛑 Initiating graceful shutdown...');
        if (this.statsInterval) {
            clearInterval(this.statsInterval);
        }
        await this.detector.stopLogMonitoring();
        await this.manager.shutdown();
        this.isRunning = false;
        const uptime = ((Date.now() - this.startTime) / 1000).toFixed(2);
        logger.info(`✅ Bot stopped gracefully after ${uptime} seconds.`);
        this.emit('stopped');
    }
    /**
     * 🔗 Sets up event listeners between components
     */
    setupEventListeners() {
        // Listen for new tokens from the detector
        this.detector.on('tokenDetected', (tokenInfo) => {
            logger.info(`🎯 Token Detected: ${tokenInfo.tokenAddress}. Forwarding to manager...`);
            this.manager.processBuyRequest({
                tokenAddress: tokenInfo.tokenAddress,
                timestamp: Date.now(),
                priority: 'immediate'
            });
        });
        // Listen for successful buys from the manager
        this.manager.on('buySuccess', (result) => {
            logger.info(`✅ Buy successful for ${result.mint}`, { signature: result.signature });
            this.emit('tradeCompleted', result);
        });
        // Listen for failed buys from the manager
        this.manager.on('buyFailed', (result) => {
            logger.error(`❌ Buy failed for ${result.mint}`, { error: result.error });
            this.emit('tradeFailed', result);
        });
        // Forward errors from components
        this.detector.on('error', (error) => logger.error('Detector Error:', error));
        this.manager.on('error', (error) => logger.error('Manager Error:', error));
    }
    /**
     * 📊 Starts periodic statistics monitoring
     */
    startStatsMonitoring() {
        this.statsInterval = setInterval(() => {
            const stats = this.getStats();
            logger.info(`📊 Stats Update: Positions=${stats.activePositions}, P/L=${stats.netProfit.toFixed(4)} SOL, Uptime=${stats.uptime}`);
        }, config_1.CONFIG.STATS_UPDATE_INTERVAL || 30000);
    }
    /**
     * 📈 Retrieves current bot statistics
     */
    getStats() {
        const managerStats = this.manager.getStats();
        const uptimeSeconds = this.isRunning ? (Date.now() - this.startTime) / 1000 : 0;
        return {
            isRunning: this.isRunning,
            startTime: this.startTime,
            uptime: `${Math.floor(uptimeSeconds / 3600)}h ${Math.floor((uptimeSeconds % 3600) / 60)}m ${Math.floor(uptimeSeconds % 60)}s`,
            tradesInitiated: managerStats.tradesInitiated || 0,
            tradesSucceeded: managerStats.tradesSucceeded || 0,
            tradesFailed: managerStats.tradesFailed || 0,
            netProfit: managerStats.netProfit || 0,
            walletAddress: this.manager.getWalletAddress(),
            solBalance: managerStats.solBalance || 0,
            activePositions: managerStats.activePositions || 0,
            rpcEndpoint: config_1.CONFIG.RPC_URL,
        };
    }
    /**
     * 🛡️ Setup graceful shutdown handlers
     */
    setupGracefulShutdown() {
        const shutdown = async () => {
            logger.info('Shutdown signal received. Stopping bot...');
            await this.stop();
            process.exit(0);
        };
        process.on('SIGINT', shutdown);
        process.on('SIGTERM', shutdown);
        process.on('uncaughtException', async (error) => {
            logger.error('💥 Uncaught Exception:', error);
            await this.stop();
            process.exit(1);
        });
        process.on('unhandledRejection', (reason) => {
            logger.error('🔥 Unhandled Promise Rejection:', reason);
        });
    }
}
exports.PumpfunSniperBot = PumpfunSniperBot;
/**
 * 🎯 Simple main function for CLI usage
 */
async function main() {
    const bot = new PumpfunSniperBot();
    try {
        // Start the bot
        await bot.start();
        // Log startup success
        logger.info('🎉 PumpFun Sniper Bot is running!');
        logger.info('Press Ctrl+C to stop');
        // Keep alive
        process.on('SIGINT', async () => {
            logger.info('🛑 Shutdown signal received...');
            await bot.stop();
            process.exit(0);
        });
    }
    catch (error) {
        logger.error('❌ Bot startup failed:', error);
        process.exit(1);
    }
}
// Export the main class as default
exports.default = PumpfunSniperBot;
//# sourceMappingURL=index.js.map