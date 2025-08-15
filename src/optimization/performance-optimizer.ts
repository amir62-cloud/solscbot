/**
 * 🚀 Performance Optimizer
 * بهینه‌سازی عملکرد با مانیتورینگ، کش و تحلیل bottleneck‌ها
 */

import { performance } from 'perf_hooks';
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

export class PerformanceOptimizer extends EventEmitter {
    private metrics: PerformanceMetrics[] = [];
    private cache: Map<string, CacheEntry<any>> = new Map();
    private operationTimes: Map<string, number> = new Map();
    private cacheHits = 0;
    private cacheMisses = 0;
    private memoryTrends: MemoryTrend[] = [];
    private monitoringInterval: NodeJS.Timeout | null = null;

    constructor(
        private config = {
            maxMetrics: 1000,
            cacheMaxSize: 100,
            cacheTTL: 300000, // 5 minutes
            memoryMonitoringInterval: 10000, // 10 seconds
            slowOperationThreshold: 100 // ms
        }
    ) {
        super();
        this.startMemoryMonitoring();
    }

    /**
     * ⏱️ Measure operation performance
     */
    async measureOperation<T>(
        operationName: string,
        operation: () => Promise<T> | T,
        metadata?: any
    ): Promise<T> {
        const startTime = performance.now();
        const startCpuUsage = process.cpuUsage();
        const startMemory = process.memoryUsage();

        try {
            const result = await operation();
            
            const endTime = performance.now();
            const duration = endTime - startTime;
            const endCpuUsage = process.cpuUsage(startCpuUsage);
            const endMemory = process.memoryUsage();

            const metric: PerformanceMetrics = {
                operationName,
                duration,
                timestamp: Date.now(),
                memoryUsage: {
                    rss: endMemory.rss - startMemory.rss,
                    heapTotal: endMemory.heapTotal - startMemory.heapTotal,
                    heapUsed: endMemory.heapUsed - startMemory.heapUsed,
                    external: endMemory.external - startMemory.external,
                    arrayBuffers: (endMemory as any).arrayBuffers - (startMemory as any).arrayBuffers || 0
                },
                cpuUsage: endCpuUsage,
                metadata
            };

            this.recordMetric(metric);

            // Emit event for slow operations
            if (duration > this.config.slowOperationThreshold) {
                this.emit('slowOperation', metric);
            }

            return result;

        } catch (error) {
            const endTime = performance.now();
            const duration = endTime - startTime;

            this.recordMetric({
                operationName: `${operationName}_ERROR`,
                duration,
                timestamp: Date.now(),
                memoryUsage: process.memoryUsage(),
                cpuUsage: process.cpuUsage(startCpuUsage),
                metadata: { ...metadata, error: (error as Error).message }
            });

            throw error;
        }
    }

    /**
     * 💾 Intelligent caching system
     */
    cache_get<T>(key: string): T | null {
        const entry = this.cache.get(key);
        
        if (!entry) {
            this.cacheMisses++;
            return null;
        }

        // Check TTL
        if (Date.now() - entry.timestamp > this.config.cacheTTL) {
            this.cache.delete(key);
            this.cacheMisses++;
            return null;
        }

        // Update access stats
        entry.accessCount++;
        entry.lastAccessed = Date.now();
        this.cacheHits++;

        return entry.value;
    }

    cache_set<T>(key: string, value: T, customTTL?: number): void {
        // Implement LRU eviction if cache is full
        if (this.cache.size >= this.config.cacheMaxSize) {
            this.evictLRU();
        }

        const entry: CacheEntry<T> = {
            value,
            timestamp: Date.now(),
            accessCount: 1,
            lastAccessed: Date.now()
        };

        this.cache.set(key, entry);
    }

    cache_invalidate(key: string): boolean {
        return this.cache.delete(key);
    }

    cache_clear(): void {
        this.cache.clear();
        this.cacheHits = 0;
        this.cacheMisses = 0;
    }

