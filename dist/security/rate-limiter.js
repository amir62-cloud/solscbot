"use strict";
/**
 * ⚡ Rate Limiter
 * سیستم محدودسازی نرخ درخواست‌ها با الگوریتم‌های مختلف
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.createBurstRateLimiter = exports.createTradingRateLimiter = exports.createAPIRateLimiter = exports.RateLimiterFactory = exports.RateLimiter = void 0;
const events_1 = require("events");
class RateLimiter extends events_1.EventEmitter {
    constructor(config) {
        super();
        this.limits = new Map();
        this.config = {
            keyGenerator: (id) => id,
            ...config
        };
        // Auto-cleanup expired entries every minute
        this.cleanupInterval = setInterval(() => {
            this.cleanup();
        }, 60000);
    }
    /**
     * 🚦 Check if request is allowed
     */
    checkLimit(identifier, weight = 1) {
        const key = this.config.keyGenerator(identifier);
        const now = Date.now();
        switch (this.config.algorithm) {
            case 'token-bucket':
                return this.checkTokenBucket(key, weight, now);
            case 'sliding-window':
                return this.checkSlidingWindow(key, weight, now);
            case 'fixed-window':
            default:
                return this.checkFixedWindow(key, weight, now);
        }
    }
    /**
     * 🪣 Token Bucket Algorithm
     */
    checkTokenBucket(key, weight, now) {
        let entry = this.limits.get(key);
        if (!entry) {
            entry = {
                count: 0,
                resetTime: now + this.config.windowMs,
                tokens: this.config.maxRequests,
                lastRefill: now
            };
            this.limits.set(key, entry);
        }
        // Refill tokens based on time passed
        const timePassed = now - entry.lastRefill;
        const refillRate = this.config.maxRequests / this.config.windowMs;
        const tokensToAdd = Math.floor(timePassed * refillRate);
        entry.tokens = Math.min(this.config.maxRequests, entry.tokens + tokensToAdd);
        entry.lastRefill = now;
        // Check if we have enough tokens
        if (entry.tokens >= weight) {
            entry.tokens -= weight;
            entry.count++;
            return {
                allowed: true,
                remaining: entry.tokens,
                resetTime: entry.resetTime
            };
        }
        else {
            this.emit('limitExceeded', {
                key,
                algorithm: 'token-bucket',
                tokensRemaining: entry.tokens
            });
            return {
                allowed: false,
                remaining: 0,
                resetTime: entry.resetTime,
                retryAfter: Math.ceil((weight - entry.tokens) / refillRate)
            };
        }
    }
    /**
     * 🪟 Sliding Window Algorithm
     */
    checkSlidingWindow(key, weight, now) {
        let entry = this.limits.get(key);
        if (!entry) {
            entry = {
                count: 0,
                resetTime: now + this.config.windowMs,
                requests: []
            };
            this.limits.set(key, entry);
        }
        // Remove old requests outside the window
        const windowStart = now - this.config.windowMs;
        entry.requests = entry.requests.filter(req => req.timestamp > windowStart);
        // Count current requests in window
        const currentCount = entry.requests.reduce((sum, req) => {
            if (this.config.skipSuccessfulRequests && req.success)
                return sum;
            if (this.config.skipFailedRequests && !req.success)
                return sum;
            return sum + 1;
        }, 0);
        if (currentCount + weight <= this.config.maxRequests) {
            // Add current request
            entry.requests.push({ timestamp: now, success: true });
            entry.count = currentCount + weight;
            return {
                allowed: true,
                remaining: this.config.maxRequests - entry.count,
                resetTime: Math.min(...entry.requests.map(r => r.timestamp)) + this.config.windowMs
            };
        }
        else {
            this.emit('limitExceeded', {
                key,
                algorithm: 'sliding-window',
                currentCount,
                maxRequests: this.config.maxRequests
            });
            // Calculate retry after based on oldest request
            const oldestRequest = Math.min(...entry.requests.map(r => r.timestamp));
            const retryAfter = Math.max(0, oldestRequest + this.config.windowMs - now);
            return {
                allowed: false,
                remaining: 0,
                resetTime: oldestRequest + this.config.windowMs,
                retryAfter
            };
        }
    }
    /**
     * 🕒 Fixed Window Algorithm
     */
    checkFixedWindow(key, weight, now) {
        let entry = this.limits.get(key);
        if (!entry || now >= entry.resetTime) {
            // Create new window
            entry = {
                count: 0,
                resetTime: now + this.config.windowMs
            };
            this.limits.set(key, entry);
        }
        if (entry.count + weight <= this.config.maxRequests) {
            entry.count += weight;
            return {
                allowed: true,
                remaining: this.config.maxRequests - entry.count,
                resetTime: entry.resetTime
            };
        }
        else {
            this.emit('limitExceeded', {
                key,
                algorithm: 'fixed-window',
                currentCount: entry.count,
                maxRequests: this.config.maxRequests
            });
            return {
                allowed: false,
                remaining: 0,
                resetTime: entry.resetTime,
                retryAfter: entry.resetTime - now
            };
        }
    }
    /**
     * 📊 Get rate limit statistics
     */
    getStats(identifier) {
        if (identifier) {
            const key = this.config.keyGenerator(identifier);
            const entry = this.limits.get(key);
            return entry ? {
                count: entry.count,
                remaining: this.config.maxRequests - entry.count,
                resetTime: entry.resetTime,
                tokens: entry.tokens,
                requestHistory: entry.requests?.length || 0
            } : null;
        }
        return {
            totalKeys: this.limits.size,
            algorithm: this.config.algorithm,
            windowMs: this.config.windowMs,
            maxRequests: this.config.maxRequests,
            activeEntries: Array.from(this.limits.entries()).map(([key, entry]) => ({
                key: key.substring(0, 8) + '...',
                count: entry.count,
                remaining: this.config.maxRequests - entry.count,
                resetTime: entry.resetTime
            }))
        };
    }
    /**
     * 🗑️ Reset specific key
     */
    reset(identifier) {
        const key = this.config.keyGenerator(identifier);
        return this.limits.delete(key);
    }
    /**
     * 🔄 Reset all limits
     */
    resetAll() {
        this.limits.clear();
        this.emit('resetAll');
    }
    /**
     * ⚙️ Update configuration
     */
    updateConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
        this.emit('configUpdated', this.config);
    }
    /**
     * 🧹 Cleanup expired entries
     */
    cleanup() {
        const now = Date.now();
        let cleanedCount = 0;
        for (const [key, entry] of this.limits.entries()) {
            // Clean based on algorithm
            if (this.config.algorithm === 'sliding-window') {
                // Remove entries with no recent requests
                if (entry.requests && entry.requests.length === 0) {
                    this.limits.delete(key);
                    cleanedCount++;
                }
                else if (entry.requests) {
                    // Clean old requests within the entry
                    const windowStart = now - this.config.windowMs;
                    const oldLength = entry.requests.length;
                    entry.requests = entry.requests.filter(req => req.timestamp > windowStart);
                    // Remove entry if no requests remain
                    if (entry.requests.length === 0) {
                        this.limits.delete(key);
                        cleanedCount++;
                    }
                }
            }
            else {
                // For fixed-window and token-bucket, clean expired windows
                if (now >= entry.resetTime + this.config.windowMs) {
                    this.limits.delete(key);
                    cleanedCount++;
                }
            }
        }
        if (cleanedCount > 0) {
            this.emit('cleanup', {
                cleanedEntries: cleanedCount,
                remainingEntries: this.limits.size
            });
        }
    }
    /**
     * 🛑 Shutdown rate limiter
     */
    shutdown() {
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
        }
        this.limits.clear();
        this.removeAllListeners();
    }
}
exports.RateLimiter = RateLimiter;
/**
 * 🏭 Rate Limiter Factory
 */
