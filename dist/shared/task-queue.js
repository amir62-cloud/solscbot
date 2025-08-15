"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RetryPolicy = exports.IdempotencyManager = exports.RateLimiter = exports.TaskQueue = void 0;
class TaskQueue {
    constructor(maxConcurrency = 8) {
        this.running = 0;
        this.queue = [];
        this.maxConcurrency = maxConcurrency;
    }
    async enqueue(task) {
        return new Promise((resolve, reject) => {
            const wrappedTask = async () => {
                try {
                    const result = await task();
                    resolve(result);
                }
                catch (error) {
                    reject(error);
                }
                finally {
                    this.running--;
                    this.pump();
                }
            };
            this.queue.push(wrappedTask);
            this.pump();
        });
    }
    pump() {
        while (this.running < this.maxConcurrency && this.queue.length > 0) {
            const task = this.queue.shift();
            this.running++;
            task().catch(() => {
                // Error already handled in wrappedTask
                this.running--;
                this.pump();
            });
        }
    }
    getQueueSize() {
        return this.queue.length;
    }
    getRunningTasks() {
        return this.running;
    }
    clear() {
        this.queue = [];
    }
}
exports.TaskQueue = TaskQueue;
// Rate Limiter for API calls
class RateLimiter {
    constructor(maxTokens, refillRate) {
        this.maxTokens = maxTokens;
        this.refillRate = refillRate;
        this.tokens = maxTokens;
        this.lastRefill = Date.now();
    }
    async waitForToken() {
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
    refill() {
        const now = Date.now();
        const timePassed = (now - this.lastRefill) / 1000;
        const tokensToAdd = timePassed * this.refillRate;
        this.tokens = Math.min(this.maxTokens, this.tokens + tokensToAdd);
        this.lastRefill = now;
    }
    getAvailableTokens() {
        this.refill();
        return Math.floor(this.tokens);
    }
}
exports.RateLimiter = RateLimiter;
// Idempotency key generator and tracker
class IdempotencyManager {
    constructor() {
        this.processedKeys = new Set();
        this.maxKeys = 10000; // Prevent memory leak
    }
    generateKey(operation, params) {
        const data = JSON.stringify({ operation, params, timestamp: Date.now() });
        return Buffer.from(data).toString('base64');
    }
    isProcessed(key) {
        return this.processedKeys.has(key);
    }
    markProcessed(key) {
        if (this.processedKeys.size >= this.maxKeys) {
            // Remove oldest keys (simple FIFO approach)
            const keys = Array.from(this.processedKeys);
            const toRemove = keys.slice(0, this.maxKeys / 2);
            toRemove.forEach(k => this.processedKeys.delete(k));
        }
        this.processedKeys.add(key);
    }
    clear() {
        this.processedKeys.clear();
    }
}
exports.IdempotencyManager = IdempotencyManager;
// Retry policy implementation
class RetryPolicy {
    constructor(maxRetries = 3, baseDelay = 1000, maxDelay = 30000, backoffMultiplier = 2) {
        this.maxRetries = maxRetries;
        this.baseDelay = baseDelay;
        this.maxDelay = maxDelay;
        this.backoffMultiplier = backoffMultiplier;
    }
    async execute(operation, operationName = 'Operation') {
        let lastError;
        for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
            try {
                return await operation();
            }
            catch (error) {
                lastError = error;
                if (attempt === this.maxRetries) {
                    console.error(`❌ ${operationName} failed after ${this.maxRetries + 1} attempts:`, lastError.message);
                    throw lastError;
                }
                const delay = Math.min(this.baseDelay * Math.pow(this.backoffMultiplier, attempt), this.maxDelay);
                console.warn(`⚠️ ${operationName} attempt ${attempt + 1} failed, retrying in ${delay}ms:`, lastError.message);
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
        throw lastError;
    }
}
exports.RetryPolicy = RetryPolicy;
//# sourceMappingURL=task-queue.js.map