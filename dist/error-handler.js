"use strict";
/**
 * Comprehensive error handling system for Solana sniper bot
 * Handles RPC errors, transaction failures, network issues, and recovery
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ErrorHandler = exports.BotError = exports.ErrorType = void 0;
var ErrorType;
(function (ErrorType) {
    ErrorType["RPC_ERROR"] = "RPC_ERROR";
    ErrorType["TRANSACTION_ERROR"] = "TRANSACTION_ERROR";
    ErrorType["WALLET_ERROR"] = "WALLET_ERROR";
    ErrorType["NETWORK_ERROR"] = "NETWORK_ERROR";
    ErrorType["PARSING_ERROR"] = "PARSING_ERROR";
    ErrorType["RATE_LIMIT_ERROR"] = "RATE_LIMIT_ERROR";
    ErrorType["TIMEOUT_ERROR"] = "TIMEOUT_ERROR";
    ErrorType["UNKNOWN_ERROR"] = "UNKNOWN_ERROR";
})(ErrorType || (exports.ErrorType = ErrorType = {}));
class BotError extends Error {
    constructor(info) {
        var _a;
        super(info.message);
        this.name = 'BotError';
        this.type = info.type;
        this.originalError = info.originalError;
        this.context = info.context;
        this.timestamp = info.timestamp;
        this.recoverable = info.recoverable;
        this.retryAfter = info.retryAfter;
        // حفظ استک برای دیباگ بهتر
        if ((_a = info.originalError) === null || _a === void 0 ? void 0 : _a.stack) {
            this.stack = info.originalError.stack;
        }
        else if (Error.captureStackTrace) {
            Error.captureStackTrace(this, BotError);
        }
    }
}
exports.BotError = BotError;
/**
 * Error handler with automatic classification and recovery strategies
 */
