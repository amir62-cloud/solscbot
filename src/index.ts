/**
 * 🚀 PumpFun Sniper Bot - Main Application Entry Point
 * ⚡ Simplified, High-performance, Production-ready Bot
 */

import { EventEmitter } from 'events';
import { EnhancedTokenDetector, TokenDetection } from './enhanced-detector';
import { CONFIG, validateConfig, getConfigSummary } from './config';
import { BotManager, BotConfig } from './bot-manager';
import { WalletManager } from './wallet-manager';

// Type Definitions
export interface BotStats {
    isRunning: boolean;
    startTime: number;
    uptime: string;
    tradesInitiated: number;
    tradesSucceeded: number;
    tradesFailed: number;
    netProfit: number;
    walletAddress: string;
    solBalance: number;
    activePositions: number;
    rpcEndpoint: string;
}

// Enhanced Logger with Timing
const logger = {
    info: (message: string, data?: any) => {
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] INFO: ${message}`, data ? JSON.stringify(data, null, 2) : '');
    },
    error: (message: string, error?: any) => {
        const timestamp = new Date().toISOString();
        console.error(`[${timestamp}] ERROR: ${message}`, error || '');
    },
    warn: (message: string) => {
        const timestamp = new Date().toISOString();
        console.warn(`[${timestamp}] WARN: ${message}`);
    },
    timing: (phase: string, startTime: number) => {
        const duration = performance.now() - startTime;
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] ⏱️  TIMING: ${phase} completed in ${duration.toFixed(2)}ms`);
        return performance.now();
    }
};

/**
 * 🤖 Main PumpFun Sniper Bot Class
 * Simplified architecture with core functionality
 */
export class PumpfunSniperBot extends EventEmitter {
    private isRunning = false;
    private startTime: number = 0;
    
    private detector: EnhancedTokenDetector;
    private manager: BotManager;
    private statsInterval: NodeJS.Timeout | null = null;

    constructor() {
        super();
        
        // Validate configuration on startup
        const { isValid, errors } = validateConfig();
        if (!isValid) {
            errors.forEach(err => logger.error(err));
            throw new Error('Invalid configuration. Please check your .env file.');
        }

        // Initialize core components
        this.detector = new EnhancedTokenDetector();
        
        // Create simple bot config for testing
        const botConfig: BotConfig = {
            buyAmountSol: CONFIG.TRADE_AMOUNT,
            slippagePercent: CONFIG.MAX_SLIPPAGE,
            maxPositionsPerWallet: 3,
            enableParallelTrading: (CONFIG as any).PARALLEL_TRADING ?? true, // از CONFIG با fallback
            priorityFee: CONFIG.PRIORITY_FEE
        };

        // Create a simple wallet manager instance for testing
        const walletManager = WalletManager.getInstance();
        
        this.manager = new BotManager(walletManager, botConfig);

        this.setupEventListeners();
        this.setupGracefulShutdown();
        
        logger.info('🤖 PumpfunSniperBot instance created.');
        logger.info('Configuration Summary:', getConfigSummary());
    }

    /**
     * 🚀 Starts the bot and all its components
     */
    public async start(): Promise<void> {
        if (this.isRunning) {
            logger.warn('Bot is already running.');
            return;
        }

        logger.info('🚀 Starting PumpFun Sniper Bot...');
        const startupTime = performance.now();

        try {
            // Test connection
            await this.manager.start();

            // Start the token detector  
            await this.detector.startLogMonitoring();

            this.isRunning = true;
            this.startTime = Date.now();
            this.startStatsMonitoring();

            const duration = (performance.now() - startupTime).toFixed(2);
            logger.info(`✅ Bot started successfully in ${duration}ms.`);
            this.emit('started');

        } catch (error) {
            logger.error('❌ Bot startup failed:', error);
            this.isRunning = false;
            throw error;
        }
    }

