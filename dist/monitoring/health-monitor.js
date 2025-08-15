"use strict";
/**
 * 📊 System Health Monitor
 * سیستم نظارت جامع بر سلامت و عملکرد ربات
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.SystemHealthMonitor = void 0;
const events_1 = require("events");
const os = __importStar(require("os"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
/**
 * کلاس اصلی نظارت بر سلامت
 */
class SystemHealthMonitor extends events_1.EventEmitter {
    constructor(config) {
        super();
        this.isRunning = false;
        this.startTime = Date.now();
        this.metricsHistory = [];
        this.errorCount = 0;
        this.recentErrors = 0;
        this.criticalErrors = 0;
        // Trading stats
        this.tradingStats = {
            isActive: false,
            activePositions: 0,
            totalTrades: 0,
            successfulTrades: 0,
            totalProfit: 0,
            lastTradeTime: undefined
        };
        // Network stats
        this.networkStats = {
            status: 'disconnected',
            latency: 0,
            lastUpdate: new Date(),
            failedRequests: 0
        };
        this.config = {
            checkInterval: 30000, // 30 seconds
            alertThresholds: {
                cpuUsage: 80,
                memoryUsage: 85,
                errorRate: 10,
                rpcLatency: 2000
            },
            enableAlerts: true,
            logToFile: true,
            logDirectory: './logs',
            ...config
        };
        this.metrics = this.initializeMetrics();
        this.setupErrorHandling();
    }
    static getInstance(config) {
        if (!SystemHealthMonitor.instance) {
            SystemHealthMonitor.instance = new SystemHealthMonitor(config);
        }
        return SystemHealthMonitor.instance;
    }
    /**
     * شروع نظارت
     */
    startMonitoring() {
        if (this.isRunning)
            return;
        this.isRunning = true;
        this.startTime = Date.now();
        // Create logs directory
        if (this.config.logToFile && !fs.existsSync(this.config.logDirectory)) {
            fs.mkdirSync(this.config.logDirectory, { recursive: true });
        }
        // Start periodic health checks
        this.intervalId = setInterval(() => {
            this.performHealthCheck();
        }, this.config.checkInterval);
        // Perform initial check
        this.performHealthCheck();
        console.log('📊 System Health Monitor started');
        this.emit('monitoringStarted');
    }
    /**
     * توقف نظارت
     */
    stopMonitoring() {
        if (!this.isRunning)
            return;
        this.isRunning = false;
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = undefined;
        }
        console.log('📊 System Health Monitor stopped');
        this.emit('monitoringStopped');
    }
    /**
     * بررسی سلامت سیستم
     */
    performHealthCheck() {
        try {
            // Update system metrics
            this.updateSystemMetrics();
            // Update trading metrics
            this.updateTradingMetrics();
            // Update network metrics
            this.updateNetworkMetrics();
            // Update error metrics
            this.updateErrorMetrics();
            // Determine overall status
            this.determineOverallStatus();
            // Store in history
            this.metricsHistory.push({ ...this.metrics });
            // Keep only last 100 entries
            if (this.metricsHistory.length > 100) {
                this.metricsHistory.shift();
            }
            // Check for alerts
            this.checkAlerts();
            // Log to file
            if (this.config.logToFile) {
                this.logMetrics();
            }
            // Emit health update
            this.emit('healthUpdate', this.metrics);
        }
        catch (error) {
            this.recordError('health-monitor', error instanceof Error ? error.message : 'Unknown error');
        }
    }
    /**
     * به‌روزرسانی معیارهای سیستم
     */
    updateSystemMetrics() {
        const cpuUsage = process.cpuUsage();
        const memUsage = process.memoryUsage();
        const totalMem = os.totalmem();
        const freeMem = os.freemem();
        const usedMem = totalMem - freeMem;
        this.metrics.cpu = {
            usage: Math.min(100, (cpuUsage.user + cpuUsage.system) / 1000000 * 100),
            load: os.loadavg(),
            cores: os.cpus().length
        };
        this.metrics.memory = {
            total: totalMem,
            used: usedMem,
            free: freeMem,
            percentage: (usedMem / totalMem) * 100
        };
        this.metrics.uptime = Date.now() - this.startTime;
        this.metrics.timestamp = new Date();
    }
    /**
     * به‌روزرسانی معیارهای تریدینگ
     */
    updateTradingMetrics() {
        this.metrics.trading = {
            isActive: this.tradingStats.isActive,
            activePositions: this.tradingStats.activePositions,
            totalTrades: this.tradingStats.totalTrades,
            successRate: this.tradingStats.totalTrades > 0
                ? (this.tradingStats.successfulTrades / this.tradingStats.totalTrades) * 100
                : 0,
            totalProfit: this.tradingStats.totalProfit,
            lastTradeTime: this.tradingStats.lastTradeTime
        };
    }
    /**
     * به‌روزرسانی معیارهای شبکه
     */
    updateNetworkMetrics() {
        this.metrics.network = {
            rpcStatus: this.networkStats.status,
            latency: this.networkStats.latency,
            lastUpdate: this.networkStats.lastUpdate,
            failedRequests: this.networkStats.failedRequests
        };
    }
    /**
     * به‌روزرسانی معیارهای خطا
     */
    updateErrorMetrics() {
        // Count recent errors (last hour)
        const oneHourAgo = Date.now() - (60 * 60 * 1000);
        this.recentErrors = this.metricsHistory.filter(m => m.timestamp.getTime() > oneHourAgo).reduce((sum, m) => sum + m.errors.recent, 0);
        this.metrics.errors = {
            total: this.errorCount,
            recent: this.recentErrors,
            critical: this.criticalErrors,
            lastError: this.lastError
        };
    }
    /**
     * تعیین وضعیت کلی
     */
    determineOverallStatus() {
        let status = 'healthy';
        // Critical conditions
        if (this.metrics.memory.percentage > 95 ||
            this.metrics.cpu.usage > 95 ||
            this.criticalErrors > 0 ||
            this.networkStats.status === 'error') {
            status = 'critical';
        }
        // Warning conditions
        else if (this.metrics.memory.percentage > this.config.alertThresholds.memoryUsage ||
            this.metrics.cpu.usage > this.config.alertThresholds.cpuUsage ||
            this.networkStats.latency > this.config.alertThresholds.rpcLatency ||
            this.recentErrors > this.config.alertThresholds.errorRate) {
            status = 'warning';
        }
        this.metrics.status = status;
    }
    /**
     * بررسی هشدارها
     */
    checkAlerts() {
        if (!this.config.enableAlerts)
            return;
        const { status } = this.metrics;
        if (status === 'critical') {
            this.emit('criticalAlert', this.metrics);
        }
        else if (status === 'warning') {
            this.emit('warningAlert', this.metrics);
        }
    }
    /**
     * ثبت معیارها در فایل
     */
    logMetrics() {
        try {
            const logFile = path.join(this.config.logDirectory, `health-${new Date().toISOString().split('T')[0]}.log`);
            const logEntry = JSON.stringify({
                timestamp: this.metrics.timestamp,
                status: this.metrics.status,
                uptime: this.metrics.uptime,
                cpu: this.metrics.cpu.usage,
                memory: this.metrics.memory.percentage,
                trading: this.metrics.trading,
                network: this.metrics.network,
                errors: this.metrics.errors
            }) + '\n';
            fs.appendFileSync(logFile, logEntry);
        }
        catch (error) {
            console.error('Failed to log metrics:', error);
        }
    }
    /**
     * راه‌اندازی کنترل خطاها
     */
    setupErrorHandling() {
        process.on('uncaughtException', (error) => {
            this.recordError('uncaught-exception', error.message, true);
        });
        process.on('unhandledRejection', (reason) => {
            this.recordError('unhandled-rejection', String(reason), true);
        });
    }
    /**
     * مقداردهی اولیه معیارها
     */
    initializeMetrics() {
        return {
            status: 'healthy',
            uptime: 0,
            version: process.env.npm_package_version || '1.0.0',
            timestamp: new Date(),
            cpu: { usage: 0, load: [0, 0, 0], cores: os.cpus().length },
            memory: { total: 0, used: 0, free: 0, percentage: 0 },
            trading: {
                isActive: false,
                activePositions: 0,
                totalTrades: 0,
                successRate: 0,
                totalProfit: 0
            },
            network: {
                rpcStatus: 'disconnected',
                latency: 0,
                lastUpdate: new Date(),
                failedRequests: 0
            },
            errors: {
                total: 0,
                recent: 0,
                critical: 0
            }
        };
    }
    // Public methods for updating stats
    /**
     * ثبت خطا
     */
    recordError(component, message, isCritical = false) {
        this.errorCount++;
        if (isCritical) {
            this.criticalErrors++;
        }
        this.lastError = {
            message,
            timestamp: new Date(),
            component
        };
        this.emit('errorRecorded', this.lastError);
    }
    /**
     * به‌روزرسانی وضعیت تریدینگ
     */
    updateTradingStatus(isActive) {
        this.tradingStats.isActive = isActive;
    }
    /**
     * اضافه کردن موقعیت جدید
     */
    addPosition() {
        this.tradingStats.activePositions++;
    }
    /**
     * حذف موقعیت
     */
    removePosition(wasSuccessful, profit) {
        this.tradingStats.activePositions = Math.max(0, this.tradingStats.activePositions - 1);
        this.tradingStats.totalTrades++;
        if (wasSuccessful) {
            this.tradingStats.successfulTrades++;
        }
        this.tradingStats.totalProfit += profit;
        this.tradingStats.lastTradeTime = new Date();
    }
    /**
     * به‌روزرسانی وضعیت شبکه
     */
    updateNetworkStatus(status, latency) {
        this.networkStats.status = status;
        this.networkStats.latency = latency;
        this.networkStats.lastUpdate = new Date();
    }
    /**
     * ثبت درخواست ناموفق
     */
    recordFailedRequest() {
        this.networkStats.failedRequests++;
    }
    /**
     * دریافت معیارهای فعلی
     */
    getCurrentMetrics() {
        return { ...this.metrics };
    }
    /**
     * دریافت تاریخچه معیارها
     */
    getMetricsHistory() {
        return [...this.metricsHistory];
    }
    /**
     * بررسی سلامت ساده
     */
    getHealthStatus() {
        return {
            status: this.metrics.status,
            uptime: this.metrics.uptime,
            errors: this.metrics.errors.total
        };
    }
    /**
     * تنظیم کانفیگ جدید
     */
    updateConfig(config) {
        this.config = { ...this.config, ...config };
    }
}
exports.SystemHealthMonitor = SystemHealthMonitor;
//# sourceMappingURL=health-monitor.js.map