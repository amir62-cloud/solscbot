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
exports.BotManager = void 0;
// ⚡ Simplified BotManager - Core functionality only
const web3_js_1 = require("@solana/web3.js");
const events_1 = require("events");
const rpc_manager_1 = require("./rpc-manager");
const pump_executor_1 = require("./pump-executor");
const wallet_manager_1 = require("./wallet-manager");
const bs58_1 = __importDefault(require("bs58"));
const anchor_1 = require("@coral-xyz/anchor");
class BotManager extends events_1.EventEmitter {
    constructor(config) {
        super();
        this.connection = null;
        this.wallet = null;
        this.pumpExecutor = null;
        this.isInitialized = false;
        // Internal stats
        this.stats = {
            tradesInitiated: 0,
            tradesSucceeded: 0,
            tradesFailed: 0,
            netProfit: 0,
            solBalance: 0,
            activePositions: 0
        };
        this.config = config;
        this.rpcManager = rpc_manager_1.RPCManager.getInstance(config.rpcUrl);
    }
    /**
     * Initialize RPC Manager separately for early setup
     */
    async initializeRPCManager() {
        try {
            // Use RPC URL from config only - no hardcoded fallback
            const { Connection } = await Promise.resolve().then(() => __importStar(require('@solana/web3.js')));
            if (!this.config.rpcUrl) {
                throw new Error('RPC URL not provided in config');
            }
            this.connection = new Connection(this.config.rpcUrl, {
                commitment: 'confirmed'
            });
            console.log(`🌐 RPC connection established: ${this.config.rpcUrl}`);
        }
        catch (error) {
            console.error('❌ Failed to initialize RPC connection:', error);
            throw error; // Re-throw to prevent bot from starting with invalid RPC
        }
    }
    /**
     * Initialize the bot manager and all components
     */
    async initialize() {
        if (this.isInitialized) {
            console.log('⚠️ BotManager already initialized');
            return;
        }
        try {
            // Initialize RPC connection first
            await this.initializeRPCManager();
            if (!this.connection) {
                throw new Error('❌ امکان اتصال به RPC وجود ندارد');
            }
            // Initialize wallet
            await this.initializeWallet();
            // Initialize PumpExecutor
            if (this.wallet && this.connection) {
                this.pumpExecutor = new pump_executor_1.PumpExecutor(this.wallet, this.connection);
                console.log('💰 PumpExecutor initialized');
            }
            this.isInitialized = true;
            console.log('✅ BotManager initialized successfully');
        }
        catch (error) {
            console.error('❌ Failed to initialize BotManager:', error);
            throw error;
        }
    }
    /**
     * Initialize wallet from private key
     */
    async initializeWallet() {
        try {
            if (!this.config.walletPrivateKey) {
                throw new Error('💰 Private key not provided');
            }
            let privateKeyBytes;
            try {
                // Try base58 first (most common format)
                privateKeyBytes = Buffer.from(bs58_1.default.decode(this.config.walletPrivateKey));
            }
            catch {
                try {
                    // Try base64
                    privateKeyBytes = Buffer.from(this.config.walletPrivateKey, 'base64');
                }
                catch {
                    try {
                        // Try hex
                        privateKeyBytes = Buffer.from(this.config.walletPrivateKey, 'hex');
                    }
                    catch {
                        throw new Error('💰 Invalid private key format. Use base58, base64, or hex.');
                    }
                }
            }
            this.wallet = web3_js_1.Keypair.fromSecretKey(privateKeyBytes);
            console.log(`💰 Wallet loaded: ${this.wallet.publicKey.toString()}`);
        }
        catch (error) {
            console.error('❌ Failed to initialize wallet:', error);
            throw error;
        }
    }
    /**
     * Process buy request from token detector
     */
    async processBuyRequest(request) {
        try {
            console.log(`🔥 Processing immediate buy request for ${request.tokenAddress}`);
            // Execute buy with configured amount
            const buyResult = await this.buyToken(request.tokenAddress, this.config.buyAmount);
            if (buyResult.success) {
                console.log('✅ Immediate buy executed successfully:', {
                    token: request.tokenAddress,
                    signature: buyResult.signature
                });
                this.emit('buySuccess', {
                    mint: request.tokenAddress,
                    signature: buyResult.signature
                });
                return {
                    success: true,
                    signature: buyResult.signature
                };
            }
            else {
                console.log('❌ Buy failed:', buyResult.error);
                this.emit('buyFailed', {
                    mint: request.tokenAddress,
                    error: buyResult.error
                });
                return {
                    success: false,
                    error: buyResult.error
                };
            }
        }
        catch (error) {
            console.error('❌ Error processing buy request:', error);
            this.emit('buyFailed', {
                mint: request.tokenAddress,
                error: error
            });
            return {
                success: false,
                error: String(error)
            };
        }
    }
    /**
     * Execute buy transaction from ALL wallets simultaneously
     */
    async buyTokenParallel(tokenAddress, amount) {
        try {
            if (!this.pumpExecutor) {
                throw new Error('PumpExecutor not initialized');
            }
            const buyAmount = amount || this.config.buyAmount;
            const mint = new web3_js_1.PublicKey(tokenAddress);
            // دریافت تمام wallet های فعال
            const walletManager = wallet_manager_1.WalletManager.getInstance();
            const signatureProviders = walletManager.getAllSignatureProviders();
            if (signatureProviders.length === 0) {
                throw new Error('No active wallets available');
            }
            console.log(`🎯 PARALLEL BUY: ${buyAmount} SOL from ${signatureProviders.length} wallets for ${tokenAddress}`);
            this.stats.tradesInitiated++;
            // اجرای همزمان خرید از تمام wallet ها
            const buyPromises = signatureProviders.map(async (provider) => {
                try {
                    const result = await this.pumpExecutor.buyTokens({
                        mint,
                        amount: new anchor_1.BN(Math.floor(buyAmount * web3_js_1.LAMPORTS_PER_SOL)),
                        slippagePercent: this.config.slippage,
                        signatureProvider: provider // ارسال signature provider
                    });
                    return {
                        wallet: provider.publicKey,
                        success: true,
                        signature: result.signature
                    };
                }
                catch (error) {
                    return {
                        wallet: provider.publicKey,
                        success: false,
                        error: String(error)
                    };
                }
            });
            // منتظر تکمیل تمام transaction ها
            const results = await Promise.allSettled(buyPromises);
            // تجزیه نتایج
            const processedResults = results.map(result => result.status === 'fulfilled' ? result.value : {
                wallet: 'unknown',
                success: false,
                error: result.reason
            });
            const successfulTransactions = processedResults.filter(r => r.success).length;
            const totalAttempts = processedResults.length;
            console.log(`🎊 PARALLEL RESULT: ${successfulTransactions}/${totalAttempts} successful transactions`);
            if (successfulTransactions > 0) {
                this.stats.tradesSucceeded++;
            }
            else {
                this.stats.tradesFailed++;
            }
            return {
                success: successfulTransactions > 0,
                results: processedResults,
                successfulTransactions,
                totalAttempts
            };
        }
        catch (error) {
            this.stats.tradesFailed++;
            console.error('❌ Parallel buy failed:', error);
            return {
                success: false,
                results: [],
                successfulTransactions: 0,
                totalAttempts: 0
            };
        }
    }
    /**
     * Execute buy transaction
     */
    async buyToken(tokenAddress, amount) {
        try {
            if (!this.pumpExecutor) {
                throw new Error('PumpExecutor not initialized');
            }
            this.stats.tradesInitiated++;
            const buyAmount = amount || this.config.buyAmount;
            console.log(`🛒 Buying ${buyAmount} SOL worth of ${tokenAddress}`);
            console.log(`💰 Amount in lamports: ${Math.floor(buyAmount * web3_js_1.LAMPORTS_PER_SOL)}`);
            const mint = new web3_js_1.PublicKey(tokenAddress);
            const result = await this.pumpExecutor.buyTokens({
                mint,
                amount: new anchor_1.BN(Math.floor(buyAmount * web3_js_1.LAMPORTS_PER_SOL)),
                slippagePercent: this.config.slippage
            });
            this.stats.tradesSucceeded++;
            console.log(`✅ Buy successful: ${result.signature}`);
            console.log(`💰 Tokens received: ${result.tokensReceived}`);
            return {
                success: true,
                signature: result.signature
            };
        }
        catch (error) {
            this.stats.tradesFailed++;
            console.error('❌ Buy transaction failed:', error);
            return {
                success: false,
                error: String(error)
            };
        }
    }
    /**
     * Get bot statistics
     */
    getStats() {
        return { ...this.stats };
    }
    /**
     * Get wallet address
     */
    getWalletAddress() {
        return this.wallet?.publicKey.toString() || 'Not initialized';
    }
    /**
     * Shutdown bot manager
     */
    async shutdown() {
        console.log('🛑 Shutting down BotManager...');
        this.isInitialized = false;
        console.log('✅ BotManager shut down');
    }
    /**
     * Test connection and basic functionality
     */
    async testConnection() {
        console.log('🧪 Testing RPC connection and basic functionality...');
        try {
            if (!this.connection || !this.wallet) {
                throw new Error('Connection or wallet not initialized');
            }
            // Test connection
            const balance = await this.connection.getBalance(this.wallet.publicKey);
            console.log(`✅ Connection successful. Wallet balance: ${balance / 1e9} SOL`);
            // Test config
            console.log(`📡 RPC Endpoint: ${this.config.rpcUrl}`);
            console.log(`💰 Trade Amount: ${this.config.buyAmount} SOL`);
            console.log(`🎯 Profit Target: ${this.config.profitTarget}%`);
        }
        catch (error) {
            console.error('❌ Connection test failed:', error);
        }
    }
}
exports.BotManager = BotManager;
//# sourceMappingURL=bot-manager.js.map