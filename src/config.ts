/**
 * 🚀 PumpFun Sniper Bot - Optimized Configuration
 * ⚡ Type-safe, Environment-aware, Performance-optimized
 */

import { Connection, PublicKey } from '@solana/web3.js';

// 🔧 Environment Variables Helper
const getEnvVar = (key: string, defaultValue: string): string => 
    process.env[key] || defaultValue;

const getEnvNumber = (key: string, defaultValue: number): number => 
    Number(process.env[key]) || defaultValue;

const getEnvBoolean = (key: string, defaultValue: boolean): boolean => 
    process.env[key] ? process.env[key] === 'true' : defaultValue;

//  Program Constants - PumpFun Protocol
export const PROGRAM_ID = new PublicKey("6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P");
export const BONDING_CURVE_PROGRAM = new PublicKey("6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P");
export const POOL_DISCRIMINATOR = Buffer.from([99, 117, 114, 118, 101, 95, 112, 111]); // curve_pool

// Real-Time Connection Setup - از environment variable خوانده می‌شود
const RPC_URL = getEnvVar('RPC_HTTP_LIST', 'https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f').split(',')[0];
const WS_URL = getEnvVar('RPC_WS_URL', 'wss://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f');
export const connection = new Connection(RPC_URL, {
  wsEndpoint: WS_URL,
  commitment: 'processed', // سریع‌تر برای logs
});

export const PUMP_FUN_PROGRAM = new PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');

// 🚀 RPC Configuration - Multi-provider Setup for Reliability
const RPC_PROVIDERS = {
    HELIUS: {
        HTTP: getEnvVar('HELIUS_RPC_URL', 'https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f'),
        WSS: getEnvVar('HELIUS_WSS_URL', 'wss://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f')
    },
    QUICKNODE: {
        HTTP: getEnvVar('QUICKNODE_RPC_URL', 'https://api.mainnet-beta.solana.com'),
        WSS: getEnvVar('QUICKNODE_WSS_URL', 'wss://api.mainnet-beta.solana.com')
    },
    ALCHEMY: {
        HTTP: getEnvVar('ALCHEMY_RPC_URL', 'https://solana-mainnet.g.alchemy.com/v2/YOUR_API_KEY'),
        WSS: getEnvVar('ALCHEMY_WSS_URL', 'wss://solana-mainnet.g.alchemy.com/v2/YOUR_API_KEY')
    }
};