    /**
     * 🔄 Memoization decorator
     */
    memoize<T extends (...args: any[]) => any>(
        fn: T,
        keyGenerator?: (...args: Parameters<T>) => string
    ): T {
        const cache = new Map<string, { result: ReturnType<T>; timestamp: number }>();
        
        return ((...args: Parameters<T>) => {
            const key = keyGenerator ? keyGenerator(...args) : JSON.stringify(args);
            const cached = cache.get(key);
            
            if (cached && Date.now() - cached.timestamp < this.config.cacheTTL) {
                this.cacheHits++;
                return cached.result;
            }

            const result = fn(...args);
            cache.set(key, { result, timestamp: Date.now() });
            this.cacheMisses++;
            
            return result;
        }) as T;
    }

    /**
     * 🚀 Batch processing optimization
     */
    async batchProcess<T, R>(
        items: T[],
        processor: (item: T) => Promise<R>,
        batchSize = 10,
        concurrency = 3
    ): Promise<R[]> {
        const results: R[] = [];
        const batches = this.createBatches(items, batchSize);

        for (let i = 0; i < batches.length; i += concurrency) {
            const currentBatches = batches.slice(i, i + concurrency);
            
            const batchPromises = currentBatches.map(async batch => {
                const batchResults: R[] = [];
                for (const item of batch) {
                    const result = await processor(item);
                    batchResults.push(result);
                }
                return batchResults;
            });

            const batchResults = await Promise.all(batchPromises);
            results.push(...batchResults.flat());

            // Yield control to event loop
            await new Promise(resolve => setImmediate(resolve));
        }

        return results;
    }

