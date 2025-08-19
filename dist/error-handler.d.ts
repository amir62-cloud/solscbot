/**
 * Comprehensive error handling system for Solana sniper bot
 * Handles RPC errors, transaction failures, network issues, and recovery
 */
export declare enum ErrorType {
    RPC_ERROR = "RPC_ERROR",
    TRANSACTION_ERROR = "TRANSACTION_ERROR",
    WALLET_ERROR = "WALLET_ERROR",
    NETWORK_ERROR = "NETWORK_ERROR",
    PARSING_ERROR = "PARSING_ERROR",
    RATE_LIMIT_ERROR = "RATE_LIMIT_ERROR",
    TIMEOUT_ERROR = "TIMEOUT_ERROR",
    UNKNOWN_ERROR = "UNKNOWN_ERROR"
}
export interface ErrorInfo {
    type: ErrorType;
    message: string;
    originalError?: any;
    context?: any;
    timestamp: number;
    recoverable: boolean;
    retryAfter?: number;
}
export declare class BotError extends Error {
    readonly type: ErrorType;
    readonly originalError?: any;
    readonly context?: any;
    readonly timestamp: number;
    readonly recoverable: boolean;
    readonly retryAfter?: number;
    constructor(info: ErrorInfo);
}
/**
 * Error handler with automatic classification and recovery strategies
 */
export declare class ErrorHandler {
    private static retryDelays;
    /**
     * Classify and create structured error
     */
    static classify(error: any, context?: any): BotError;
    /**
     * Check if error is RPC-related
     */
    private static isRpcError;
    /**
     * Check if error is rate limit
     */
    private static isRateLimitError;
    /**
     * Check if error is transaction-related
     */
    private static isTransactionError;
    /**
     * Check if transaction error is recoverable
     */
    private static isRecoverableTransactionError;
    /**
     * Check if error is network-related
     */
    private static isNetworkError;
    /**
     * Check if error is timeout-related
     */
    private static isTimeoutError;
    /**
     * Check if error is wallet-related
     */
    private static isWalletError;
    /**
     * Check if error is parsing-related
     */
    private static isParsingError;
    /**
     * Execute function with automatic retry logic
     */
    static withRetry<T>(fn: () => Promise<T>, maxRetries?: number, context?: any): Promise<T>;
    /**
     * Execute function with timeout
     */
    static withTimeout<T>(fn: () => Promise<T>, timeoutMs: number, context?: any): Promise<T>;
    /**
     * Safe execute with error handling and optional retry
     */
    static safeExecute<T>(fn: () => Promise<T>, options?: {
        maxRetries?: number;
        timeoutMs?: number;
        context?: any;
        onError?: (error: BotError) => void;
    }): Promise<T | null>;
}
