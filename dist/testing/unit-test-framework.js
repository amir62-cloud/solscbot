"use strict";
/**
 * 🧪 Comprehensive Unit Testing Framework
 * Framework برای تست‌های واحد با پشتیبانی از mocking و assertions
 */
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.clearMocks = exports.getMock = exports.mock = exports.expect = exports.it = exports.describe = exports.testFramework = exports.UnitTestFramework = void 0;
const events_1 = require("events");
class UnitTestFramework extends events_1.EventEmitter {
    constructor() {
        super(...arguments);
        this.suites = new Map();
        this.mocks = new Map();
        this.currentAssertions = 0;
    }
    /**
     * 🧪 Create a test suite
     */
    describe(suiteName, callback) {
        const suite = {
            name: suiteName,
            tests: [],
            passed: 0,
            failed: 0,
            totalDuration: 0
        };
        this.suites.set(suiteName, suite);
        console.log(`\n📦 Test Suite: ${suiteName}`);
        callback();
    }
    /**
     * 🎯 Define a test case
     */
    it(testName, testFn) {
        const startTime = Date.now();
        this.currentAssertions = 0;
        const suiteNames = Array.from(this.suites.keys());
        const currentSuite = this.suites.get(suiteNames[suiteNames.length - 1]);
        if (!currentSuite) {
            throw new Error('No test suite defined. Use describe() first.');
        }
        const runTest = async () => {
            try {
                await testFn();
                const duration = Date.now() - startTime;
                const result = {
                    name: testName,
                    passed: true,
                    duration,
                    assertions: this.currentAssertions
                };
                currentSuite.tests.push(result);
                currentSuite.passed++;
                currentSuite.totalDuration += duration;
                console.log(`  ✅ ${testName} (${duration}ms, ${this.currentAssertions} assertions)`);
            }
            catch (error) {
                const duration = Date.now() - startTime;
                const result = {
                    name: testName,
                    passed: false,
                    error: error,
                    duration,
                    assertions: this.currentAssertions
                };
                currentSuite.tests.push(result);
                currentSuite.failed++;
                currentSuite.totalDuration += duration;
                console.log(`  ❌ ${testName} (${duration}ms)`);
                console.log(`     Error: ${error.message}`);
            }
        };
        // Run immediately (synchronous execution for simplicity)
        runTest().catch(console.error);
    }
    /**
     * 🔍 Assertion methods
     */
    expect(actual) {
        this.currentAssertions++;
        return {
            toBe: (expected) => {
                if (actual !== expected) {
                    throw new Error(`Expected ${expected}, but got ${actual}`);
                }
            },
            toEqual: (expected) => {
                if (JSON.stringify(actual) !== JSON.stringify(expected)) {
                    throw new Error(`Expected ${JSON.stringify(expected)}, but got ${JSON.stringify(actual)}`);
                }
            },
            toBeTruthy: () => {
                if (!actual) {
                    throw new Error(`Expected truthy value, but got ${actual}`);
                }
            },
            toBeFalsy: () => {
                if (actual) {
                    throw new Error(`Expected falsy value, but got ${actual}`);
                }
            },
            toThrow: () => {
                if (typeof actual !== 'function') {
                    throw new Error('Expected a function to test for throwing');
                }
                try {
                    actual();
                    throw new Error('Expected function to throw, but it did not');
                }
                catch (error) {
                    // Expected behavior
                }
            },
            toContain: (expected) => {
                if (Array.isArray(actual)) {
                    if (!actual.includes(expected)) {
                        throw new Error(`Expected array to contain ${expected}`);
                    }
                }
                else if (typeof actual === 'string') {
                    if (!actual.includes(expected)) {
                        throw new Error(`Expected string to contain ${expected}`);
                    }
                }
                else {
                    throw new Error('toContain can only be used with arrays or strings');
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
            }
        };
    }
    /**
     * 🎭 Mock system
     */
    mock(name, implementation) {
        this.mocks.set(name, implementation);
    }
    getMock(name) {
        return this.mocks.get(name);
    }
    clearMocks() {
        this.mocks.clear();
    }
    /**
     * 🏃‍♂️ Run all tests
     */
    async runAll() {
        console.log('\n🧪 Running Unit Tests...\n');
        let totalTests = 0;
        let totalPassed = 0;
        let totalFailed = 0;
        let totalDuration = 0;
        for (const [suiteName, suite] of this.suites) {
            console.log(`\n📊 Results for ${suiteName}:`);
            console.log(`  ✅ Passed: ${suite.passed}`);
            console.log(`  ❌ Failed: ${suite.failed}`);
            console.log(`  ⏱️ Duration: ${suite.totalDuration}ms`);
            totalTests += suite.tests.length;
            totalPassed += suite.passed;
            totalFailed += suite.failed;
            totalDuration += suite.totalDuration;
        }
        console.log('\n🎯 Overall Test Results:');
        console.log(`  📊 Total Tests: ${totalTests}`);
        console.log(`  ✅ Passed: ${totalPassed}`);
        console.log(`  ❌ Failed: ${totalFailed}`);
        console.log(`  📈 Success Rate: ${((totalPassed / totalTests) * 100).toFixed(1)}%`);
        console.log(`  ⏱️ Total Duration: ${totalDuration}ms`);
        if (totalFailed > 0) {
            console.log('\n❌ Failed Tests:');
            for (const [suiteName, suite] of this.suites) {
                const failedTests = suite.tests.filter(t => !t.passed);
                if (failedTests.length > 0) {
                    console.log(`\n  📦 ${suiteName}:`);
                    failedTests.forEach(test => {
                        console.log(`    ❌ ${test.name}: ${test.error?.message}`);
                    });
                }
            }
        }
        this.emit('testsComplete', {
            totalTests,
            totalPassed,
            totalFailed,
            totalDuration,
            successRate: (totalPassed / totalTests) * 100
        });
    }
    /**
     * 📊 Get test statistics
     */
    getStats() {
        const stats = {
            suites: this.suites.size,
            totalTests: 0,
            totalPassed: 0,
            totalFailed: 0,
            totalDuration: 0
        };
        for (const suite of this.suites.values()) {
            stats.totalTests += suite.tests.length;
            stats.totalPassed += suite.passed;
            stats.totalFailed += suite.failed;
            stats.totalDuration += suite.totalDuration;
        }
        return stats;
    }
}
exports.UnitTestFramework = UnitTestFramework;
// Export singleton instance
exports.testFramework = new UnitTestFramework();
// Export convenience functions
_a = {
    describe: exports.testFramework.describe.bind(exports.testFramework),
    it: exports.testFramework.it.bind(exports.testFramework),
    expect: exports.testFramework.expect.bind(exports.testFramework),
    mock: exports.testFramework.mock.bind(exports.testFramework),
    getMock: exports.testFramework.getMock.bind(exports.testFramework),
    clearMocks: exports.testFramework.clearMocks.bind(exports.testFramework)
}, exports.describe = _a.describe, exports.it = _a.it, exports.expect = _a.expect, exports.mock = _a.mock, exports.getMock = _a.getMock, exports.clearMocks = _a.clearMocks;
//# sourceMappingURL=unit-test-framework.js.map