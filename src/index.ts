/**
 * 🚀 Advanced Pump.fun Sniper Bot - Main Entry Point
 * 
 * Features:
 * - Real-time WebSocket token detection via pumpporta             logger.info('📡 Initializing Solana connection...');
        const connection = new Connection(CONFIG.RPC_URL, 'confirmed');   // Step 3: Initialize connection
        logger.info('📡 Initializing Solana connection...');
        const connection = new Connection(CONFIG.RPC_URL, 'confirmed');   // Step 3: Initialize connection
        logger.info('📡 Initializing Solana connection...');
        const connection = new Connection(CONFIG.RPC_URL, 'confirmed');un
 * - Automatic buying with configurable parameters
 * - Advanced filtering and risk management
 * - Modular Chainstack-style architecture
 * - Professional priority fee management
 */

import { Connection, Keypair } from '@solana/web3.js';
import { PumpFunBot } from './pump-bot';
import { PriorityFeeManager } from './core/priority-fee/manager';
import { CONFIG } from './config';
import fs from 'fs';
import path from 'path';

// Enhanced Logger with colors and timestamps
const logger = {
    info: (message: string, data?: any) => {
        const timestamp = new Date().toISOString();
        console.log(`\x1b[36m[${timestamp}] INFO:\x1b[0m ${message}`, data ? JSON.stringify(data, null, 2) : '');
    },
    success: (message: string, data?: any) => {
        const timestamp = new Date().toISOString();
        console.log(`\x1b[32m[${timestamp}] SUCCESS:\x1b[0m ${message}`, data ? JSON.stringify(data, null, 2) : '');
    },
    error: (message: string, error?: any) => {
        const timestamp = new Date().toISOString();
        console.error(`\x1b[31m[${timestamp}] ERROR:\x1b[0m ${message}`, error?.message || error || '');
    },
    warn: (message: string) => {
        const timestamp = new Date().toISOString();
        console.warn(`\x1b[33m[${timestamp}] WARN:\x1b[0m ${message}`);
    },
    timing: (phase: string, startTime: number) => {
        const duration = performance.now() - startTime;
        const timestamp = new Date().toISOString();
        console.log(`\x1b[35m[${timestamp}] ⏱️  TIMING:\x1b[0m ${phase} completed in ${duration.toFixed(2)}ms`);
        return performance.now();
    }
};

/**
 * Load wallet from private key
 */
function loadWallet(): Keypair {
    try {
        // First try to load from environment variable
        if (process.env.SOLANA_PRIVATE_KEY) {
            logger.info('Loading wallet from environment variable...');
            const privateKeyBase64 = process.env.SOLANA_PRIVATE_KEY;
            const privateKeyBuffer = Buffer.from(privateKeyBase64, 'base64');
            
            if (privateKeyBuffer.length !== 64) {
                throw new Error('Invalid private key length in environment variable. Expected 64 bytes.');
            }
            
            const wallet = Keypair.fromSecretKey(privateKeyBuffer);
            logger.success(`Wallet loaded successfully from environment: ${wallet.publicKey.toString()}`);
            return wallet;
        }
        
        // Fallback to file-based loading
        const privateKeyPath = path.join(__dirname, '..', 'wallet-private-key.json');
        
        if (!fs.existsSync(privateKeyPath)) {
            throw new Error(`Private key not found in environment variable or file: ${privateKeyPath}`);
        }
        
        const privateKeyData = fs.readFileSync(privateKeyPath, 'utf8');
        const privateKeyArray = JSON.parse(privateKeyData);
        
        if (!Array.isArray(privateKeyArray) || privateKeyArray.length !== 64) {
            throw new Error('Invalid private key format. Expected array of 64 numbers.');
        }
        
        const wallet = Keypair.fromSecretKey(new Uint8Array(privateKeyArray));
        logger.success(`Wallet loaded successfully from file: ${wallet.publicKey.toString()}`);
        
        return wallet;
    } catch (error) {
        logger.error('Failed to load wallet:', error);
        throw error;
    }
}

/**
 * Validate configuration and environment
 */
function validateEnvironment(): void {
    logger.info('🔍 Validating environment and configuration...');
    
    // Check RPC endpoint
    if (!CONFIG.RPC_URL) {
        throw new Error('RPC_URL is not configured');
    }
    
    // Check trading parameters
    if (CONFIG.BASE_POSITION_SIZE <= 0) {
        throw new Error('BASE_POSITION_SIZE must be greater than 0');
    }
    
    if (CONFIG.MAX_SLIPPAGE <= 0 || CONFIG.MAX_SLIPPAGE > 1) {
        throw new Error('MAX_SLIPPAGE must be between 0 and 1');
    }
    
    logger.success('Environment validation passed');
}

/**
 * Display startup banner and configuration
 */
function displayStartupInfo(): void {
    console.log('\n' + '='.repeat(60));
    console.log('🚀 PUMP.FUN SNIPER BOT - CHAINSTACK ARCHITECTURE');
    console.log('='.repeat(60));
    console.log(`📡 RPC Endpoint: ${CONFIG.RPC_URL}`);
    console.log(`💰 Position Size: ${CONFIG.BASE_POSITION_SIZE} SOL`);
    console.log(`📊 Max Slippage: ${(CONFIG.MAX_SLIPPAGE * 100).toFixed(1)}%`);
    console.log(`🔄 Max Retries: ${CONFIG.MAX_RETRIES}`);
    console.log(`🚀 Priority Fees: ${CONFIG.PRIORITY_FEES.ENABLE_DYNAMIC ? 'Dynamic' : 'Fixed'}`);
    console.log(`⚡ Max Priority Fee: ${CONFIG.PRIORITY_FEES.HARD_CAP} microlamports`);
    console.log('='.repeat(60) + '\n');
}

