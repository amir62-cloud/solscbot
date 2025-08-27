"use strict";
/**
 * 🚀 Advanced Pump.fun Sniper Bot - Main Entry Point
 *
 * Features:
 * - Real-time WebSocket token detection via pumpportal
 * - Automatic buying with configurable parameters
 * - Advanced filtering and risk management
 * - Modular Chainstack-style architecture
 * - Professional priority fee management
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PumpFunBot = exports.GLOBAL_ACCOUNTS = exports.EVENT_AUTHORITY = exports.FEE_RECIPIENT = exports.PumpFunCurveManager = exports.PumpFunInstructionBuilder = exports.getGlobalVolumeAccumulatorAddress = exports.findCreatorVaultAddress = exports.getCreatorFromLog = exports.findEventAuthorityPda = exports.getAssociatedBondingCurve = exports.findBondingCurvePda = exports.getRequiredAddressesForBuy = exports.PUMP_EVENT_AUTHORITY = exports.PUMP_FEE_ACCOUNT = exports.PUMP_GLOBAL_ACCOUNT = exports.PUMP_FUN_PROGRAM_ID = exports.PriorityFeePlugin = exports.FixedPriorityFee = exports.DynamicPriorityFee = exports.PriorityFeeManager = void 0;
const web3_js_1 = require("@solana/web3.js");
const pump_bot_1 = require("./pump-bot");
const manager_1 = require("./core/priority-fee/manager");
const config_1 = require("./config");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
// Enhanced Logger with colors and timestamps
const logger = {
    info: (message, data) => {
        const timestamp = new Date().toISOString();
        console.log(`\x1b[36m[${timestamp}] INFO:\x1b[0m ${message}`, data ? JSON.stringify(data, null, 2) : '');
    },
    success: (message, data) => {
        const timestamp = new Date().toISOString();
        console.log(`\x1b[32m[${timestamp}] SUCCESS:\x1b[0m ${message}`, data ? JSON.stringify(data, null, 2) : '');
    },
    error: (message, error) => {
        const timestamp = new Date().toISOString();
        console.error(`\x1b[31m[${timestamp}] ERROR:\x1b[0m ${message}`, (error === null || error === void 0 ? void 0 : error.message) || error || '');
    },
    warn: (message) => {
        const timestamp = new Date().toISOString();
        console.warn(`\x1b[33m[${timestamp}] WARN:\x1b[0m ${message}`);
    },
    timing: (phase, startTime) => {
        const duration = performance.now() - startTime;
        const timestamp = new Date().toISOString();
        console.log(`\x1b[35m[${timestamp}] ⏱️  TIMING:\x1b[0m ${phase} completed in ${duration.toFixed(2)}ms`);
        return performance.now();
    }
};
/**
 * Load wallet from private key
 */
function loadWallet() {
    try {
        // First try to load from JSON file
        const privateKeyPath = path_1.default.join(__dirname, '..', 'wallet-private-key.json');
        if (fs_1.default.existsSync(privateKeyPath)) {
            logger.info('Loading wallet from JSON file...');
            const privateKeyData = fs_1.default.readFileSync(privateKeyPath, 'utf8');
            const privateKeyArray = JSON.parse(privateKeyData);
            if (!Array.isArray(privateKeyArray) || privateKeyArray.length !== 64) {
                throw new Error('Invalid private key format in JSON file. Expected array of 64 numbers.');
            }
            const wallet = web3_js_1.Keypair.fromSecretKey(new Uint8Array(privateKeyArray));
            logger.success(`Wallet loaded successfully from JSON file: ${wallet.publicKey.toString()}`);
            return wallet;
        }
        // Fallback to environment variable
        if (process.env.SOLANA_PRIVATE_KEY) {
            logger.info('Loading wallet from environment variable...');
            const privateKeyBase64 = process.env.SOLANA_PRIVATE_KEY;
            const privateKeyBuffer = Buffer.from(privateKeyBase64, 'base64');
            if (privateKeyBuffer.length !== 64) {
                throw new Error('Invalid private key length in environment variable. Expected 64 bytes.');
            }
            const wallet = web3_js_1.Keypair.fromSecretKey(privateKeyBuffer);
            logger.success(`Wallet loaded successfully from environment: ${wallet.publicKey.toString()}`);
            return wallet;
        }
        throw new Error(`Private key not found in JSON file (${privateKeyPath}) or environment variable (SOLANA_PRIVATE_KEY)`);
    }
    catch (error) {
        logger.error('Failed to load wallet:', error);
        throw error;
    }
}
/**
 * Validate configuration and environment
 */
