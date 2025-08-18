import { EventEmitter } from 'events';
export interface BotConfig {
    rpcUrl: string;
    walletPrivateKey: string;
    profitTarget: number;
    stopLoss: number;
    buyAmount: number;
    slippage: number;
    priorityFee?: number;
    maxRetries: number;
    retryDelay: number;
    monitoringEnabled: boolean;
    ataReclaimEnabled: boolean;
}
export interface BotStats {
    tradesInitiated: number;
    tradesSucceeded: number;
    tradesFailed: number;
    netProfit: number;
    solBalance: number;
    activePositions: number;
}
export declare class BotManager extends EventEmitter {
    private connection;
    private wallet;
    private pumpExecutor;
    private config;
    private isInitialized;
    private rpcManager;
    private stats;
    constructor(config: BotConfig);
    /**
     * Initialize RPC Manager separately for early setup
     */
    private initializeRPCManager;
    /**
     * Initialize the bot manager and all components
     */
    initialize(): Promise<void>;
    /**
     * Initialize wallet from private key
     */
    private initializeWallet;
    /**
     * Process buy request from token detector
     */
    processBuyRequest(request: {
        tokenAddress: string;
        timestamp: number;
        priority: 'immediate' | 'normal';
    }): Promise<{
        success: boolean;
        signature?: string;
        error?: string;
    }>;
    /**
     * Execute buy transaction from ALL wallets simultaneously
     */
    buyTokenParallel(tokenAddress: string, amount?: number): Promise<{
        success: boolean;
        results: Array<{
            wallet: string;
            success: boolean;
            signature?: string;
            error?: string;
        }>;
        successfulTransactions: number;
        totalAttempts: number;
    }>;
    /**
     * Execute buy transaction
     */
    buyToken(tokenAddress: string, amount?: number): Promise<{
        success: boolean;
        signature?: string;
        error?: string;
    }>;
    /**
     * Get bot statistics
     */
    getStats(): BotStats;
    /**
     * Get wallet address
     */
    getWalletAddress(): string;
    /**
     * Shutdown bot manager
     */
    shutdown(): Promise<void>;
    /**
     * Test connection and basic functionality
     */
    testConnection(): Promise<void>;
}
