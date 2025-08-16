"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RPC_ENDPOINT = exports.CONFIG = exports.POOL_DISCRIMINATOR = exports.PROGRAM_ID = exports.MEMORY = exports.TRADING = exports.NETWORK = void 0;
// Network configuration
exports.NETWORK = {
    MAX_CONNECTIONS: 5,
    RECONNECT_DELAY: 100,
    BATCH_SIZE: 10
};
// Trading configuration - FIXED: Normalized percentages
exports.TRADING = {
    MAX_SLIPPAGE: 0.05, // 5% as decimal (was 0.5 = 50%)
    EXECUTION_TIMEOUT: 500,
    MAX_RETRIES: 2,
    TAKE_PROFIT: 0.02, // 2% as decimal (was 5.0 = 500%)
    STOP_LOSS: -0.02 // -2% as decimal (was -2.0 = -200%)
};
// Memory configuration
exports.MEMORY = {
    CACHE_SIZE: 1000,
    POOL_SIZE: 100,
    GC_INTERVAL: 60000
};
// Program constants - FIXED: Correct pump.fun program ID
exports.PROGRAM_ID = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P";
exports.POOL_DISCRIMINATOR = [99, 117, 114, 118, 101, 95, 112, 111]; // curve_pool
// Main configuration
exports.CONFIG = {
    // Network configuration - HELIUS RPC
    RPC_HTTP_LIST: ["https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"],
    RPC_WSS_LIST: ["wss://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"],
    RPC_URL: process.env.SOLANA_RPC_URL || "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f",
    LOCAL_ONLY: false,
    PRIVATE_KEY_ENV_NAME: "SOLANA_PRIVATE_KEY",
    BUY_AMOUNT_LAMPORTS: 100000, // 0.0001 SOL = 0.01 cent
    // Trading parameters - FIXED: Normalized percentages
    PRICE_CHANGE_THRESHOLD: 0.01, // 1% price change threshold (as decimal 0.01)
    BUY_THRESHOLD: 0.005, // 0.5% buy threshold (as decimal 0.005)
    AUTO_TRADE_ENABLED: true, // ENABLED for real trading
    MAX_TRADES_PER_DAY: 1000, // High limit for 5-minute test
    TRADE_AMOUNT: 0.01, // 0.01 SOL per trade
    TAKE_PROFIT_PERCENTAGE: 0.02, // 2% profit target (as decimal 0.02)
    STOP_LOSS_PERCENTAGE: -0.02, // 2% stop loss (as decimal -0.02)
    MAX_RETRIES: 3,
    RETRY_DELAY: 1000, // 1 second
    AUTO_SELL_TIMEOUT: 10000, // 10 seconds timer
    // WebSocket configuration
    WS_RECONNECT_INTERVAL: 5000, // 5 seconds
    // Cache configuration
    MAX_CACHE_SIZE: 1000,
    CACHE_CLEANUP_INTERVAL: 3600000, // 1 hour
    // Position sizing
    BASE_POSITION_SIZE: 1.0, // Base position size in SOL
    MAX_POSITION_SIZE: 10.0 // Maximum position size in SOL
};
// Export RPC_ENDPOINT for backward compatibility
exports.RPC_ENDPOINT = exports.CONFIG.RPC_HTTP_LIST[0];
//# sourceMappingURL=config.js.map