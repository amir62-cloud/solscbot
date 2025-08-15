/**
 * 🚀 Performance Optimizer
 * بهینه‌سازی عملکرد با مانیتورینگ، کش و تحلیل bottleneck‌ها
 */
import { EventEmitter } from 'events';
export interface PerformanceMetrics {
    operationName: string;
    duration: number;
    timestamp: number;
    memoryUsage: NodeJS.MemoryUsage;
    cpuUsage: NodeJS.CpuUsage;
    metadata?: any;
}
export interface CacheEntry<T> {
    value: T;
    timestamp: number;
    accessCount: number;
    lastAccessed: number;
}
export interface OptimizationReport {
    slowOperations: PerformanceMetrics[];
    cacheHitRate: number;
    memoryTrends: MemoryTrend[];
    recommendations: string[];
    totalOperations: number;
    averageResponseTime: number;
}
export interface MemoryTrend {
    timestamp: number;
    heapUsed: number;
    heapTotal: number;
    external: number;
    rss: number;
}
export declare class PerformanceOptimizer extends EventEmitter {
    private config;
    private metrics;
    private cache;
    private operationTimes;
    private cacheHits;
    private cacheMisses;
    private memoryTrends;
    private monitoringInterval;
    constructor(config?: {
        maxMetrics: number;
        cacheMaxSize: number;
        cacheTTL: number;
        memoryMonitoringInterval: number;
        slowOperationThreshold: number;
    });
    /**
     * ⏱️ Measure operation performance
     */
    measureOperation<T>(operationName: string, operation: () => Promise<T> | T, metadata?: any): Promise<T>;
    /**
     * 💾 Intelligent caching system
     */
    cache_get<T>(key: string): T | null;
    cache_set<T>(key: string, value: T, customTTL?: number): void;
    cache_invalidate(key: string): boolean;
    cache_clear(): void;
    /**
     * 🔄 Memoization decorator
     */
    memoize<T extends (...args: any[]) => any>(fn: T, keyGenerator?: (...args: Parameters<T>) => string): T;
    /**
     * 🚀 Batch processing optimization
     */
    batchProcess<T, R>(items: T[], processor: (item: T) => Promise<R>, batchSize?: number, concurrency?: number): Promise<R[]>;
    /**
     * 🔧 Debounce function calls
     */
    debounce<T extends (...args: any[]) => any>(fn: T, delay: number): (...args: Parameters<T>) => void;
    /**
     * ⚡ Throttle function calls
     */
    throttle<T extends (...args: any[]) => any>(fn: T, limit: number): (...args: Parameters<T>) => void;
    /**
     * 📊 Performance analysis and recommendations
     */
    analyzePerformance(): OptimizationReport;
    /**
     * 🎯 Get operation statistics
     */
    getOperationStats(operationName?: string): any;
    /**
     * 🧹 Cleanup and maintenance
     */
    cleanup(): void;
    /**
     * 🔧 Private helper methods
     */
    private recordMetric;
    private evictLRU;
    private createBatches;
    private startMemoryMonitoring;
    private generateRecommendations;
    /**
     * 🛑 Shutdown
     */
    shutdown(): void;
}
export declare const performanceOptimizer: PerformanceOptimizer;