    /**
     * 🛑 Stops the bot and performs graceful shutdown
     */
    public async stop(): Promise<void> {
        if (!this.isRunning) {
            logger.warn('Bot is not running.');
            return;
        }

        logger.info('🛑 Initiating graceful shutdown...');
        
        if (this.statsInterval) {
            clearInterval(this.statsInterval);
            this.statsInterval = null; // جلوگیری از نشت حافظه
        }

        await this.detector.stopLogMonitoring();
        await this.manager.stop();

        this.isRunning = false;
        const uptime = ((Date.now() - this.startTime) / 1000).toFixed(2);
        logger.info(`✅ Bot stopped gracefully after ${uptime} seconds.`);
        this.emit('stopped');
    }

    /**
     * 🔗 Sets up event listeners between components
     */
    private setupEventListeners(): void {
        // Listen for new tokens from the detector
        this.detector.on('tokenDetected', (tokenInfo: TokenDetection) => {
            const detectionTime = performance.now();
            logger.info(`🎯 Token Detected: ${tokenInfo.tokenAddress}. Processing...`);
            logger.timing('Token Detection', detectionTime);
            
            // Forward to BotManager for immediate processing
            const processingStart = performance.now();
            this.manager.handleDetectedToken(tokenInfo);
            logger.timing('Forward to BotManager', processingStart);
        });

        // Listen for successful buys from the manager
        this.manager.on('tradeSuccess', (result) => {
            logger.info(`✅ Trade successful`, { result });
            this.emit('tradeCompleted', result);
        });

        // Listen for failed buys from the manager
        this.manager.on('tradeFailed', (result) => {
            logger.error(`❌ Trade failed`, { result });
            this.emit('tradeFailed', result);
        });

        // Forward errors from components
        this.detector.on('error', (error) => logger.error('Detector Error:', error));
        this.manager.on('error', (error) => logger.error('Manager Error:', error));
    }

    /**
     * 📊 Starts periodic statistics monitoring
     */
    private startStatsMonitoring(): void {
        this.statsInterval = setInterval(() => {
            const stats = this.getStats();
            logger.info(`📊 Stats Update: Positions=${stats.activePositions}, P/L=${stats.netProfit.toFixed(4)} SOL, Uptime=${stats.uptime}`);
        }, CONFIG.STATS_UPDATE_INTERVAL || 30000);
    }

    /**
     * 📈 Retrieves current bot statistics
     */
    public getStats(): BotStats {
        const managerStatus = this.manager.getStatus();
        const uptimeSeconds = this.isRunning ? (Date.now() - this.startTime) / 1000 : 0;
        
        return {
            isRunning: this.isRunning,
            startTime: this.startTime,
            uptime: `${Math.floor(uptimeSeconds / 3600)}h ${Math.floor((uptimeSeconds % 3600) / 60)}m ${Math.floor(uptimeSeconds % 60)}s`,
            tradesInitiated: 0, // These would need to be tracked
            tradesSucceeded: 0,
            tradesFailed: 0,
            netProfit: 0,
            walletAddress: process.env.SOLANA_PRIVATE_KEY ? 'Configured' : 'Not configured',
            solBalance: 0, // Would need to be fetched
            activePositions: managerStatus.activePositions?.length || 0,
            rpcEndpoint: (CONFIG as any).RPC_URL ?? (CONFIG as any).RPC_HTTP_LIST?.[0] ?? 'Unknown',
        };
    }

    /**
     * 🛡️ Setup graceful shutdown handlers
     */
    private setupGracefulShutdown(): void {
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

/**
 * 🎯 Simple main function for CLI usage
 */
export async function main(): Promise<void> {
    const bot = new PumpfunSniperBot();
    
    try {
        // Start the bot
        await bot.start();
        
        // Log startup success
        logger.info('🎉 PumpFun Sniper Bot is running!');
        logger.info('Press Ctrl+C to stop');
        
        // Signal handlers are already set up in setupGracefulShutdown()
        // No need for duplicate SIGINT handler here
        
    } catch (error) {
        logger.error('❌ Bot startup failed:', error);
        process.exit(1);
    }
}

// Export the main class as default
export default PumpfunSniperBot;

// Auto-run main function
main().catch(console.error);
