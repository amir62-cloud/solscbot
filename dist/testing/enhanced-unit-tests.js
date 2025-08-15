"use strict";
/**
 * 🧪 Enhanced Unit Tests for Core Components
 * تست‌های واحد جامع با استفاده از framework سفارشی
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.runEnhancedUnitTests = runEnhancedUnitTests;
const unit_test_framework_1 = require("../testing/unit-test-framework");
const security_manager_1 = require("../security/security-manager");
const rate_limiter_1 = require("../security/rate-limiter");
const performance_optimizer_1 = require("../optimization/performance-optimizer");
// Mock console to reduce noise during tests
const originalConsole = console.log;
console.log = () => { }; // Silence console during tests
/**
 * 🔒 Security Manager Tests
 */
(0, unit_test_framework_1.describe)('SecurityManager', () => {
    const securityManager = new security_manager_1.SecurityManager({
        maxRequestsPerMinute: 10,
        apiKeyRotationHours: 1,
        enableEncryption: true,
        saltRounds: 4, // Lower for faster tests
        tokenExpirationMinutes: 5
    });
    (0, unit_test_framework_1.it)('should validate valid input correctly', () => {
        const result = securityManager.validateInput('test@example.com', {
            type: 'string',
            minLength: 5,
            maxLength: 50,
            pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        });
        (0, unit_test_framework_1.expect)(result.isValid).toBe(true);
        (0, unit_test_framework_1.expect)(result.errors).toEqual([]);
    });
    (0, unit_test_framework_1.it)('should reject invalid input', () => {
        const result = securityManager.validateInput('short', {
            type: 'string',
            minLength: 10,
            maxLength: 50
        });
        (0, unit_test_framework_1.expect)(result.isValid).toBe(false);
        (0, unit_test_framework_1.expect)(result.errors.length).toBeGreaterThan(0);
    });
    (0, unit_test_framework_1.it)('should detect XSS attempts', () => {
        const result = securityManager.validateInput('<script>alert("xss")</script>', {
            type: 'string'
        });
        (0, unit_test_framework_1.expect)(result.isValid).toBe(false);
        (0, unit_test_framework_1.expect)(result.errors.some(e => e.includes('malicious'))).toBe(true);
    });
    (0, unit_test_framework_1.it)('should validate Solana addresses', () => {
        // Valid base58 format (simplified test)
        const validResult = securityManager.validateInput('11111111111111111111111111111112', {
            isSolanaAddress: true
        });
        const invalidResult = securityManager.validateInput('invalid-address', {
            isSolanaAddress: true
        });
        (0, unit_test_framework_1.expect)(validResult.isValid).toBe(true);
        (0, unit_test_framework_1.expect)(invalidResult.isValid).toBe(false);
    });
    (0, unit_test_framework_1.it)('should manage API keys correctly', () => {
        const apiKey = securityManager.generateApiKey('test-user');
        (0, unit_test_framework_1.expect)(typeof apiKey).toBe('string');
        (0, unit_test_framework_1.expect)(apiKey.length).toBeGreaterThan(0);
        const isValid = securityManager.validateApiKey('test-user', apiKey);
        (0, unit_test_framework_1.expect)(isValid).toBe(true);
        const isInvalid = securityManager.validateApiKey('test-user', 'wrong-key');
        (0, unit_test_framework_1.expect)(isInvalid).toBe(false);
    });
    (0, unit_test_framework_1.it)('should handle rate limiting', () => {
        // Test rate limiting
        for (let i = 0; i < 15; i++) {
            const result = securityManager.checkRateLimit('test-identifier');
            if (i < 10) {
                (0, unit_test_framework_1.expect)(result.allowed).toBe(true);
            }
            else {
                (0, unit_test_framework_1.expect)(result.allowed).toBe(false);
            }
        }
    });
    (0, unit_test_framework_1.it)('should encrypt and decrypt data', () => {
        const originalData = 'sensitive information';
        const encrypted = securityManager.encrypt(originalData);
        const decrypted = securityManager.decrypt(encrypted);
        (0, unit_test_framework_1.expect)(encrypted).not.toBe(originalData);
        (0, unit_test_framework_1.expect)(decrypted).toBe(originalData);
    });
});
/**
 * ⚡ Rate Limiter Tests
 */
