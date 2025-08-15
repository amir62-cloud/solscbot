/**
 * 🧪 Comprehensive Unit Testing Framework
 * Framework برای تست‌های واحد با پشتیبانی از mocking و assertions
 */
import { EventEmitter } from 'events';
export interface TestResult {
    name: string;
    passed: boolean;
    error?: Error;
    duration: number;
    assertions: number;
}
export interface TestSuite {
    name: string;
    tests: TestResult[];
    passed: number;
    failed: number;
    totalDuration: number;
}
export declare class UnitTestFramework extends EventEmitter {
    private suites;
    private mocks;
    private currentAssertions;
    /**
     * 🧪 Create a test suite
     */
    describe(suiteName: string, callback: () => void): void;
    /**
     * 🎯 Define a test case
     */
    it(testName: string, testFn: () => Promise<void> | void): void;
    /**
     * 🔍 Assertion methods
     */
    expect(actual: any): {
        toBe: (expected: any) => void;
        toEqual: (expected: any) => void;
        toBeTruthy: () => void;
        toBeFalsy: () => void;
        toThrow: () => void;
        toContain: (expected: any) => void;
        toBeGreaterThan: (expected: number) => void;
        toBeLessThan: (expected: number) => void;
    };
    /**
     * 🎭 Mock system
     */
    mock(name: string, implementation: any): void;
    getMock(name: string): any;
    clearMocks(): void;
    /**
     * 🏃‍♂️ Run all tests
     */
    runAll(): Promise<void>;
    /**
     * 📊 Get test statistics
     */
    getStats(): {
        suites: number;
        totalTests: number;
        totalPassed: number;
        totalFailed: number;
        totalDuration: number;
    };
}
export declare const testFramework: UnitTestFramework;
export declare const describe: any, it: any, expect: any, mock: any, getMock: any, clearMocks: any;
