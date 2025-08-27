"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CONFIG = exports.connection = exports.POOL_DISCRIMINATOR = exports.PUMP_EVENT_AUTHORITY = exports.PUMP_GLOBAL_ACCOUNT = exports.GLOBAL = exports.FEE_RECIPIENT = exports.PUMP_FEE_ACCOUNT = exports.PUMP_FUN_ACCOUNT = exports.BONDING_CURVE_PROGRAM = exports.PROGRAM_ID = exports.PUMP_FUN_PROGRAM_ID = exports.PUMP_FUN_PROGRAM = exports.METADATA_PROGRAM_ID = exports.ASSOCIATED_TOKEN_PROGRAM_ID = exports.TOKEN_PROGRAM_ID = void 0;
const web3_js_1 = require("@solana/web3.js");
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment variables first
dotenv_1.default.config();
// Environment helper functions
const getEnvVar = (key, defaultValue) => process.env[key] || defaultValue;
const getEnvNumber = (key, defaultValue) => Number(process.env[key]) || defaultValue;
const getEnvBoolean = (key, defaultValue) => process.env[key] ? process.env[key] === 'true' : defaultValue;
// Standard Solana Program IDs
exports.TOKEN_PROGRAM_ID = new web3_js_1.PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");
exports.ASSOCIATED_TOKEN_PROGRAM_ID = new web3_js_1.PublicKey("ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL");
exports.METADATA_PROGRAM_ID = new web3_js_1.PublicKey("metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s");
// PumpFun Protocol Constants
exports.PUMP_FUN_PROGRAM = new web3_js_1.PublicKey("6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P");
exports.PUMP_FUN_PROGRAM_ID = exports.PUMP_FUN_PROGRAM;
exports.PROGRAM_ID = exports.PUMP_FUN_PROGRAM;
exports.BONDING_CURVE_PROGRAM = exports.PUMP_FUN_PROGRAM;
// PumpFun Account Constants  
exports.PUMP_FUN_ACCOUNT = new web3_js_1.PublicKey("Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1");
exports.PUMP_FEE_ACCOUNT = exports.PUMP_FUN_ACCOUNT;
exports.FEE_RECIPIENT = new web3_js_1.PublicKey("CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM");
exports.GLOBAL = new web3_js_1.PublicKey("4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf");
exports.PUMP_GLOBAL_ACCOUNT = exports.GLOBAL;
exports.PUMP_EVENT_AUTHORITY = new web3_js_1.PublicKey("Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1");
exports.POOL_DISCRIMINATOR = Buffer.from([99, 117, 114, 118, 101, 95, 112, 111]);
// Connection Setup
const RPC_URL = getEnvVar('RPC_HTTP_LIST', 'https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f').split(',')[0];
const WS_URL = getEnvVar('RPC_WS_URL', 'wss://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f');
exports.connection = new web3_js_1.Connection(RPC_URL, {
    wsEndpoint: WS_URL,
    commitment: 'processed',
});
// Configuration
exports.CONFIG = {
    RPC_HTTP_LIST: getEnvVar('RPC_HTTP_LIST', 'https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f').split(','),
    RPC_WSS_LIST: getEnvVar('RPC_WS_URL', 'wss://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f').split(','),
    RPC_URL: getEnvVar('RPC_HTTP_LIST', 'https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f').split(',')[0],
    PRIVATE_KEY_ENV_NAME: 'SOLANA_PRIVATE_KEY',
    LOCAL_ONLY: getEnvBoolean('LOCAL_ONLY', false),
    BUY_AMOUNT_LAMPORTS: getEnvNumber('BUY_AMOUNT_LAMPORTS', 50000),
    TRADE_AMOUNT: getEnvNumber('TRADE_AMOUNT', 0.005),
    BASE_POSITION_SIZE: getEnvNumber('BASE_POSITION', 0.005), // Changed from BASE_POSITION_SIZE to BASE_POSITION
    MAX_SLIPPAGE: getEnvNumber('MAX_SLIPPAGE', 0.15), // Added 15%
    MAX_RETRIES: getEnvNumber('MAX_RETRIES', 3), // Added
    MAX_TRADES_PER_DAY: getEnvNumber('MAX_TRADES_PER_DAY', 100),
    TAKE_PROFIT_PERCENTAGE: getEnvNumber('TAKE_PROFIT', 0.25),
    STOP_LOSS_PERCENTAGE: getEnvNumber('STOP_LOSS', -0.15),
    MAX_CONCURRENT_WORKERS: getEnvNumber('MAX_WORKERS', 3),
    PROCESSING_DELAY_MS: getEnvNumber('PROCESSING_DELAY_MS', 100),
    RETRY_ATTEMPTS: getEnvNumber('RETRY_ATTEMPTS', 3),
    RETRY_DELAY_MS: getEnvNumber('RETRY_DELAY_MS', 500),
    MAX_AGE_SECONDS: getEnvNumber('MAX_AGE_SECONDS', 30),
    MAX_MARKET_CAP: getEnvNumber('MAX_MARKET_CAP', 100),
    MIN_LIQUIDITY: getEnvNumber('MIN_LIQUIDITY', 1),
    ENABLE_DETAILED_LOGS: getEnvBoolean('ENABLE_DETAILED_LOGS', true),
    ENABLE_PERFORMANCE_METRICS: getEnvBoolean('ENABLE_PERFORMANCE_METRICS', true),
    LOG_TRANSACTION_DETAILS: getEnvBoolean('LOG_TRANSACTION_DETAILS', true),
    CONNECTION_RETRY_ATTEMPTS: getEnvNumber('CONNECTION_RETRY_ATTEMPTS', 5),
    CONNECTION_TIMEOUT_MS: getEnvNumber('CONNECTION_TIMEOUT_MS', 10000),
    WEBSOCKET_RECONNECT_INTERVAL: getEnvNumber('WEBSOCKET_RECONNECT_INTERVAL', 5000),
    AUTO_SELL_ENABLED: getEnvBoolean('AUTO_SELL_ENABLED', false),
    DYNAMIC_SLIPPAGE: getEnvBoolean('DYNAMIC_SLIPPAGE', true),
    PRIORITY_FEE_ENABLED: getEnvBoolean('PRIORITY_FEE_ENABLED', true),
    PRIORITY_FEE_MICRO_LAMPORTS: getEnvNumber('PRIORITY_FEE_MICRO_LAMPORTS', 1000),
    // Added priority fees structure
    PRIORITY_FEES: {
        ENABLE_DYNAMIC: getEnvBoolean('PRIORITY_FEE_ENABLED', true),
        ENABLE_FIXED: getEnvBoolean('PRIORITY_FEE_FIXED', false),
        FIXED_AMOUNT: getEnvNumber('PRIORITY_FEE_MICRO_LAMPORTS', 1000),
        EXTRA_PERCENTAGE: getEnvNumber('PRIORITY_FEE_EXTRA_PERCENTAGE', 0.1),
        HARD_CAP: getEnvNumber('PRIORITY_FEE_HARD_CAP', 10000)
    },
    // ATA Creation Control
    AUTO_CREATE_ASSOCIATED_TOKEN_ACCOUNT: true // default: create ATA only after curve validation
};
//# sourceMappingURL=config.js.map