(0, unit_test_framework_1.describe)('RateLimiter', () => {
    (0, unit_test_framework_1.it)('should handle fixed window algorithm', () => {
        const limiter = new rate_limiter_1.RateLimiter({
            windowMs: 1000,
            maxRequests: 5,
            algorithm: 'fixed-window'
        });
        // Should allow up to maxRequests
        for (let i = 0; i < 5; i++) {
            const result = limiter.checkLimit('test-user');
            (0, unit_test_framework_1.expect)(result.allowed).toBe(true);
            (0, unit_test_framework_1.expect)(result.remaining).toBe(4 - i);
        }
        // Should reject after limit
        const result = limiter.checkLimit('test-user');
        (0, unit_test_framework_1.expect)(result.allowed).toBe(false);
        (0, unit_test_framework_1.expect)(result.remaining).toBe(0);
    });
    (0, unit_test_framework_1.it)('should handle token bucket algorithm', () => {
        const limiter = new rate_limiter_1.RateLimiter({
            windowMs: 1000,
            maxRequests: 10,
            algorithm: 'token-bucket'
        });
        // Should start with full bucket
        const result1 = limiter.checkLimit('test-user', 5);
        (0, unit_test_framework_1.expect)(result1.allowed).toBe(true);
        (0, unit_test_framework_1.expect)(result1.remaining).toBe(5);
        // Should consume remaining tokens
        const result2 = limiter.checkLimit('test-user', 5);
        (0, unit_test_framework_1.expect)(result2.allowed).toBe(true);
        (0, unit_test_framework_1.expect)(result2.remaining).toBe(0);
        // Should reject when no tokens left
        const result3 = limiter.checkLimit('test-user', 1);
        (0, unit_test_framework_1.expect)(result3.allowed).toBe(false);
    });
    (0, unit_test_framework_1.it)('should handle sliding window algorithm', () => {
        const limiter = new rate_limiter_1.RateLimiter({
            windowMs: 1000,
            maxRequests: 3,
            algorithm: 'sliding-window'
        });
        // Fill the window
        for (let i = 0; i < 3; i++) {
            const result = limiter.checkLimit('test-user');
            (0, unit_test_framework_1.expect)(result.allowed).toBe(true);
        }
        // Should reject when window is full
        const result = limiter.checkLimit('test-user');
        (0, unit_test_framework_1.expect)(result.allowed).toBe(false);
    });
    (0, unit_test_framework_1.it)('should reset limits correctly', () => {
        const limiter = new rate_limiter_1.RateLimiter({
            windowMs: 1000,
            maxRequests: 2,
            algorithm: 'fixed-window'
        });
        // Fill the limit
        limiter.checkLimit('test-user');
        limiter.checkLimit('test-user');
        const blockedResult = limiter.checkLimit('test-user');
        (0, unit_test_framework_1.expect)(blockedResult.allowed).toBe(false);
        // Reset the user
        limiter.reset('test-user');
        const allowedResult = limiter.checkLimit('test-user');
        (0, unit_test_framework_1.expect)(allowedResult.allowed).toBe(true);
    });
});
/**
 * 🚀 Performance Optimizer Tests
 */