function validateEnvironment() {
    logger.info('🔍 Validating environment and configuration...');
    // Check RPC endpoint
    if (!config_1.CONFIG.RPC_URL) {
        throw new Error('RPC_URL is not configured');
    }
    // Check trading parameters
    if (config_1.CONFIG.BASE_POSITION_SIZE <= 0) {
        throw new Error('BASE_POSITION_SIZE must be greater than 0');
    }
    if (config_1.CONFIG.MAX_SLIPPAGE <= 0 || config_1.CONFIG.MAX_SLIPPAGE > 1) {
        throw new Error('MAX_SLIPPAGE must be between 0 and 1');
    }
    logger.success('Environment validation passed');
}
/**
 * Display startup banner and configuration
 */
function displayStartupInfo() {
    console.log('\n' + '='.repeat(60));
    console.log('🚀 PUMP.FUN SNIPER BOT - CHAINSTACK ARCHITECTURE');
    console.log('='.repeat(60));
    console.log(`📡 RPC Endpoint: ${config_1.CONFIG.RPC_URL}`);
    console.log(`💰 Position Size: ${config_1.CONFIG.BASE_POSITION_SIZE} SOL`);
    console.log(`📊 Max Slippage: ${(config_1.CONFIG.MAX_SLIPPAGE * 100).toFixed(1)}%`);
    console.log(`🔄 Max Retries: ${config_1.CONFIG.MAX_RETRIES}`);
    console.log(`🚀 Priority Fees: ${config_1.CONFIG.PRIORITY_FEES.ENABLE_DYNAMIC ? 'Dynamic' : 'Fixed'}`);
    console.log(`⚡ Max Priority Fee: ${config_1.CONFIG.PRIORITY_FEES.HARD_CAP} microlamports`);
    console.log('='.repeat(60) + '\n');
}
/**
 * Main application entry point
 */