/**
 * Main application entry point
 */
async function main(): Promise<void> {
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
        logger.info('� Initializing Solana connection...');
        const connection = new Connection(CONFIG.RPC_URL, 'confirmed');
        
        // Test connection
        const latestBlockhash = await connection.getLatestBlockhash();
        logger.success(`Connected to Solana RPC. Latest blockhash: ${latestBlockhash.blockhash.substring(0, 8)}...`);
        nextTime = logger.timing('Connection Setup', nextTime);
        
        // Step 4: Check wallet balance
        logger.info('💰 Checking wallet balance...');
        const balance = await connection.getBalance(wallet.publicKey);
        const balanceSol = balance / 1e9;
        
        if (balanceSol < CONFIG.BASE_POSITION_SIZE * 2) {
            logger.warn(`Low wallet balance: ${balanceSol.toFixed(4)} SOL. Recommended: at least ${(CONFIG.BASE_POSITION_SIZE * 2).toFixed(4)} SOL`);
        } else {
            logger.success(`Wallet balance: ${balanceSol.toFixed(4)} SOL`);
        }
        nextTime = logger.timing('Balance Check', nextTime);
        
        // Step 5: Initialize Priority Fee Manager
        let priorityFeeManager: PriorityFeeManager | undefined;
        if (CONFIG.PRIORITY_FEES.ENABLE_DYNAMIC || CONFIG.PRIORITY_FEES.ENABLE_FIXED) {
            logger.info('🚀 Initializing Priority Fee Manager...');
            priorityFeeManager = new PriorityFeeManager(
                connection,
                CONFIG.PRIORITY_FEES.ENABLE_DYNAMIC,
                CONFIG.PRIORITY_FEES.ENABLE_FIXED,
                CONFIG.PRIORITY_FEES.FIXED_AMOUNT,
                CONFIG.PRIORITY_FEES.EXTRA_PERCENTAGE,
                CONFIG.PRIORITY_FEES.HARD_CAP
            );
            logger.success('Priority Fee Manager initialized');
        }
        nextTime = logger.timing('Priority Fee Setup', nextTime);
        
        // Step 6: Initialize PumpFunBot with custom configuration
        logger.info('🤖 Initializing PumpFunBot...');
        const botConfig = {
            buyAmountSol: CONFIG.BASE_POSITION_SIZE,
            maxSlippage: CONFIG.MAX_SLIPPAGE,
            maxRetries: CONFIG.MAX_RETRIES,
            stabilizationDelay: 0, // ❌ Removed: Now using real-time account validator
            usePriorityFee: CONFIG.PRIORITY_FEES.ENABLE_DYNAMIC || CONFIG.PRIORITY_FEES.ENABLE_FIXED,
            minLiquidity: 1.0, // Minimum 1 SOL liquidity
            maxMarketCap: 50.0 // Maximum 50 SOL market cap for entry
        };
        
        const bot = new PumpFunBot(
            connection,
            wallet,
            botConfig,
            priorityFeeManager
        );
        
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
            } catch (error) {
                logger.error('Error during shutdown:', error);
                process.exit(1);
            }
        };
        
        process.on('SIGINT', shutdown);
        process.on('SIGTERM', shutdown);
        
        // Step 8: Start the bot
        logger.info('� Starting PumpFun Sniper Bot...');
        await bot.start();
        
        logger.timing('Total Startup', startTime);
        logger.success('🎯 Bot is now active and monitoring for new tokens!');
        
        // Keep the process alive
        process.stdin.resume();
        
    } catch (error) {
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
export { PriorityFeeManager } from './core/priority-fee/manager';
export { DynamicPriorityFee } from './core/priority-fee/dynamic-fee';
export { FixedPriorityFee } from './core/priority-fee/fixed-fee';
export { PriorityFeePlugin } from './core/priority-fee/dynamic-fee';
export { 
    PUMP_FUN_PROGRAM_ID, 
    PUMP_GLOBAL_ACCOUNT, 
    PUMP_FEE_ACCOUNT, 
    PUMP_EVENT_AUTHORITY,
    getRequiredAddressesForBuy,
    findBondingCurvePda,
    getAssociatedBondingCurve,
    findEventAuthorityPda
} from './core/pubkeys';

// Pump.fun platform exports
export { PumpFunInstructionBuilder } from './platforms/pumpfun/instruction-builder';
export { PumpFunCurveManager } from './platforms/pumpfun/curve-manager';

// Types
export type { BondingCurveState, DecodedBondingCurve } from './platforms/pumpfun/curve-manager';
export type { BuyInstructionParams } from './platforms/pumpfun/instruction-builder';
export type { SignatureProvider } from './pump-executor';

// Legacy alias exports for backward compatibility
export { 
    PUMP_FEE_ACCOUNT as FEE_RECIPIENT, 
    PUMP_EVENT_AUTHORITY as EVENT_AUTHORITY, 
    PUMP_GLOBAL_ACCOUNT as GLOBAL_ACCOUNTS 
} from './core/pubkeys';

// Main bot class
export { PumpFunBot } from './pump-bot';