(0, unit_test_framework_1.describe)('PerformanceOptimizer', () => {
    const optimizer = new performance_optimizer_1.PerformanceOptimizer({
        maxMetrics: 100,
        cacheMaxSize: 10,
        cacheTTL: 1000, // 1 second for testing
        memoryMonitoringInterval: 5000, // 5 seconds for testing
        slowOperationThreshold: 50
    });
    (0, unit_test_framework_1.it)('should measure operation performance', async () => {
        const result = await optimizer.measureOperation('test-operation', async () => {
            await new Promise(resolve => setTimeout(resolve, 100));
            return 'success';
        });
        (0, unit_test_framework_1.expect)(result).toBe('success');
        const stats = optimizer.getOperationStats('test-operation');
        (0, unit_test_framework_1.expect)(stats.count).toBe(1);
        (0, unit_test_framework_1.expect)(stats.averageDuration).toBeGreaterThan(90);
    });
    (0, unit_test_framework_1.it)('should handle cache operations', () => {
        // Cache miss
        const missed = optimizer.cache_get('test-key');
        (0, unit_test_framework_1.expect)(missed).toBe(null);
        // Cache set and hit
        optimizer.cache_set('test-key', 'test-value');
        const hit = optimizer.cache_get('test-key');
        (0, unit_test_framework_1.expect)(hit).toBe('test-value');
        // Cache invalidation
        const invalidated = optimizer.cache_invalidate('test-key');
        (0, unit_test_framework_1.expect)(invalidated).toBe(true);
        const afterInvalidation = optimizer.cache_get('test-key');
        (0, unit_test_framework_1.expect)(afterInvalidation).toBe(null);
    });
    (0, unit_test_framework_1.it)('should implement memoization', () => {
        let callCount = 0;
        const expensiveFunction = optimizer.memoize((x) => {
            callCount++;
            return x * 2;
        });
        // First call
        const result1 = expensiveFunction(5);
        (0, unit_test_framework_1.expect)(result1).toBe(10);
        (0, unit_test_framework_1.expect)(callCount).toBe(1);
        // Second call with same input (should be cached)
        const result2 = expensiveFunction(5);
        (0, unit_test_framework_1.expect)(result2).toBe(10);
        (0, unit_test_framework_1.expect)(callCount).toBe(1); // Should not increment
        // Different input
        const result3 = expensiveFunction(10);
        (0, unit_test_framework_1.expect)(result3).toBe(20);
        (0, unit_test_framework_1.expect)(callCount).toBe(2);
    });
    (0, unit_test_framework_1.it)('should process batches efficiently', async () => {
        const items = Array.from({ length: 25 }, (_, i) => i);
        let processedCount = 0;
        const results = await optimizer.batchProcess(items, async (item) => {
            processedCount++;
            return item * 2;
        }, 5, // batch size
        2 // concurrency
        );
        (0, unit_test_framework_1.expect)(results.length).toBe(25);
        (0, unit_test_framework_1.expect)(processedCount).toBe(25);
        (0, unit_test_framework_1.expect)(results[0]).toBe(0);
        (0, unit_test_framework_1.expect)(results[24]).toBe(48);
    });
    (0, unit_test_framework_1.it)('should implement debounce correctly', async () => {
        let callCount = 0;
        const debouncedFn = optimizer.debounce(() => {
            callCount++;
        }, 100);
        // Rapid calls
        debouncedFn();
        debouncedFn();
        debouncedFn();
        // Should only be called once after delay
        await new Promise(resolve => {
            setTimeout(() => {
                (0, unit_test_framework_1.expect)(callCount).toBe(1);
                resolve(undefined);
            }, 150);
        });
    });
    (0, unit_test_framework_1.it)('should implement throttle correctly', async () => {
        let callCount = 0;
        const throttledFn = optimizer.throttle(() => {
            callCount++;
        }, 100);
        // Rapid calls
        throttledFn();
        throttledFn();
        throttledFn();
        // Should only be called once immediately
        (0, unit_test_framework_1.expect)(callCount).toBe(1);
        await new Promise(resolve => {
            setTimeout(() => {
                throttledFn();
                (0, unit_test_framework_1.expect)(callCount).toBe(2);
                resolve(undefined);
            }, 150);
        });
    });
    (0, unit_test_framework_1.it)('should generate performance analysis', () => {
        const report = optimizer.analyzePerformance();
        (0, unit_test_framework_1.expect)(typeof report.totalOperations).toBe('number');
        (0, unit_test_framework_1.expect)(typeof report.averageResponseTime).toBe('number');
        (0, unit_test_framework_1.expect)(typeof report.cacheHitRate).toBe('number');
        (0, unit_test_framework_1.expect)(Array.isArray(report.recommendations)).toBe(true);
        (0, unit_test_framework_1.expect)(Array.isArray(report.memoryTrends)).toBe(true);
    });
});
/**
 * 🧮 Utility Functions Tests
 */
