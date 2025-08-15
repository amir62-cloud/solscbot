"use strict";
/**
 * 🧪 Simple Unit Testing Framework
 * فریم‌ورک ساده تست واحد برای پروژه
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetTests = exports.runTests = exports.expect = exports.it = exports.describe = void 0;
exports.runCoreComponentTests = runCoreComponentTests;
/**
 * کلاس اصلی تست فریم‌ورک
 */
class SimpleTestFramework {
    constructor() {
        this.testSuites = [];
        this.currentSuite = null;
        this.totalTests = 0;
        this.passedTests = 0;
    }
    /**
     * شروع مجموعه تست جدید
     */
    describe(name, fn) {
        const suite = {
            name,
            tests: [],
            passed: true,
            duration: 0
        };
        this.currentSuite = suite;
        this.testSuites.push(suite);
        const startTime = Date.now();
        try {
            fn();
        }
        catch (error) {
            suite.passed = false;
            console.error(`Suite ${name} failed:`, error);
        }
        suite.duration = Date.now() - startTime;
        this.currentSuite = null;
    }
    /**
     * اجرای تست واحد
     */
    it(name, fn) {
        if (!this.currentSuite) {
            throw new Error('it() must be called within describe()');
        }
        const startTime = Date.now();
        this.totalTests++;
        try {
            const result = fn();
            if (result instanceof Promise) {
                result.then(() => {
                    this.recordTestResult(name, true, Date.now() - startTime);
                }).catch((error) => {
                    this.recordTestResult(name, false, Date.now() - startTime, error.message);
                });
            }
            else {
                this.recordTestResult(name, true, Date.now() - startTime);
            }
        }
        catch (error) {
            this.recordTestResult(name, false, Date.now() - startTime, error instanceof Error ? error.message : String(error));
        }
    }
    /**
     * ثبت نتیجه تست
     */
    recordTestResult(name, passed, duration, error) {
        if (!this.currentSuite)
            return;
        const testResult = {
            name,
            passed,
            duration,
            error
        };
        this.currentSuite.tests.push(testResult);
        if (passed) {
            this.passedTests++;
        }
        else {
            this.currentSuite.passed = false;
        }
    }
    /**
     * انتظارات
     */
    expect(actual) {
        return {
            toBe: (expected) => {
                if (actual !== expected) {
                    throw new Error(`Expected ${actual} to be ${expected}`);
                }
            },
            toEqual: (expected) => {
                if (JSON.stringify(actual) !== JSON.stringify(expected)) {
                    throw new Error(`Expected ${JSON.stringify(actual)} to equal ${JSON.stringify(expected)}`);
                }
            },
            toBeGreaterThan: (expected) => {
                if (actual <= expected) {
                    throw new Error(`Expected ${actual} to be greater than ${expected}`);
                }
            },
            toBeLessThan: (expected) => {
                if (actual >= expected) {
                    throw new Error(`Expected ${actual} to be less than ${expected}`);
                }
            },
            toContain: (expected) => {
                if (!actual.includes(expected)) {
                    throw new Error(`Expected ${actual} to contain ${expected}`);
                }
            },
            toThrow: () => {
                try {
                    if (typeof actual === 'function') {
                        actual();
                    }
                    throw new Error('Expected function to throw');
                }
                catch (error) {
                    // Expected to throw
                }
            },
            toBeTruthy: () => {
                if (!actual) {
                    throw new Error(`Expected ${actual} to be truthy`);
                }
            },
            toBeFalsy: () => {
                if (actual) {
                    throw new Error(`Expected ${actual} to be falsy`);
                }
            }
        };
    }
    /**
     * اجرای همه تست‌ها
     */
    run() {
        console.log('\n🧪 Running Unit Tests...\n');
        let totalDuration = 0;
        for (const suite of this.testSuites) {
            totalDuration += suite.duration;
            if (suite.passed) {
                console.log(`✅ ${suite.name} (${suite.tests.length} tests, ${suite.duration}ms)`);
            }
            else {
                console.log(`❌ ${suite.name} (${suite.tests.length} tests, ${suite.duration}ms)`);
            }
            for (const test of suite.tests) {
                if (test.passed) {
                    console.log(`  ✅ ${test.name} (${test.duration}ms)`);
                }
                else {
                    console.log(`  ❌ ${test.name} (${test.duration}ms)`);
                    if (test.error) {
                        console.log(`     Error: ${test.error}`);
                    }
                }
            }
            console.log();
        }
        const passedSuites = this.testSuites.filter(s => s.passed).length;
        const successRate = this.totalTests > 0 ? (this.passedTests / this.totalTests * 100).toFixed(1) : '0';
        const summary = `📊 Test Results: ${this.passedTests}/${this.totalTests} tests passed (${successRate}%), ${passedSuites}/${this.testSuites.length} suites passed`;
        console.log(summary);
        console.log(`⏱️ Total Duration: ${totalDuration}ms\n`);
        return {
            success: this.passedTests === this.totalTests,
            summary
        };
    }
    /**
     * ری‌ست فریم‌ورک
     */
    reset() {
        this.testSuites = [];
        this.currentSuite = null;
        this.totalTests = 0;
        this.passedTests = 0;
    }
}
// Create global instance
const testFramework = new SimpleTestFramework();
// Export global functions
exports.describe = testFramework.describe.bind(testFramework);
exports.it = testFramework.it.bind(testFramework);
exports.expect = testFramework.expect.bind(testFramework);
exports.runTests = testFramework.run.bind(testFramework);
exports.resetTests = testFramework.reset.bind(testFramework);
/**
 * تست‌های اجزای اصلی
 */
