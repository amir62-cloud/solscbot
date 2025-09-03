import { Connection, Keypair } from '@solana/web3.js';
import { AutoBuyConfig } from './auto-buyer';
import { PriorityFeeManager } from './core/priority-fee/manager';
/**
 * Statistics for tracking bot performance
 */
interface BotStats {
    tokensDetected: number;
    buyAttempts: number;
    successfulBuys: number;
    totalSpent: number;
    totalTokens: number;
    averageExecutionTime: number;
    uptime: number;
    startTime: number;
}
/**
 * 🚀 Advanced Pump.fun Sniper Bot with Auto-Buy
 *
 * Features:
 * - Real-time token detection via WebSocket
 * - Automatic buying with configurable parameters
 * - Advanced filtering and risk management
 * - Performance tracking and statistics
 * - Auto-reconnection with exponential backoff
 */
export declare class PumpFunBot {
    private connection;
    private wallet;
    private autoBuyer;
    private priorityFeeManager?;
    private tradeLogger;
    private ws?;
    private reconnectAttempts;
    private maxReconnectAttempts;
    private reconnectDelay;
    private isReconnecting;
    private logsSubscriptionId;
    private isActive;
    private stats;
    private seenTokens;
    private cleanupInterval?;
    private jobQueue;
    private activeWorkers;
    private maxConcurrentWorkers;
    private httpCache;
    private readonly defaultTTL;
    private config;
    private filters;
    constructor(connection: Connection, wallet: Keypair, config?: Partial<AutoBuyConfig>, priorityFeeManager?: PriorityFeeManager);
    /**
     * ✅ Extract token creation info from logs using enhanced parsing (تسک ۲)
     */
    private extractFromLogs;
    /**
     * Fallback method when transaction fetch fails
     */
    private fallbackExtraction;
    /**
     * ✅ Cached HTTP request with TTL (تسک ۴)
     */
    private cachedRequest;
    /**
     * Clean expired cache entries
     */
    private cleanCache;
    /**
     * Start the bot with WebSocket connection
     */
    start(): Promise<void>;
    /**
     * Stop the bot
     */
    stop(): Promise<void>;
    /**
     * Connect to PumpPortal WebSocket
     */
    private connectWebSocket;
    /**
     * Handle new token detection from PumpPortal WebSocket
     */
    private handleTokenDetection;
    /**
     * Launch a worker to process jobs from the queue (Worker Pool Architecture)
     */
    private launchWorker;
    /**
     * Process a single job from the queue with retry logic
     */
    private processJob;
    /**
     * Apply filters to determine if token should be bought
     */
    private passesFilters;
    /**
     * Process auto-buy result and update statistics
     */
    private processBuyResult;
    /**
     * Schedule WebSocket reconnection with exponential backoff
     */
    private reconnectWebSocket;
    private scheduleReconnect;
    /**
     * Start periodic statistics logging
     */
    private startStatsLogging;
    /**
     * Log current statistics
     */
    private logCurrentStats;
    /**
     * Log final statistics when stopping
     */
    private logFinalStats;
    /**
     * Update bot filters
     */
    updateFilters(newFilters: Partial<typeof this.filters>): void;
    /**
     * Clean up seen tokens to prevent memory leaks
     */
    private cleanupSeenTokens;
    /**
     * Build and send buy transaction with dynamic creator vault (تسک ۳)
     */
    private buildAndSendBuyTx;
    /**
     * Enhanced RPC call with retry mechanism (تسک ۵)
     */
    private getTransactionWithRetry;
    private validateLogs;
    /**
     * Start pump.fun program logs subscription (تسک ۱)
     */
    private startPumpLogsSubscription;
    /**
     * Get current bot statistics
     */
    getStats(): BotStats;
    /**
     * Check if bot is currently active
     */
    isRunning(): boolean;
}
export {};