    /**
     * 🔧 Debounce function calls
     */
    debounce<T extends (...args: any[]) => any>(
        fn: T,
        delay: number
    ): (...args: Parameters<T>) => void {
        let timeoutId: NodeJS.Timeout;
        
        return (...args: Parameters<T>) => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => fn(...args), delay);
        };
    }

    /**
     * ⚡ Throttle function calls
     */
    throttle<T extends (...args: any[]) => any>(
        fn: T,
        limit: number
    ): (...args: Parameters<T>) => void {
        let inThrottle: boolean;
        
        return (...args: Parameters<T>) => {
            if (!inThrottle) {
                fn(...args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    /**
     * 📊 Performance analysis and recommendations
     */
    analyzePerformance(): OptimizationReport {
        const slowOperations = this.metrics.filter(
            metric => metric.duration > this.config.slowOperationThreshold
        );

        const totalOperations = this.metrics.length;
        const averageResponseTime = totalOperations > 0 
            ? this.metrics.reduce((sum, metric) => sum + metric.duration, 0) / totalOperations
            : 0;

        const cacheTotal = this.cacheHits + this.cacheMisses;
        const cacheHitRate = cacheTotal > 0 ? (this.cacheHits / cacheTotal) * 100 : 0;

        const recommendations = this.generateRecommendations(slowOperations, cacheHitRate);

        return {
            slowOperations: slowOperations.slice(-10), // Last 10 slow operations
            cacheHitRate,
            memoryTrends: this.memoryTrends.slice(-20), // Last 20 memory snapshots
            recommendations,
            totalOperations,
            averageResponseTime
        };
    }

    /**
     * 🎯 Get operation statistics
     */
    getOperationStats(operationName?: string): any {
        const relevantMetrics = operationName 
            ? this.metrics.filter(m => m.operationName === operationName)
            : this.metrics;

        if (relevantMetrics.length === 0) {
            return { count: 0, averageDuration: 0, minDuration: 0, maxDuration: 0 };
        }

        const durations = relevantMetrics.map(m => m.duration);
        
        return {
            count: relevantMetrics.length,
            averageDuration: durations.reduce((a, b) => a + b, 0) / durations.length,
            minDuration: Math.min(...durations),
            maxDuration: Math.max(...durations),
            totalDuration: durations.reduce((a, b) => a + b, 0),
            lastExecuted: Math.max(...relevantMetrics.map(m => m.timestamp))
        };
    }

    /**
     * 🧹 Cleanup and maintenance
     */
    cleanup(): void {
        // Clean old metrics
        const cutoff = Date.now() - (24 * 60 * 60 * 1000); // 24 hours
        this.metrics = this.metrics.filter(metric => metric.timestamp > cutoff);

        // Clean expired cache entries
        const now = Date.now();
        for (const [key, entry] of this.cache) {
            if (now - entry.timestamp > this.config.cacheTTL) {
                this.cache.delete(key);
            }
        }

        // Clean old memory trends
        this.memoryTrends = this.memoryTrends.slice(-100); // Keep last 100

        this.emit('cleanup', {
            metricsCount: this.metrics.length,
            cacheSize: this.cache.size,
            memoryTrendsCount: this.memoryTrends.length
        });
    }

    /**
     * 🔧 Private helper methods
     */
    private recordMetric(metric: PerformanceMetrics): void {
        this.metrics.push(metric);
        
        // Keep only recent metrics
        if (this.metrics.length > this.config.maxMetrics) {
            this.metrics = this.metrics.slice(-this.config.maxMetrics);
        }

        this.emit('metric', metric);
    }

    private evictLRU(): void {
        let lruKey = '';
        let lruTime = Date.now();

        for (const [key, entry] of this.cache) {
            if (entry.lastAccessed < lruTime) {
                lruTime = entry.lastAccessed;
                lruKey = key;
            }
        }

        if (lruKey) {
            this.cache.delete(lruKey);
        }
    }

    private createBatches<T>(items: T[], batchSize: number): T[][] {
        const batches: T[][] = [];
        for (let i = 0; i < items.length; i += batchSize) {
            batches.push(items.slice(i, i + batchSize));
        }
        return batches;
    }

    private startMemoryMonitoring(): void {
        this.monitoringInterval = setInterval(() => {
            const memUsage = process.memoryUsage();
            this.memoryTrends.push({
                timestamp: Date.now(),
                heapUsed: memUsage.heapUsed,
                heapTotal: memUsage.heapTotal,
                external: memUsage.external,
                rss: memUsage.rss
            });

            // Keep only recent trends
            if (this.memoryTrends.length > 200) {
                this.memoryTrends = this.memoryTrends.slice(-200);
            }
        }, this.config.memoryMonitoringInterval);
    }

    private generateRecommendations(
        slowOperations: PerformanceMetrics[], 
        cacheHitRate: number
    ): string[] {
        const recommendations: string[] = [];

        // Cache recommendations
        if (cacheHitRate < 50) {
            recommendations.push('🔄 Consider increasing cache usage - current hit rate is low');
        }

        // Memory recommendations
        const latestMemory = this.memoryTrends[this.memoryTrends.length - 1];
        if (latestMemory && latestMemory.heapUsed > 500 * 1024 * 1024) { // 500MB
            recommendations.push('💾 High memory usage detected - consider memory optimization');
        }

        // Slow operations recommendations
        if (slowOperations.length > 0) {
            const slowestOp = slowOperations.reduce((prev, current) => 
                prev.duration > current.duration ? prev : current
            );
            recommendations.push(`⚡ Optimize "${slowestOp.operationName}" - taking ${slowestOp.duration.toFixed(2)}ms`);
        }

        // General recommendations
        if (this.cache.size === 0) {
            recommendations.push('💾 Enable caching for frequently accessed data');
        }

        if (recommendations.length === 0) {
            recommendations.push('✅ Performance looks good! No immediate optimizations needed');
        }

        return recommendations;
    }

    /**
     * 🛑 Shutdown
     */
    shutdown(): void {
        if (this.monitoringInterval) {
            clearInterval(this.monitoringInterval);
            this.monitoringInterval = null;
        }
        
        this.removeAllListeners();
        this.emit('shutdown');
    }
}

// Export singleton instance
export const performanceOptimizer = new PerformanceOptimizer();
