import { EventEmitter } from 'events';
import { WalletManager } from './wallet-manager';
export interface BotConfig {
    buyAmountSol: number;
    slippagePercent: number;
    maxPositionsPerWallet: number;
    enableParallelTrading: boolean;
    priorityFee?: number;
}
export interface TradeResult {
    walletAddress: string;
    mintAddress: string;
    signature: string;
    tokensReceived: string;
    solAmount: number;
    success: boolean;
    error?: string;
}
/**
 * Main bot manager coordinating all components for parallel trading
 * Manages token detection, wallet coordination, and trade execution
 */
export declare class BotManager extends EventEmitter {
    private walletManager;
    private executors;
    private connection;
    private config;
    private isRunning;
    private activePositions;
    constructor(walletManager: WalletManager, config: BotConfig);
    /**
     * Public method for handling detected tokens from external detector
     */
    handleDetectedToken(tokenData: any): Promise<void>;
    /**
     * Initialize trade executors for all wallets from WalletManager
     */
    private initializeExecutors;
    /**
     * Execute trades in parallel across all wallets
     */
    private executeParallelTrades;
    /**
     * Execute trades sequentially (fallback mode)
     */
    private executeSequentialTrades;
    /**
     * Execute single trade for a specific wallet with retry logic
     */
    private executeTrade;
    /**
     * Get wallets available for trading (not at position limit)
     */
    private getAvailableWallets;
    /**
     * Start the bot
     */
    start(): Promise<void>;
    /**
     * Stop the bot
     */
    stop(): Promise<void>;
    /**
     * Get bot status
     */
    getStatus(): any;
    /**
     * Update bot configuration
     */
    updateConfig(newConfig: Partial<BotConfig>): void;
}
export default BotManager;
