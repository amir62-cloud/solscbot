"use strict";
/**
 * 🚀 Performance Optimizer
 * بهینه‌سازی عملکرد با مانیتورینگ، کش و تحلیل bottleneck‌ها
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.performanceOptimizer = exports.PerformanceOptimizer = void 0;
const perf_hooks_1 = require("perf_hooks");
const events_1 = require("events");
class PerformanceOptimizer extends events_1.EventEmitter {
    constructor(config = {
        maxMetrics: 1000,
        cacheMaxSize: 100,
        cacheTTL: 300000, // 5 minutes
        memoryMonitoringInterval: 10000, // 10 seconds
        slowOperationThreshold: 100 // ms
    }) {
        super();
        this.config = config;
        this.metrics = [];
        this.cache = new Map();
        this.operationTimes = new Map();
        this.cacheHits = 0;
        this.cacheMisses = 0;
        this.memoryTrends = [];
        this.monitoringInterval = null;
        this.startMemoryMonitoring();
    }
    /**
     * ⏱️ Measure operation performance
     */
    async measureOperation(operationName, operation, metadata) {
        const startTime = perf_hooks_1.performance.now();
        const startCpuUsage = process.cpuUsage();
        const startMemory = process.memoryUsage();
        try {
            const result = await operation();
            const endTime = perf_hooks_1.performance.now();
            const duration = endTime - startTime;
            const endCpuUsage = process.cpuUsage(startCpuUsage);
            const endMemory = process.memoryUsage();
            const metric = {
                operationName,
                duration,
                timestamp: Date.now(),
                memoryUsage: {
                    rss: endMemory.rss - startMemory.rss,
                    heapTotal: endMemory.heapTotal - startMemory.heapTotal,
                    heapUsed: endMemory.heapUsed - startMemory.heapUsed,
                    external: endMemory.external - startMemory.external,
                    arrayBuffers: endMemory.arrayBuffers - startMemory.arrayBuffers || 0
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
        }
        catch (error) {
            const endTime = perf_hooks_1.performance.now();
            const duration = endTime - startTime;
            this.recordMetric({
                operationName: `${operationName}_ERROR`,
                duration,
                timestamp: Date.now(),
                memoryUsage: process.memoryUsage(),
                cpuUsage: process.cpuUsage(startCpuUsage),
                metadata: { ...metadata, error: error.message }
            });
            throw error;
        }
    }
    /**
     * 💾 Intelligent caching system
     */
    cache_get(key) {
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
    cache_set(key, value, customTTL) {
        // Implement LRU eviction if cache is full
        if (this.cache.size >= this.config.cacheMaxSize) {
            this.evictLRU();
        }
        const entry = {
            value,
            timestamp: Date.now(),
            accessCount: 1,
            lastAccessed: Date.now()
        };
        this.cache.set(key, entry);
    }
    cache_invalidate(key) {
        return this.cache.delete(key);
    }
    cache_clear() {
        this.cache.clear();
        this.cacheHits = 0;
        this.cacheMisses = 0;
    }
    /**
     * 🔄 Memoization decorator
     */
    memoize(fn, keyGenerator) {
        const cache = new Map();
        return ((...args) => {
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
        });
    }
    /**
     * 🚀 Batch processing optimization
     */
    async batchProcess(items, processor, batchSize = 10, concurrency = 3) {
        const results = [];
        const batches = this.createBatches(items, batchSize);
        for (let i = 0; i < batches.length; i += concurrency) {
            const currentBatches = batches.slice(i, i + concurrency);
            const batchPromises = currentBatches.map(async (batch) => {
                const batchResults = [];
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
    debounce(fn, delay) {
        let timeoutId;
        return (...args) => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => fn(...args), delay);
        };
    }
    /**
     * ⚡ Throttle function calls
     */
    throttle(fn, limit) {
        let inThrottle;
        return (...args) => {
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
    analyzePerformance() {
        const slowOperations = this.metrics.filter(metric => metric.duration > this.config.slowOperationThreshold);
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
    getOperationStats(operationName) {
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
    cleanup() {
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
    recordMetric(metric) {
        this.metrics.push(metric);
        // Keep only recent metrics
        if (this.metrics.length > this.config.maxMetrics) {
            this.metrics = this.metrics.slice(-this.config.maxMetrics);
        }
        this.emit('metric', metric);
    }
    evictLRU() {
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
    createBatches(items, batchSize) {
        const batches = [];
        for (let i = 0; i < items.length; i += batchSize) {
            batches.push(items.slice(i, i + batchSize));
        }
        return batches;
    }
    startMemoryMonitoring() {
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
    generateRecommendations(slowOperations, cacheHitRate) {
        const recommendations = [];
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
            const slowestOp = slowOperations.reduce((prev, current) => prev.duration > current.duration ? prev : current);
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
    shutdown() {
        if (this.monitoringInterval) {
            clearInterval(this.monitoringInterval);
            this.monitoringInterval = null;
        }
        this.removeAllListeners();
        this.emit('shutdown');
    }
}
exports.PerformanceOptimizer = PerformanceOptimizer;
// Export singleton instance
exports.performanceOptimizer = new PerformanceOptimizer();
//# sourceMappingURL=performance-optimizer.js.map