(0, unit_test_framework_1.describe)('Utility Functions', () => {
    (0, unit_test_framework_1.it)('should handle async error scenarios', async () => {
        const optimizer = new performance_optimizer_1.PerformanceOptimizer();
        try {
            await optimizer.measureOperation('failing-operation', async () => {
                throw new Error('Test error');
            });
            // Should not reach here
            (0, unit_test_framework_1.expect)(true).toBe(false);
        }
        catch (error) {
            (0, unit_test_framework_1.expect)(error.message).toBe('Test error');
        }
        // Check that error was recorded
        const stats = optimizer.getOperationStats('failing-operation_ERROR');
        (0, unit_test_framework_1.expect)(stats.count).toBe(1);
    });
    (0, unit_test_framework_1.it)('should handle edge cases in validation', () => {
        const securityManager = new security_manager_1.SecurityManager();
        // Null input
        const nullResult = securityManager.validateInput(null, { type: 'string' });
        (0, unit_test_framework_1.expect)(nullResult.isValid).toBe(false);
        // Undefined input
        const undefinedResult = securityManager.validateInput(undefined, { type: 'string' });
        (0, unit_test_framework_1.expect)(undefinedResult.isValid).toBe(false);
        // Empty string with min length
        const emptyResult = securityManager.validateInput('', {
            type: 'string',
            minLength: 1
        });
        (0, unit_test_framework_1.expect)(emptyResult.isValid).toBe(false);
    });
    (0, unit_test_framework_1.it)('should handle concurrent operations', async () => {
        const optimizer = new performance_optimizer_1.PerformanceOptimizer();
        const promises = Array.from({ length: 10 }, (_, i) => optimizer.measureOperation(`concurrent-op-${i}`, async () => {
            await new Promise(resolve => setTimeout(resolve, Math.random() * 50));
            return i;
        }));
        const results = await Promise.all(promises);
        (0, unit_test_framework_1.expect)(results.length).toBe(10);
        (0, unit_test_framework_1.expect)(results).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    });
});
// Run all tests
console.log = originalConsole; // Restore console
async function runEnhancedUnitTests() {
    console.log('🧪 Starting Enhanced Unit Tests...\n');
    try {
        await unit_test_framework_1.testFramework.runAll();
        const stats = unit_test_framework_1.testFramework.getStats();
        const successRate = (stats.totalPassed / stats.totalTests) * 100;
        console.log('\n📊 Enhanced Unit Test Summary:');
        console.log(`✅ Success Rate: ${successRate.toFixed(1)}%`);
        console.log(`🧪 Test Suites: ${stats.suites}`);
        console.log(`📝 Total Tests: ${stats.totalTests}`);
        console.log(`⏱️ Total Duration: ${stats.totalDuration}ms`);
        if (successRate === 100) {
            console.log('🎉 All enhanced unit tests passed!');
        }
        else {
            console.log(`⚠️ ${stats.totalFailed} tests failed - check output above`);
        }
    }
    catch (error) {
        console.error('❌ Unit test execution failed:', error);
        throw error;
    }
}
// Export for external use
exports.default = runEnhancedUnitTests;
//# sourceMappingURL=enhanced-unit-tests.js.map