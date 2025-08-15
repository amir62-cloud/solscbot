import { ITaskQueue } from '../types/index';
export declare class TaskQueue implements ITaskQueue {
    private running;
    private queue;
    private readonly maxConcurrency;
    constructor(maxConcurrency?: number);
    enqueue<T>(task: () => Promise<T>): Promise<T>;
    private pump;
    getQueueSize(): number;
    getRunningTasks(): number;
    clear(): void;
}
export declare class RateLimiter {
    private tokens;
    private lastRefill;
    private readonly maxTokens;
    private readonly refillRate;
    constructor(maxTokens: number, refillRate: number);
    waitForToken(): Promise<void>;
    private refill;
    getAvailableTokens(): number;
}
export declare class IdempotencyManager {
    private processedKeys;
    private readonly maxKeys;
    generateKey(operation: string, params: any): string;
    isProcessed(key: string): boolean;
    markProcessed(key: string): void;
    clear(): void;
}
export declare class RetryPolicy {
    readonly maxRetries: number;
    readonly baseDelay: number;
    readonly maxDelay: number;
    readonly backoffMultiplier: number;
    constructor(maxRetries?: number, baseDelay?: number, maxDelay?: number, backoffMultiplier?: number);
    execute<T>(operation: () => Promise<T>, operationName?: string): Promise<T>;
}
