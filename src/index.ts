/**
 * 🚀 Main entry point for the Solana Sniper Bot
 * 🔥 Mode: WebSocket Detection ONLY
 */

const { EnhancedTokenDetector } = require('./enhanced-detector');
const { CONFIG, validateConfig, getConfigSummary } = require('./config');
const { BotManager } = require('./bot-manager');
const { WalletManager } = require('./wallet-manager');

// Simple Logger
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

async function main() {
    logger.info('🤖 Starting Solana Sniper Bot...');
    
    const startTime = performance.now();

    try {
        // Step 1: Validate Configuration
        validateConfig();
        logger.info('✅ Configuration validated successfully.');
        console.log(getConfigSummary());
        
        let nextTime = logger.timing('Config Validation', startTime);

        // Step 2: Initialize the detector (WebSocket ONLY)
        logger.info('🔥 Mode: WebSocket Detection ONLY');
        const detector = new EnhancedTokenDetector();
        
        nextTime = logger.timing('Detector Initialization', nextTime);

        // Step 3: Initialize Wallet Manager
        const walletManager = WalletManager.getInstance();
        
        nextTime = logger.timing('Wallet Initialization', nextTime);

        // Step 4: Create BotManager with all dependencies
        const botConfig = {
            buyAmountSol: CONFIG.TRADE_AMOUNT,
            slippagePercent: CONFIG.MAX_SLIPPAGE,
            maxPositionsPerWallet: 3,
            enableParallelTrading: true,
            priorityFee: CONFIG.PRIORITY_FEE
        };
        const botManager = new BotManager(walletManager, botConfig);
        
        logger.timing('BotManager Setup', nextTime);

        // Step 5: Start the bot's components
        await botManager.start();
        
        // Listen for tokens from the detector
        detector.on('tokenDetected', (tokenInfo: any) => {
            logger.info(`🎯 Token Detected: ${tokenInfo.tokenAddress}. Forwarding to manager...`);
            botManager.handleDetectedToken(tokenInfo);
        });
        
        await detector.startLogMonitoring();

        logger.info('✅ Bot is running successfully. Waiting for new tokens...');

        // Graceful shutdown handler
        process.on('SIGINT', async () => {
            logger.info('🛑 SIGINT received. Shutting down gracefully...');
            await detector.stopLogMonitoring();
            await botManager.stop();
            process.exit(0);
        });

    } catch (error) {
        logger.error('❌ A critical error occurred during startup:', error);
        process.exit(1);
    }
}

// Execute the main function
main();
