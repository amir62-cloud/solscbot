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
    private wsStats;
    private messageRates;
    private lastRateCalculation;
    private messageCountSinceLastCalc;
    private ws?;
    private reconnectAttempts;
    private maxReconnectAttempts;
    private reconnectDelay;
    private isReconnecting;
    private heartbeatInterval?;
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
     * ✅ Extract token creation info from logs using enhanced parsing
     */
    private extractFromLogs;
    /**
     * ✅ WebSocket monitoring
     */
    private startWebSocketMonitoring;
    private calculateMessageRates;
    private logWebSocketStats;
    /**
     * ✅ Measure message processing time
     */
    private measureMessageProcessing;
    /**
     * Fallback method when transaction fetch fails
     */
    private fallbackExtraction;
    /**
     * ✅ Cached HTTP request with TTL
     */
    private cachedRequest;
    /**
     * ✅ WebSocket speed test
     */
    testWebSocketSpeed(): Promise<void>;
    /**
     * Clean expired cache entries
     */
    private cleanCache;
    /**
     * ✅ Enhanced WebSocket connection with robust error handling
     */
    connectWebSocket(): Promise<void>;
    /**
     * ✅ Start heartbeat for WebSocket connection
     */
    private startHeartbeat;
    /**
     * ✅ Stop heartbeat
     */
    private stopHeartbeat;
    /**
     * ✅ Validate PumpPortal message with comprehensive checks
     */
    private validatePumpPortalMessage;
    /**
     * ✅ Handle new token detection with enhanced validation
     */
    private handleTokenDetection;
    /**
     * ✅ Enhanced token validation
     */
    private validateTokenInfo;
    /**
     * Launch a worker to process jobs from the queue
     */
    private launchWorker;
    /**
     * Process a single job from the queue with retry logic
     */
    private processJob;
    /**
     * Process auto-buy result and update statistics
     */
    private processBuyResult;
    /**
     * ✅ Improved WebSocket reconnection with exponential backoff
     */
    private reconnectWebSocket;
    private scheduleReconnect;
    /**
     * Start the bot with WebSocket connection
     */
    start(): Promise<void>;
    /**
     * Stop the bot
     */
    stop(): Promise<void>;
    /**
     * ✅ Enhanced pump.fun program logs subscription with error handling
     */
    private startPumpLogsSubscription;
    /**
     * Validate logs structure
     */
    private validateLogs;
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
     * Get current bot statistics
     */
    getStats(): BotStats;
    /**
     * Check if bot is currently active
     */
    isRunning(): boolean;
}
export {};