class ErrorHandler {
    /**
     * Classify and create structured error
     */
    static classify(error, context) {
        const timestamp = Date.now();
        const errorMessage = (error === null || error === void 0 ? void 0 : error.message) || (error === null || error === void 0 ? void 0 : error.toString()) || 'Unknown error';
        // اولویت با خطای Rate Limit است تا به اشتباه RPC تشخیص داده نشود
        if (this.isRateLimitError(error)) {
            return new BotError({
                type: ErrorType.RATE_LIMIT_ERROR,
                message: `Rate limit exceeded: ${errorMessage}`,
                originalError: error,
                context,
                timestamp,
                recoverable: true,
                retryAfter: this.retryDelays[ErrorType.RATE_LIMIT_ERROR]
            });
        }
        // RPC-related errors
        if (this.isRpcError(error)) {
            return new BotError({
                type: ErrorType.RPC_ERROR,
                message: `RPC Error: ${errorMessage}`,
                originalError: error,
                context,
                timestamp,
                recoverable: true,
                retryAfter: this.retryDelays[ErrorType.RPC_ERROR]
            });
        }
        // Transaction errors
        if (this.isTransactionError(error)) {
            return new BotError({
                type: ErrorType.TRANSACTION_ERROR,
                message: `Transaction failed: ${errorMessage}`,
                originalError: error,
                context,
                timestamp,
                recoverable: this.isRecoverableTransactionError(error),
                retryAfter: this.retryDelays[ErrorType.TRANSACTION_ERROR]
            });
        }
        // Network errors
        if (this.isNetworkError(error)) {
            return new BotError({
                type: ErrorType.NETWORK_ERROR,
                message: `Network error: ${errorMessage}`,
                originalError: error,
                context,
                timestamp,
                recoverable: true,
                retryAfter: this.retryDelays[ErrorType.NETWORK_ERROR]
            });
        }
        // Timeout errors
        if (this.isTimeoutError(error)) {
            return new BotError({
                type: ErrorType.TIMEOUT_ERROR,
                message: `Timeout: ${errorMessage}`,
                originalError: error,
                context,
                timestamp,
                recoverable: true,
                retryAfter: this.retryDelays[ErrorType.TIMEOUT_ERROR]
            });
        }
        // Wallet errors
        if (this.isWalletError(error)) {
            return new BotError({
                type: ErrorType.WALLET_ERROR,
                message: `Wallet error: ${errorMessage}`,
                originalError: error,
                context,
                timestamp,
                recoverable: false
            });
        }
        // Parsing errors
        if (this.isParsingError(error)) {
            return new BotError({
                type: ErrorType.PARSING_ERROR,
                message: `Parsing error: ${errorMessage}`,
                originalError: error,
                context,
                timestamp,
                recoverable: false
            });
        }
        // Unknown errors
        return new BotError({
            type: ErrorType.UNKNOWN_ERROR,
            message: `Unknown error: ${errorMessage}`,
            originalError: error,
            context,
            timestamp,
            recoverable: true,
            retryAfter: this.retryDelays[ErrorType.UNKNOWN_ERROR]
        });
    }
    /**
     * Check if error is RPC-related
     */
    static isRpcError(error) {
        var _a;
        const message = ((_a = error === null || error === void 0 ? void 0 : error.message) === null || _a === void 0 ? void 0 : _a.toLowerCase()) || '';
        return message.includes('rpc') ||
            message.includes('429') ||
            message.includes('internal server error') ||
            message.includes('bad gateway') ||
            (error === null || error === void 0 ? void 0 : error.code) === 429;
    }
    /**
     * Check if error is rate limit
     */
    static isRateLimitError(error) {
        var _a;
        const message = ((_a = error === null || error === void 0 ? void 0 : error.message) === null || _a === void 0 ? void 0 : _a.toLowerCase()) || '';
        return message.includes('rate limit') ||
            message.includes('too many requests') ||
            (error === null || error === void 0 ? void 0 : error.code) === 429;
    }
    /**
     * Check if error is transaction-related
     */
    static isTransactionError(error) {
        var _a;
        const message = ((_a = error === null || error === void 0 ? void 0 : error.message) === null || _a === void 0 ? void 0 : _a.toLowerCase()) || '';
        return message.includes('transaction') ||
            message.includes('insufficient funds') ||
            message.includes('blockhash not found') ||
            message.includes('simulation failed') ||
            message.includes('slippage');
    }
    /**
     * Check if transaction error is recoverable
     */
    static isRecoverableTransactionError(error) {
        var _a;
        const message = ((_a = error === null || error === void 0 ? void 0 : error.message) === null || _a === void 0 ? void 0 : _a.toLowerCase()) || '';
        // Non-recoverable transaction errors
        if (message.includes('insufficient funds') ||
            message.includes('account not found') ||
            message.includes('invalid account')) {
            return false;
        }
        // Recoverable transaction errors
        return message.includes('blockhash not found') ||
            message.includes('simulation failed') ||
            message.includes('slippage');
    }
    /**
     * Check if error is network-related
     */
    static isNetworkError(error) {
        var _a;
        const message = ((_a = error === null || error === void 0 ? void 0 : error.message) === null || _a === void 0 ? void 0 : _a.toLowerCase()) || '';
        return message.includes('network') ||
            message.includes('connection') ||
            message.includes('fetch') ||
            message.includes('econnreset') ||
            message.includes('enotfound');
    }
    /**
     * Check if error is timeout-related
     */
    static isTimeoutError(error) {
        var _a;
        const message = ((_a = error === null || error === void 0 ? void 0 : error.message) === null || _a === void 0 ? void 0 : _a.toLowerCase()) || '';
        return message.includes('timeout') ||
            message.includes('timed out') ||
            (error === null || error === void 0 ? void 0 : error.code) === 'ETIMEDOUT';
    }
    /**
     * Check if error is wallet-related
     */
    static isWalletError(error) {
        var _a;
        const message = ((_a = error === null || error === void 0 ? void 0 : error.message) === null || _a === void 0 ? void 0 : _a.toLowerCase()) || '';
        return message.includes('wallet') ||
            message.includes('keypair') ||
            message.includes('private key') ||
            message.includes('signature');
    }
    /**
     * Check if error is parsing-related
     */
    static isParsingError(error) {
        var _a;
        const message = ((_a = error === null || error === void 0 ? void 0 : error.message) === null || _a === void 0 ? void 0 : _a.toLowerCase()) || '';
        return message.includes('parse') ||
            message.includes('invalid json') ||
            message.includes('unexpected token') ||
            error instanceof SyntaxError;
    }
    /**
     * Execute function with automatic retry logic
     */
    static async withRetry(fn, maxRetries = 3, context) {
        let lastError = null;
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                return await fn();
            }
            catch (error) {
                lastError = this.classify(error, Object.assign(Object.assign({}, context), { attempt }));
                console.error(`❌ Attempt ${attempt}/${maxRetries} failed:`, lastError.message);
                // Don't retry if error is not recoverable
                if (!lastError.recoverable) {
                    console.error('🚫 Error not recoverable, aborting retries');
                    throw lastError;
                }
                // Don't wait on last attempt
                if (attempt < maxRetries && lastError.retryAfter) {
                    // Safety guard: اطمینان از مقدار معقول retryAfter
                    const delay = Math.min(lastError.retryAfter || 1000, 30000); // حداکثر 30 ثانیه
                    console.log(`⏳ Waiting ${delay}ms before retry...`);
                    await new Promise(resolve => setTimeout(resolve, delay));
                }
            }
        }
        // All retries failed
        console.error(`🔴 All ${maxRetries} attempts failed`);
        throw lastError;
    }
    /**
     * Execute function with timeout
     */
    static async withTimeout(fn, timeoutMs, context) {
        return Promise.race([
            fn(),
            new Promise((_, reject) => {
                setTimeout(() => {
                    reject(this.classify(new Error(`Operation timed out after ${timeoutMs}ms`), context));
                }, timeoutMs);
            })
        ]);
    }
    /**
     * Safe execute with error handling and optional retry
     */
    static async safeExecute(fn, options = {}) {
        const { maxRetries = 3, timeoutMs, context, onError } = options;
        try {
            const wrappedFn = timeoutMs
                ? () => this.withTimeout(fn, timeoutMs, context)
                : fn;
            return await this.withRetry(wrappedFn, maxRetries, context);
        }
        catch (error) {
            const botError = error instanceof BotError ? error : this.classify(error, context);
            if (onError) {
                onError(botError);
            }
            console.error('🔴 Safe execute failed:', botError.message);
            return null;
        }
    }
}
exports.ErrorHandler = ErrorHandler;
ErrorHandler.retryDelays = {
    [ErrorType.RPC_ERROR]: 1000,
    [ErrorType.NETWORK_ERROR]: 2000,
    [ErrorType.RATE_LIMIT_ERROR]: 5000,
    [ErrorType.TIMEOUT_ERROR]: 3000,
    [ErrorType.TRANSACTION_ERROR]: 500,
    [ErrorType.WALLET_ERROR]: 0,
    [ErrorType.PARSING_ERROR]: 0,
    [ErrorType.UNKNOWN_ERROR]: 2000
};
//# sourceMappingURL=error-handler.js.map