class RateLimiterFactory {
    /**
     * 🎯 Create or get rate limiter
     */
    static create(name, config) {
        let limiter = this.limiters.get(name);
        if (!limiter) {
            limiter = new RateLimiter(config);
            this.limiters.set(name, limiter);
        }
        else {
            // Update existing limiter config
            limiter.updateConfig(config);
        }
        return limiter;
    }
    /**
     * 📋 Get existing limiter
     */
    static get(name) {
        return this.limiters.get(name);
    }
    /**
     * 🗑️ Remove limiter
     */
    static remove(name) {
        const limiter = this.limiters.get(name);
        if (limiter) {
            limiter.shutdown();
            return this.limiters.delete(name);
        }
        return false;
    }
    /**
     * 📊 Get all limiters stats
     */
    static getAllStats() {
        const stats = {};
        for (const [name, limiter] of this.limiters) {
            stats[name] = limiter.getStats();
        }
        return stats;
    }
    /**
     * 🧹 Cleanup all limiters
     */
    static cleanup() {
        for (const limiter of this.limiters.values()) {
            limiter.shutdown();
        }
        this.limiters.clear();
    }
}
exports.RateLimiterFactory = RateLimiterFactory;
RateLimiterFactory.limiters = new Map();
// Pre-configured rate limiters
const createAPIRateLimiter = (rps = 10) => new RateLimiter({
    windowMs: 1000,
    maxRequests: rps,
    algorithm: 'sliding-window'
});
exports.createAPIRateLimiter = createAPIRateLimiter;
const createTradingRateLimiter = (tpm = 60) => new RateLimiter({
    windowMs: 60000,
    maxRequests: tpm,
    algorithm: 'token-bucket'
});
exports.createTradingRateLimiter = createTradingRateLimiter;
const createBurstRateLimiter = (burst = 5) => new RateLimiter({
    windowMs: 1000,
    maxRequests: burst,
    algorithm: 'fixed-window'
});
exports.createBurstRateLimiter = createBurstRateLimiter;
//# sourceMappingURL=rate-limiter.js.map