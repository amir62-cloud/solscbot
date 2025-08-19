/**
 * Comprehensive error handling system for Solana sniper bot
 * Handles RPC errors, transaction failures, network issues, and recovery
 */

export enum ErrorType {
  RPC_ERROR = 'RPC_ERROR',
  TRANSACTION_ERROR = 'TRANSACTION_ERROR',
  WALLET_ERROR = 'WALLET_ERROR',
  NETWORK_ERROR = 'NETWORK_ERROR',
  PARSING_ERROR = 'PARSING_ERROR',
  RATE_LIMIT_ERROR = 'RATE_LIMIT_ERROR',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR'
}

export interface ErrorInfo {
  type: ErrorType;
  message: string;
  originalError?: any;
  context?: any;
  timestamp: number;
  recoverable: boolean;
  retryAfter?: number; // milliseconds
}

export class BotError extends Error {
  public readonly type: ErrorType;
  public readonly originalError?: any;
  public readonly context?: any;
  public readonly timestamp: number;
  public readonly recoverable: boolean;
  public readonly retryAfter?: number;

  constructor(info: ErrorInfo) {
    super(info.message);
    this.name = 'BotError';
    this.type = info.type;
    this.originalError = info.originalError;
    this.context = info.context;
    this.timestamp = info.timestamp;
    this.recoverable = info.recoverable;
    this.retryAfter = info.retryAfter;

    // حفظ استک برای دیباگ بهتر
    if (info.originalError?.stack) {
      this.stack = info.originalError.stack;
    } else if ((Error as any).captureStackTrace) {
      (Error as any).captureStackTrace(this, BotError);
    }
  }
}

/**
 * Error handler with automatic classification and recovery strategies
 */
export class ErrorHandler {
  private static retryDelays = {
    [ErrorType.RPC_ERROR]: 1000,
    [ErrorType.NETWORK_ERROR]: 2000,
    [ErrorType.RATE_LIMIT_ERROR]: 5000,
    [ErrorType.TIMEOUT_ERROR]: 3000,
    [ErrorType.TRANSACTION_ERROR]: 500,
    [ErrorType.WALLET_ERROR]: 0,
    [ErrorType.PARSING_ERROR]: 0,
    [ErrorType.UNKNOWN_ERROR]: 2000
  };

  /**
   * Classify and create structured error
   */
  static classify(error: any, context?: any): BotError {
    const timestamp = Date.now();
    const errorMessage = error?.message || error?.toString() || 'Unknown error';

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
  private static isRpcError(error: any): boolean {
    const message = error?.message?.toLowerCase() || '';
    return message.includes('rpc') ||
           message.includes('429') ||
           message.includes('internal server error') ||
           message.includes('bad gateway') ||
           error?.code === 429;
  }

  /**
   * Check if error is rate limit
   */
  private static isRateLimitError(error: any): boolean {
    const message = error?.message?.toLowerCase() || '';
    return message.includes('rate limit') ||
           message.includes('too many requests') ||
           error?.code === 429;
  }

  /**
   * Check if error is transaction-related
   */
  private static isTransactionError(error: any): boolean {
    const message = error?.message?.toLowerCase() || '';
    return message.includes('transaction') ||
           message.includes('insufficient funds') ||
           message.includes('blockhash not found') ||
           message.includes('simulation failed') ||
           message.includes('slippage');
  }

  /**
   * Check if transaction error is recoverable
   */
  private static isRecoverableTransactionError(error: any): boolean {
    const message = error?.message?.toLowerCase() || '';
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
  private static isNetworkError(error: any): boolean {
    const message = error?.message?.toLowerCase() || '';
    return message.includes('network') ||
           message.includes('connection') ||
           message.includes('fetch') ||
           message.includes('econnreset') ||
           message.includes('enotfound');
  }

  /**
   * Check if error is timeout-related
   */
  private static isTimeoutError(error: any): boolean {
    const message = error?.message?.toLowerCase() || '';
    return message.includes('timeout') ||
           message.includes('timed out') ||
           error?.code === 'ETIMEDOUT';
  }

  /**
   * Check if error is wallet-related
   */
  private static isWalletError(error: any): boolean {
    const message = error?.message?.toLowerCase() || '';
    return message.includes('wallet') ||
           message.includes('keypair') ||
           message.includes('private key') ||
           message.includes('signature');
  }

  /**
   * Check if error is parsing-related
   */
  private static isParsingError(error: any): boolean {
    const message = error?.message?.toLowerCase() || '';
    return message.includes('parse') ||
           message.includes('invalid json') ||
           message.includes('unexpected token') ||
           error instanceof SyntaxError;
  }

  /**
   * Execute function with automatic retry logic
   */
  static async withRetry<T>(
    fn: () => Promise<T>,
    maxRetries: number = 3,
    context?: any
  ): Promise<T> {
    let lastError: BotError | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = this.classify(error, { ...context, attempt });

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
  static async withTimeout<T>(
    fn: () => Promise<T>,
    timeoutMs: number,
    context?: any
  ): Promise<T> {
    return Promise.race([
      fn(),
      new Promise<never>((_, reject) => {
        setTimeout(() => {
          reject(this.classify(
            new Error(`Operation timed out after ${timeoutMs}ms`),
            context
          ));
        }, timeoutMs);
      })
    ]);
  }

  /**
   * Safe execute with error handling and optional retry
   */
  static async safeExecute<T>(
    fn: () => Promise<T>,
    options: {
      maxRetries?: number;
      timeoutMs?: number;
      context?: any;
      onError?: (error: BotError) => void;
    } = {}
  ): Promise<T | null> {
    const { maxRetries = 3, timeoutMs, context, onError } = options;

    try {
      const wrappedFn = timeoutMs 
        ? () => this.withTimeout(fn, timeoutMs, context)
        : fn;

      return await this.withRetry(wrappedFn, maxRetries, context);
    } catch (error) {
      const botError = error instanceof BotError ? error : this.classify(error, context);
      
      if (onError) {
        onError(botError);
      }

      console.error('🔴 Safe execute failed:', botError.message);
      return null;
    }
  }
}
