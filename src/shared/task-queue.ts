// Task Queue for managing concurrent operations
import { ITaskQueue } from '../types/index';

export class TaskQueue implements ITaskQueue {
    private running = 0;
    private queue: (() => Promise<void>)[] = [];
    private readonly maxConcurrency: number;

    constructor(maxConcurrency = 8) {
        this.maxConcurrency = maxConcurrency;
    }

    async enqueue<T>(task: () => Promise<T>): Promise<T> {
        return new Promise((resolve, reject) => {
            const wrappedTask = async () => {
                try {
                    const result = await task();
                    resolve(result);
                } catch (error) {
                    reject(error);
                } finally {
                    this.running--;
                    this.pump();
                }
            };

            this.queue.push(wrappedTask);
            this.pump();
        });
    }

    private pump(): void {
        while (this.running < this.maxConcurrency && this.queue.length > 0) {
            const task = this.queue.shift()!;
            this.running++;
            task().catch(() => {
                // Error already handled in wrappedTask
                this.running--;
                this.pump();
            });
        }
    }

    getQueueSize(): number {
        return this.queue.length;
    }

    getRunningTasks(): number {
        return this.running;
    }

    clear(): void {
        this.queue = [];
    }
}

// Rate Limiter for API calls
export class RateLimiter {
    private tokens: number;
    private lastRefill: number;
    private readonly maxTokens: number;
    private readonly refillRate: number; // tokens per second

    constructor(maxTokens: number, refillRate: number) {
        this.maxTokens = maxTokens;
        this.refillRate = refillRate;
        this.tokens = maxTokens;
        this.lastRefill = Date.now();
    }

    async waitForToken(): Promise<void> {
        this.refill();
        
        if (this.tokens >= 1) {
            this.tokens--;
            return;
        }

        // Calculate wait time
        const waitTime = (1 / this.refillRate) * 1000;
        await new Promise(resolve => setTimeout(resolve, waitTime));
        return this.waitForToken();
    }

    private refill(): void {
        const now = Date.now();
        const timePassed = (now - this.lastRefill) / 1000;
        const tokensToAdd = timePassed * this.refillRate;
        
        this.tokens = Math.min(this.maxTokens, this.tokens + tokensToAdd);
        this.lastRefill = now;
    }

    getAvailableTokens(): number {
        this.refill();
        return Math.floor(this.tokens);
    }
}

// Idempotency key generator and tracker
export class IdempotencyManager {
    private processedKeys = new Set<string>();
    private readonly maxKeys = 10000; // Prevent memory leak
    
    generateKey(operation: string, params: any): string {
        const data = JSON.stringify({ operation, params, timestamp: Date.now() });
        return Buffer.from(data).toString('base64');
    }

    isProcessed(key: string): boolean {
        return this.processedKeys.has(key);
    }

    markProcessed(key: string): void {
        if (this.processedKeys.size >= this.maxKeys) {
            // Remove oldest keys (simple FIFO approach)
            const keys = Array.from(this.processedKeys);
            const toRemove = keys.slice(0, this.maxKeys / 2);
            toRemove.forEach(k => this.processedKeys.delete(k));
        }
        
        this.processedKeys.add(key);
    }

    clear(): void {
        this.processedKeys.clear();
    }
}

// Retry policy implementation
export class RetryPolicy {
    constructor(
        public readonly maxRetries: number = 3,
        public readonly baseDelay: number = 1000,
        public readonly maxDelay: number = 30000,
        public readonly backoffMultiplier: number = 2
    ) {}

    async execute<T>(
        operation: () => Promise<T>,
        operationName: string = 'Operation'
    ): Promise<T> {
        let lastError: Error;
        
        for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
            try {
                return await operation();
            } catch (error) {
                lastError = error as Error;
                
                if (attempt === this.maxRetries) {
                    console.error(`❌ ${operationName} failed after ${this.maxRetries + 1} attempts:`, lastError.message);
                    throw lastError;
                }

                const delay = Math.min(
                    this.baseDelay * Math.pow(this.backoffMultiplier, attempt),
                    this.maxDelay
                );

                console.warn(`⚠️ ${operationName} attempt ${attempt + 1} failed, retrying in ${delay}ms:`, lastError.message);
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }

        throw lastError!;
    }
}