// 📊 Main Configuration - Environment-driven with Smart Defaults
export const CONFIG = {
    // 🌐 Network Settings - از environment variables خوانده می‌شود
    RPC_HTTP_LIST: getEnvVar('RPC_HTTP_LIST', 'https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f').split(','),
    RPC_WSS_LIST: getEnvVar('RPC_WS_URL', 'wss://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f').split(','),
    RPC_URL: getEnvVar('RPC_HTTP_LIST', 'https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f').split(',')[0],
    
    // 🔐 Security Settings
    PRIVATE_KEY_ENV_NAME: 'SOLANA_PRIVATE_KEY',
    LOCAL_ONLY: getEnvBoolean('LOCAL_ONLY', false),
    
    // 💰 Trading Parameters - Optimized for PumpFun
    BUY_AMOUNT_LAMPORTS: getEnvNumber('BUY_AMOUNT_LAMPORTS', 50000), // 0.00005 SOL (~$0.01)
    TRADE_AMOUNT: getEnvNumber('TRADE_AMOUNT', 0.005), // 0.005 SOL per trade
    MAX_TRADES_PER_DAY: getEnvNumber('MAX_TRADES_PER_DAY', 100), // Conservative limit
    
    // 📈 Profit/Loss Management
    TAKE_PROFIT_PERCENTAGE: getEnvNumber('TAKE_PROFIT', 0.25), // 25% profit target
    STOP_LOSS_PERCENTAGE: getEnvNumber('STOP_LOSS', -0.15), // -15% stop loss
    PRICE_CHANGE_THRESHOLD: getEnvNumber('PRICE_THRESHOLD', 0.02), // 2% threshold
    BUY_THRESHOLD: getEnvNumber('BUY_THRESHOLD', 0.01), // 1% buy threshold
    
    // ⚡ Performance Settings
    MAX_RETRIES: getEnvNumber('MAX_RETRIES', 3), // Better retry logic
    RETRY_DELAY: getEnvNumber('RETRY_DELAY', 500), // 500ms between retries
    AUTO_SELL_TIMEOUT: getEnvNumber('AUTO_SELL_TIMEOUT', 30000), // 30s auto-sell
    EXECUTION_TIMEOUT: getEnvNumber('EXECUTION_TIMEOUT', 2000), // 2s for reliability
    
    // 🔄 Connection Management
    WS_RECONNECT_INTERVAL: getEnvNumber('WS_RECONNECT_INTERVAL', 3000), // 3s reconnect
    CONNECTION_TIMEOUT: getEnvNumber('CONNECTION_TIMEOUT', 10000), // 10s timeout
    
    // 💾 Cache & Memory
    MAX_CACHE_SIZE: getEnvNumber('CACHE_SIZE', 2000), // Increased cache
    CACHE_CLEANUP_INTERVAL: getEnvNumber('CACHE_CLEANUP', 300000), // 5 minutes
    
    // 📍 Position Management
    BASE_POSITION_SIZE: getEnvNumber('BASE_POSITION', 0.0006), // 0.0006 SOL for testing
    MAX_POSITION_SIZE: getEnvNumber('MAX_POSITION', 0.1), // 0.1 SOL max
    MAX_CONCURRENT_POSITIONS: getEnvNumber('MAX_POSITIONS', 5), // Max 5 positions
    
    // 🎯 Trading Modes
    AUTO_TRADE_ENABLED: getEnvBoolean('AUTO_TRADE_ENABLED', false), // Use correct env var name
    SIMULATION_MODE: getEnvBoolean('SIMULATION_MODE', true), // Enabled by default
    DRY_RUN: getEnvBoolean('DRY_RUN', true), // Safe mode
    
    // 📊 Monitoring
    MONITORING_INTERVAL: getEnvNumber('MONITORING_INTERVAL', 1000), // 1s monitoring
    STATS_UPDATE_INTERVAL: getEnvNumber('STATS_INTERVAL', 5000), // 5s stats
    
    // 🔍 Detection Settings
    MIN_LIQUIDITY: getEnvNumber('MIN_LIQUIDITY', 1000), // Minimum $1000 liquidity
    MAX_MARKET_CAP: getEnvNumber('MAX_MARKET_CAP', 100000), // Max $100k market cap
    
    // 🛡️ Risk Management
    MAX_SLIPPAGE: getEnvNumber('MAX_SLIPPAGE', 0.03), // 3% - optimized for pump.fun
    EMERGENCY_STOP_LOSS: getEnvNumber('EMERGENCY_STOP', -0.50), // -50% emergency stop
    DAILY_LOSS_LIMIT: getEnvNumber('DAILY_LOSS_LIMIT', -0.10), // -10% daily loss limit
    
    // 🚨 Alert Settings
    TELEGRAM_ENABLED: getEnvBoolean('TELEGRAM_ENABLED', false),
    TELEGRAM_BOT_TOKEN: getEnvVar('TELEGRAM_BOT_TOKEN', ''),
    TELEGRAM_CHAT_ID: getEnvVar('TELEGRAM_CHAT_ID', ''),
    
    // 🔧 Advanced Settings
    PRIORITY_FEE: getEnvNumber('PRIORITY_FEE', 0.0001), // 0.0001 SOL priority fee (legacy)
    COMPUTE_UNIT_LIMIT: getEnvNumber('COMPUTE_UNITS', 200000), // 200k compute units
    COMPUTE_UNIT_PRICE: getEnvNumber('COMPUTE_PRICE', 1), // 1 micro-lamport per unit
    
    // 🚀 Priority Fee System (Chainstack-style)
    PRIORITY_FEES: {
        ENABLE_DYNAMIC: getEnvBoolean('PRIORITY_FEE_DYNAMIC', true), // Enable dynamic fees
        ENABLE_FIXED: getEnvBoolean('PRIORITY_FEE_FIXED', false), // Enable fixed fees
        FIXED_AMOUNT: getEnvNumber('PRIORITY_FEE_FIXED_AMOUNT', 100000), // Fixed fee in microlamports
        EXTRA_PERCENTAGE: getEnvNumber('PRIORITY_FEE_EXTRA_PERCENTAGE', 0.1), // 10% extra
        HARD_CAP: getEnvNumber('PRIORITY_FEE_HARD_CAP', 500000), // 0.5 SOL hard cap in microlamports
    } as const,
} as const;

