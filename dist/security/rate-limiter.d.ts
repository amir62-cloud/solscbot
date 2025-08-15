/**
 * ⚡ Rate Limiter
 * سیستم محدودسازی نرخ درخواست‌ها با الگوریتم‌های مختلف
 */
import { EventEmitter } from 'events';
export interface RateLimitConfig {
    windowMs: number;
    maxRequests: number;
    algorithm: 'token-bucket' | 'sliding-window' | 'fixed-window';
    skipSuccessfulRequests?: boolean;
    skipFailedRequests?: boolean;
    keyGenerator?: (identifier: string) => string;
}
export interface RateLimitResult {
    allowed: boolean;
    remaining: number;
    resetTime: number;
    retryAfter?: number;
}
export interface RateLimitEntry {
    count: number;
    resetTime: number;
    tokens?: number;
    lastRefill?: number;
    requests?: Array<{
        timestamp: number;
        success: boolean;
    }>;
}
export declare class RateLimiter extends EventEmitter {
    private limits;
    private config;
    private cleanupInterval;
    constructor(config: RateLimitConfig);
    /**
     * 🚦 Check if request is allowed
     */
    checkLimit(identifier: string, weight?: number): RateLimitResult;
    /**
     * 🪣 Token Bucket Algorithm
     */
    private checkTokenBucket;
    /**
     * 🪟 Sliding Window Algorithm
     */
    private checkSlidingWindow;
    /**
     * 🕒 Fixed Window Algorithm
     */
    private checkFixedWindow;
    /**
     * 📊 Get rate limit statistics
     */
    getStats(identifier?: string): any;
    /**
     * 🗑️ Reset specific key
     */
    reset(identifier: string): boolean;
    /**
     * 🔄 Reset all limits
     */
    resetAll(): void;
    /**
     * ⚙️ Update configuration
     */
    updateConfig(newConfig: Partial<RateLimitConfig>): void;
    /**
     * 🧹 Cleanup expired entries
     */
    private cleanup;
    /**
     * 🛑 Shutdown rate limiter
     */
    shutdown(): void;
}
/**
 * 🏭 Rate Limiter Factory
 */
export declare class RateLimiterFactory {
    private static limiters;
    /**
     * 🎯 Create or get rate limiter
     */
    static create(name: string, config: RateLimitConfig): RateLimiter;
    /**
     * 📋 Get existing limiter
     */
    static get(name: string): RateLimiter | undefined;
    /**
     * 🗑️ Remove limiter
     */
    static remove(name: string): boolean;
    /**
     * 📊 Get all limiters stats
     */
    static getAllStats(): Record<string, any>;
    /**
     * 🧹 Cleanup all limiters
     */
    static cleanup(): void;
}
export declare const createAPIRateLimiter: (rps?: number) => RateLimiter;
export declare const createTradingRateLimiter: (tpm?: number) => RateLimiter;
export declare const createBurstRateLimiter: (burst?: number) => RateLimiter;
