/**
 * 📊 System Health Monitor
 * سیستم نظارت جامع بر سلامت و عملکرد ربات
 */
import { EventEmitter } from 'events';
/**
 * معیارهای سلامت سیستم
 */
export interface HealthMetrics {
    status: 'healthy' | 'warning' | 'critical';
    uptime: number;
    version: string;
    timestamp: Date;
    cpu: {
        usage: number;
        load: number[];
        cores: number;
    };
    memory: {
        total: number;
        used: number;
        free: number;
        percentage: number;
    };
    trading: {
        isActive: boolean;
        activePositions: number;
        totalTrades: number;
        successRate: number;
        totalProfit: number;
        lastTradeTime?: Date;
    };
    network: {
        rpcStatus: 'connected' | 'disconnected' | 'error';
        latency: number;
        lastUpdate: Date;
        failedRequests: number;
    };
    errors: {
        total: number;
        recent: number;
        critical: number;
        lastError?: {
            message: string;
            timestamp: Date;
            component: string;
        };
    };
}
/**
 * تنظیمات نظارت
 */
export interface MonitoringConfig {
    checkInterval: number;
    alertThresholds: {
        cpuUsage: number;
        memoryUsage: number;
        errorRate: number;
        rpcLatency: number;
    };
    enableAlerts: boolean;
    logToFile: boolean;
    logDirectory: string;
}
/**
 * کلاس اصلی نظارت بر سلامت
 */
export declare class SystemHealthMonitor extends EventEmitter {
    private static instance;
    private isRunning;
    private startTime;
    private intervalId?;
    private config;
    private metrics;
    private metricsHistory;
    private errorCount;
    private recentErrors;
    private criticalErrors;
    private lastError?;
    private tradingStats;
    private networkStats;
    private constructor();
    static getInstance(config?: Partial<MonitoringConfig>): SystemHealthMonitor;
    /**
     * شروع نظارت
     */
    startMonitoring(): void;
    /**
     * توقف نظارت
     */
    stopMonitoring(): void;
    /**
     * بررسی سلامت سیستم
     */
    private performHealthCheck;
    /**
     * به‌روزرسانی معیارهای سیستم
     */
    private updateSystemMetrics;
    /**
     * به‌روزرسانی معیارهای تریدینگ
     */
    private updateTradingMetrics;
    /**
     * به‌روزرسانی معیارهای شبکه
     */
    private updateNetworkMetrics;
    /**
     * به‌روزرسانی معیارهای خطا
     */
    private updateErrorMetrics;
    /**
     * تعیین وضعیت کلی
     */
    private determineOverallStatus;
    /**
     * بررسی هشدارها
     */
    private checkAlerts;
    /**
     * ثبت معیارها در فایل
     */
    private logMetrics;
    /**
     * راه‌اندازی کنترل خطاها
     */
    private setupErrorHandling;
    /**
     * مقداردهی اولیه معیارها
     */
    private initializeMetrics;
    /**
     * ثبت خطا
     */
    recordError(component: string, message: string, isCritical?: boolean): void;
    /**
     * به‌روزرسانی وضعیت تریدینگ
     */
    updateTradingStatus(isActive: boolean): void;
    /**
     * اضافه کردن موقعیت جدید
     */
    addPosition(): void;
    /**
     * حذف موقعیت
     */
    removePosition(wasSuccessful: boolean, profit: number): void;
    /**
     * به‌روزرسانی وضعیت شبکه
     */
    updateNetworkStatus(status: 'connected' | 'disconnected' | 'error', latency: number): void;
    /**
     * ثبت درخواست ناموفق
     */
    recordFailedRequest(): void;
    /**
     * دریافت معیارهای فعلی
     */
    getCurrentMetrics(): HealthMetrics;
    /**
     * دریافت تاریخچه معیارها
     */
    getMetricsHistory(): HealthMetrics[];
    /**
     * بررسی سلامت ساده
     */
    getHealthStatus(): {
        status: string;
        uptime: number;
        errors: number;
    };
    /**
     * تنظیم کانفیگ جدید
     */
    updateConfig(config: Partial<MonitoringConfig>): void;
}