// 📡 RPC Endpoint (Backward Compatibility)
export const RPC_ENDPOINT = CONFIG.RPC_HTTP_LIST[0];

// 🎯 Program IDs Export
export const PUMP_PROGRAM_ID = PROGRAM_ID.toString();
export const PUMP_BONDING_CURVE = BONDING_CURVE_PROGRAM.toString();

// 🔍 Configuration Validation Helper
export const validateConfig = (): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];
    
    // Check required environment variables
    if (!process.env.SOLANA_PRIVATE_KEY) {
        errors.push('❌ SOLANA_PRIVATE_KEY environment variable is required');
    }
    
    // Validate trading parameters
    if (CONFIG.TAKE_PROFIT_PERCENTAGE <= 0) {
        errors.push('❌ TAKE_PROFIT_PERCENTAGE must be positive');
    }
    
    if (CONFIG.STOP_LOSS_PERCENTAGE >= 0) {
        errors.push('❌ STOP_LOSS_PERCENTAGE must be negative');
    }
    
    if (CONFIG.MAX_SLIPPAGE <= 0 || CONFIG.MAX_SLIPPAGE > 1) {
        errors.push('❌ MAX_SLIPPAGE must be between 0 and 1');
    }
    
    // Validate RPC URLs format
    const urlPattern = /^(https?|wss?):\/\/.+/;
    if (!urlPattern.test(CONFIG.RPC_HTTP_LIST[0])) {
        errors.push('❌ Invalid RPC HTTP endpoint format');
    }
    
    // Check position sizes
    if (CONFIG.BASE_POSITION_SIZE <= 0) {
        errors.push('❌ BASE_POSITION_SIZE must be positive');
    }
    
    if (CONFIG.MAX_POSITION_SIZE < CONFIG.BASE_POSITION_SIZE) {
        errors.push('❌ MAX_POSITION_SIZE must be >= BASE_POSITION_SIZE');
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
};

// 📊 Export Development vs Production Configs
export const isDevelopment = process.env.NODE_ENV === 'development';
export const isProduction = process.env.NODE_ENV === 'production';

// 🛡️ Safe Config for Different Environments
export const SAFE_CONFIG = {
    DEVELOPMENT: {
        ...CONFIG,
        AUTO_TRADE_ENABLED: false,
        SIMULATION_MODE: true,
        DRY_RUN: true,
        TRADE_AMOUNT: 0.001, // Smaller amounts in dev
        MAX_TRADES_PER_DAY: 10
    },
    PRODUCTION: {
        ...CONFIG,
        SIMULATION_MODE: false,
        DRY_RUN: false
    }
};

// 🎯 Get Environment-specific Config
export const getConfig = () => {
    if (isDevelopment) return SAFE_CONFIG.DEVELOPMENT;
    if (isProduction) return SAFE_CONFIG.PRODUCTION;
    return CONFIG; // Default config
};

// 📝 Config Summary for Logging
export const getConfigSummary = () => ({
    environment: process.env.NODE_ENV || 'development',
    autoTradeEnabled: CONFIG.AUTO_TRADE_ENABLED,
    simulationMode: CONFIG.SIMULATION_MODE,
    dryRun: CONFIG.DRY_RUN,
    tradeAmount: CONFIG.TRADE_AMOUNT,
    profitTarget: `${(CONFIG.TAKE_PROFIT_PERCENTAGE * 100).toFixed(1)}%`,
    stopLoss: `${(CONFIG.STOP_LOSS_PERCENTAGE * 100).toFixed(1)}%`,
    maxSlippage: `${(CONFIG.MAX_SLIPPAGE * 100).toFixed(1)}%`,
    maxPositions: CONFIG.MAX_CONCURRENT_POSITIONS,
    rpcProvider: CONFIG.RPC_HTTP_LIST[0].includes('helius') ? 'Helius' : 
                 CONFIG.RPC_HTTP_LIST[0].includes('quicknode') ? 'QuickNode' :
                 CONFIG.RPC_HTTP_LIST[0].includes('alchemy') ? 'Alchemy' : 'Custom'
});