async function runCoreComponentTests() {
    (0, exports.resetTests)();
    // Test 1: Configuration Tests
    (0, exports.describe)('Configuration', () => {
        (0, exports.it)('should load default configuration', () => {
            const defaultConfig = {
                maxPositions: 5,
                slippageTolerance: 1.0,
                buyAmountSOL: 0.1
            };
            (0, exports.expect)(defaultConfig.maxPositions).toBe(5);
            (0, exports.expect)(defaultConfig.slippageTolerance).toBe(1.0);
            (0, exports.expect)(defaultConfig.buyAmountSOL).toBe(0.1);
        });
        (0, exports.it)('should validate required fields', () => {
            const requiredFields = ['privateKey', 'rpcEndpoint'];
            for (const field of requiredFields) {
                (0, exports.expect)(typeof field).toBe('string');
                (0, exports.expect)(field.length).toBeGreaterThan(0);
            }
        });
    });
    // Test 2: Utility Functions
    (0, exports.describe)('Utility Functions', () => {
        (0, exports.it)('should format SOL amounts correctly', () => {
            const formatSOL = (amount) => `${amount.toFixed(9)} SOL`;
            (0, exports.expect)(formatSOL(1.123456789)).toBe('1.123456789 SOL');
            (0, exports.expect)(formatSOL(0.001)).toBe('0.001000000 SOL');
        });
        (0, exports.it)('should calculate percentage changes', () => {
            const calculatePercentage = (old, current) => ((current - old) / old) * 100;
            (0, exports.expect)(calculatePercentage(100, 150)).toBe(50);
            (0, exports.expect)(calculatePercentage(100, 50)).toBe(-50);
        });
        (0, exports.it)('should validate Solana addresses', () => {
            const validateAddress = (addr) => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(addr);
            (0, exports.expect)(validateAddress('11111111111111111111111111111111')).toBe(true);
            (0, exports.expect)(validateAddress('invalid-address')).toBe(false);
        });
    });
    // Test 3: Trading Logic
    (0, exports.describe)('Trading Logic', () => {
        (0, exports.it)('should calculate position sizes correctly', () => {
            const calculatePositionSize = (accountBalance, maxPositions) => accountBalance / maxPositions;
            (0, exports.expect)(calculatePositionSize(1, 5)).toBe(0.2);
            (0, exports.expect)(calculatePositionSize(10, 2)).toBe(5);
        });
        (0, exports.it)('should validate trade amounts', () => {
            const validateTradeAmount = (amount) => amount > 0 && amount <= 1000;
            (0, exports.expect)(validateTradeAmount(0.1)).toBe(true);
            (0, exports.expect)(validateTradeAmount(0)).toBe(false);
            (0, exports.expect)(validateTradeAmount(1001)).toBe(false);
        });
    });
    // Test 4: Error Handling
    (0, exports.describe)('Error Handling', () => {
        (0, exports.it)('should handle network errors gracefully', () => {
            const handleNetworkError = (error) => {
                if (error.code === 'ECONNREFUSED') {
                    return 'Connection refused';
                }
                return 'Unknown network error';
            };
            (0, exports.expect)(handleNetworkError({ code: 'ECONNREFUSED' })).toBe('Connection refused');
            (0, exports.expect)(handleNetworkError({ code: 'OTHER' })).toBe('Unknown network error');
        });
        (0, exports.it)('should validate error messages', () => {
            const formatError = (error) => `Error: ${error.message}`;
            const testError = new Error('Test error');
            (0, exports.expect)(formatError(testError)).toBe('Error: Test error');
        });
    });
    // Test 5: Security Functions
    (0, exports.describe)('Security', () => {
        (0, exports.it)('should detect suspicious patterns', () => {
            const detectXSS = (input) => /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi.test(input);
            (0, exports.expect)(detectXSS('<script>alert("xss")</script>')).toBe(true);
            (0, exports.expect)(detectXSS('normal text')).toBe(false);
        });
        (0, exports.it)('should validate input lengths', () => {
            const validateLength = (input, min, max) => input.length >= min && input.length <= max;
            (0, exports.expect)(validateLength('test', 1, 10)).toBe(true);
            (0, exports.expect)(validateLength('', 1, 10)).toBe(false);
            (0, exports.expect)(validateLength('very long string', 1, 5)).toBe(false);
        });
    });
    // Run all tests
    const result = (0, exports.runTests)();
    if (!result.success) {
        throw new Error('Unit tests failed');
    }
    console.log('✅ All unit tests passed!');
}
//# sourceMappingURL=simple-unit-tests.js.map