async function main() {
    const startTime = performance.now();
    try {
        displayStartupInfo();
        // Step 1: Validate environment
        validateEnvironment();
        let nextTime = logger.timing('Environment Validation', startTime);
        // Step 2: Load wallet
        logger.info('🔑 Loading wallet...');
        const wallet = loadWallet();
        nextTime = logger.timing('Wallet Loading', nextTime);
        // Step 3: Initialize connection
        logger.info('🔗 Initializing Solana connection...');
        const connection = new web3_js_1.Connection(config_1.CONFIG.RPC_URL, 'confirmed');
        // Test connection
        const latestBlockhash = await connection.getLatestBlockhash();
        logger.success(`Connected to Solana RPC. Latest blockhash: ${latestBlockhash.blockhash.substring(0, 8)}...`);
        nextTime = logger.timing('Connection Setup', nextTime);
        // Step 4: Check wallet balance
        logger.info('💰 Checking wallet balance...');
        const balance = await connection.getBalance(wallet.publicKey);
        const balanceSol = balance / 1e9;
        if (balanceSol < config_1.CONFIG.BASE_POSITION_SIZE * 2) {
            logger.warn(`Low wallet balance: ${balanceSol.toFixed(4)} SOL. Recommended: at least ${(config_1.CONFIG.BASE_POSITION_SIZE * 2).toFixed(4)} SOL`);
        }
        else {
            logger.success(`Wallet balance: ${balanceSol.toFixed(4)} SOL`);
        }
        nextTime = logger.timing('Balance Check', nextTime);
        // Step 5: Initialize Priority Fee Manager
        let priorityFeeManager;
        if (config_1.CONFIG.PRIORITY_FEES.ENABLE_DYNAMIC || config_1.CONFIG.PRIORITY_FEES.ENABLE_FIXED) {
            logger.info('🚀 Initializing Priority Fee Manager...');
            priorityFeeManager = new manager_1.PriorityFeeManager(connection, config_1.CONFIG.PRIORITY_FEES.ENABLE_DYNAMIC, config_1.CONFIG.PRIORITY_FEES.ENABLE_FIXED, config_1.CONFIG.PRIORITY_FEES.FIXED_AMOUNT, config_1.CONFIG.PRIORITY_FEES.EXTRA_PERCENTAGE, config_1.CONFIG.PRIORITY_FEES.HARD_CAP);
            logger.success('Priority Fee Manager initialized');
        }
        nextTime = logger.timing('Priority Fee Setup', nextTime);
        // Step 6: Initialize PumpFunBot with custom configuration
        logger.info('🤖 Initializing PumpFunBot...');
        const botConfig = {
            buyAmountSol: config_1.CONFIG.BASE_POSITION_SIZE,
            maxSlippage: config_1.CONFIG.MAX_SLIPPAGE,
            maxRetries: config_1.CONFIG.MAX_RETRIES,
            stabilizationDelay: 0, // ❌ Removed: Now using real-time account validator
            usePriorityFee: config_1.CONFIG.PRIORITY_FEES.ENABLE_DYNAMIC || config_1.CONFIG.PRIORITY_FEES.ENABLE_FIXED,
            minLiquidity: 1.0, // Minimum 1 SOL liquidity
            maxMarketCap: 50.0 // Maximum 50 SOL market cap for entry
        };
        const bot = new pump_bot_1.PumpFunBot(connection, wallet, botConfig, priorityFeeManager);
        // Update wallet balance in trade logger
        const currentBalance = await connection.getBalance(wallet.publicKey);
        const currentBalanceSol = currentBalance / 1e9;
        // Note: The bot's trade logger will be automatically initialized with wallet info
        nextTime = logger.timing('Bot Initialization', nextTime);
        // Step 7: Setup graceful shutdown
        const shutdown = async () => {
            logger.info('🛑 Shutdown signal received. Stopping bot gracefully...');
            try {
                await bot.stop();
                logger.success('Bot stopped successfully');
                // Display final statistics
                const stats = bot.getStats();
                console.log('\n' + '='.repeat(50));
                console.log('📊 FINAL SESSION STATISTICS');
                console.log('='.repeat(50));
                console.log(`⏰ Total Uptime: ${Math.floor(stats.uptime / 60000)} minutes`);
                console.log(`🎯 Tokens Detected: ${stats.tokensDetected}`);
                console.log(`🔄 Buy Attempts: ${stats.buyAttempts}`);
                console.log(`✅ Successful Buys: ${stats.successfulBuys}`);
                console.log(`📈 Success Rate: ${stats.buyAttempts > 0 ? ((stats.successfulBuys / stats.buyAttempts) * 100).toFixed(1) : '0.0'}%`);
                console.log(`💰 Total Spent: ${stats.totalSpent.toFixed(4)} SOL`);
                console.log(`⚡ Avg Execution Time: ${stats.averageExecutionTime.toFixed(0)}ms`);
                console.log('='.repeat(50));
                process.exit(0);
            }
            catch (error) {
                logger.error('Error during shutdown:', error);
                process.exit(1);
            }
        };
        process.on('SIGINT', shutdown);
        process.on('SIGTERM', shutdown);
        // Step 8: Start the bot
        logger.info('🎯 Starting PumpFun Sniper Bot...');
        await bot.start();
        logger.timing('Total Startup', startTime);
        logger.success('🎯 Bot is now active and monitoring for new tokens!');
        // Keep the process alive
        process.stdin.resume();
    }
    catch (error) {
        logger.error('💥 Fatal error during startup:', error);
        process.exit(1);
    }
}
// Error handling for unhandled promises and exceptions
process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Rejection at:', promise);
    logger.error('Reason:', reason);
});
process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception:', error);
    process.exit(1);
});
// Start the application
if (require.main === module) {
    main().catch((error) => {
        logger.error('Application failed to start:', error);
        process.exit(1);
    });
}
// ============================================================================
// 📦 LIBRARY EXPORTS - Consolidated from all index.ts files
// ============================================================================
// Core exports
var manager_2 = require("./core/priority-fee/manager");
Object.defineProperty(exports, "PriorityFeeManager", { enumerable: true, get: function () { return manager_2.PriorityFeeManager; } });
var dynamic_fee_1 = require("./core/priority-fee/dynamic-fee");
Object.defineProperty(exports, "DynamicPriorityFee", { enumerable: true, get: function () { return dynamic_fee_1.DynamicPriorityFee; } });
var fixed_fee_1 = require("./core/priority-fee/fixed-fee");
Object.defineProperty(exports, "FixedPriorityFee", { enumerable: true, get: function () { return fixed_fee_1.FixedPriorityFee; } });
var dynamic_fee_2 = require("./core/priority-fee/dynamic-fee");
Object.defineProperty(exports, "PriorityFeePlugin", { enumerable: true, get: function () { return dynamic_fee_2.PriorityFeePlugin; } });
var pubkeys_1 = require("./core/pubkeys");
Object.defineProperty(exports, "PUMP_FUN_PROGRAM_ID", { enumerable: true, get: function () { return pubkeys_1.PUMP_FUN_PROGRAM_ID; } });
Object.defineProperty(exports, "PUMP_GLOBAL_ACCOUNT", { enumerable: true, get: function () { return pubkeys_1.PUMP_GLOBAL_ACCOUNT; } });
Object.defineProperty(exports, "PUMP_FEE_ACCOUNT", { enumerable: true, get: function () { return pubkeys_1.PUMP_FEE_ACCOUNT; } });
Object.defineProperty(exports, "PUMP_EVENT_AUTHORITY", { enumerable: true, get: function () { return pubkeys_1.PUMP_EVENT_AUTHORITY; } });
Object.defineProperty(exports, "getRequiredAddressesForBuy", { enumerable: true, get: function () { return pubkeys_1.getRequiredAddressesForBuy; } });
Object.defineProperty(exports, "findBondingCurvePda", { enumerable: true, get: function () { return pubkeys_1.findBondingCurvePda; } });
Object.defineProperty(exports, "getAssociatedBondingCurve", { enumerable: true, get: function () { return pubkeys_1.getAssociatedBondingCurve; } });
Object.defineProperty(exports, "findEventAuthorityPda", { enumerable: true, get: function () { return pubkeys_1.findEventAuthorityPda; } });
Object.defineProperty(exports, "getCreatorFromLog", { enumerable: true, get: function () { return pubkeys_1.getCreatorFromLog; } });
Object.defineProperty(exports, "findCreatorVaultAddress", { enumerable: true, get: function () { return pubkeys_1.findCreatorVaultAddress; } });
Object.defineProperty(exports, "getGlobalVolumeAccumulatorAddress", { enumerable: true, get: function () { return pubkeys_1.getGlobalVolumeAccumulatorAddress; } });
// Pump.fun platform exports
var instruction_builder_1 = require("./platforms/pumpfun/instruction-builder");
Object.defineProperty(exports, "PumpFunInstructionBuilder", { enumerable: true, get: function () { return instruction_builder_1.PumpFunInstructionBuilder; } });
var curve_manager_1 = require("./platforms/pumpfun/curve-manager");
Object.defineProperty(exports, "PumpFunCurveManager", { enumerable: true, get: function () { return curve_manager_1.PumpFunCurveManager; } });
// Legacy alias exports for backward compatibility
var pubkeys_2 = require("./core/pubkeys");
Object.defineProperty(exports, "FEE_RECIPIENT", { enumerable: true, get: function () { return pubkeys_2.PUMP_FEE_ACCOUNT; } });
Object.defineProperty(exports, "EVENT_AUTHORITY", { enumerable: true, get: function () { return pubkeys_2.PUMP_EVENT_AUTHORITY; } });
Object.defineProperty(exports, "GLOBAL_ACCOUNTS", { enumerable: true, get: function () { return pubkeys_2.PUMP_GLOBAL_ACCOUNT; } });
// Main bot class
var pump_bot_2 = require("./pump-bot");
Object.defineProperty(exports, "PumpFunBot", { enumerable: true, get: function () { return pump_bot_2.PumpFunBot; } });
//# sourceMappingURL=index.js.map