/**
 * 📊 System Health Monitor
 * سیستم نظارت جامع بر سلامت و عملکرد ربات
 */

import { EventEmitter } from 'events';
import * as os from 'os';
import * as fs from 'fs';
import * as path from 'path';

/**
 * معیارهای سلامت سیستم
 */
export interface HealthMetrics {
    status: 'healthy' | 'warning' | 'critical';
    uptime: number;
    version: string;
    timestamp: Date;
    
    // System metrics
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
    
    // Trading metrics
    trading: {
        isActive: boolean;
        activePositions: number;
        totalTrades: number;
        successRate: number;
        totalProfit: number;
        lastTradeTime?: Date;
    };
    
    // Network metrics
    network: {
        rpcStatus: 'connected' | 'disconnected' | 'error';
        latency: number;
        lastUpdate: Date;
        failedRequests: number;
    };
    
    // Error metrics
    errors: {
        total: number;
        recent: number; // Last hour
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
    checkInterval: number; // milliseconds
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
export class SystemHealthMonitor extends EventEmitter {
    private static instance: SystemHealthMonitor;
    private isRunning = false;
    private startTime = Date.now();
    private intervalId?: NodeJS.Timeout;
    private config: MonitoringConfig;
    
    // Metrics storage
    private metrics: HealthMetrics;
    private metricsHistory: HealthMetrics[] = [];
    private errorCount = 0;
    private recentErrors = 0;
    private criticalErrors = 0;
    private lastError?: { message: string; timestamp: Date; component: string };
    
    // Trading stats
    private tradingStats = {
        isActive: false,
        activePositions: 0,
        totalTrades: 0,
        successfulTrades: 0,
        totalProfit: 0,
        lastTradeTime: undefined as Date | undefined
    };
    
    // Network stats
    private networkStats = {
        status: 'disconnected' as 'connected' | 'disconnected' | 'error',
        latency: 0,
        lastUpdate: new Date(),
        failedRequests: 0
    };
    
    private constructor(config?: Partial<MonitoringConfig>) {
        super();
        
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
    
    public static getInstance(config?: Partial<MonitoringConfig>): SystemHealthMonitor {
        if (!SystemHealthMonitor.instance) {
            SystemHealthMonitor.instance = new SystemHealthMonitor(config);
        }
        return SystemHealthMonitor.instance;
    }
    
    /**
     * شروع نظارت
     */
    public startMonitoring(): void {
        if (this.isRunning) return;
        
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
    public stopMonitoring(): void {
        if (!this.isRunning) return;
        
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
    private performHealthCheck(): void {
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
            
        } catch (error) {
            this.recordError('health-monitor', error instanceof Error ? error.message : 'Unknown error');
        }
    }
    
    /**
     * به‌روزرسانی معیارهای سیستم
     */
    private updateSystemMetrics(): void {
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
    private updateTradingMetrics(): void {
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
    private updateNetworkMetrics(): void {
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
    private updateErrorMetrics(): void {
        // Count recent errors (last hour)
        const oneHourAgo = Date.now() - (60 * 60 * 1000);
        this.recentErrors = this.metricsHistory.filter(
            m => m.timestamp.getTime() > oneHourAgo
        ).reduce((sum, m) => sum + m.errors.recent, 0);
        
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
    private determineOverallStatus(): void {
        let status: 'healthy' | 'warning' | 'critical' = 'healthy';
        
        // Critical conditions
        if (
            this.metrics.memory.percentage > 95 ||
            this.metrics.cpu.usage > 95 ||
            this.criticalErrors > 0 ||
            this.networkStats.status === 'error'
        ) {
            status = 'critical';
        }
        // Warning conditions
        else if (
            this.metrics.memory.percentage > this.config.alertThresholds.memoryUsage ||
            this.metrics.cpu.usage > this.config.alertThresholds.cpuUsage ||
            this.networkStats.latency > this.config.alertThresholds.rpcLatency ||
            this.recentErrors > this.config.alertThresholds.errorRate
        ) {
            status = 'warning';
        }
        
        this.metrics.status = status;
    }
    
    /**
     * بررسی هشدارها
     */
    private checkAlerts(): void {
        if (!this.config.enableAlerts) return;
        
        const { status } = this.metrics;
        
        if (status === 'critical') {
            this.emit('criticalAlert', this.metrics);
        } else if (status === 'warning') {
            this.emit('warningAlert', this.metrics);
        }
    }
    
    /**
     * ثبت معیارها در فایل
     */
    private logMetrics(): void {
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
        } catch (error) {
            console.error('Failed to log metrics:', error);
        }
    }
    
    /**
     * راه‌اندازی کنترل خطاها
     */
    private setupErrorHandling(): void {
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
    private initializeMetrics(): HealthMetrics {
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
    public recordError(component: string, message: string, isCritical = false): void {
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
    public updateTradingStatus(isActive: boolean): void {
        this.tradingStats.isActive = isActive;
    }
    
    /**
     * اضافه کردن موقعیت جدید
     */
    public addPosition(): void {
        this.tradingStats.activePositions++;
    }
    
    /**
     * حذف موقعیت
     */
    public removePosition(wasSuccessful: boolean, profit: number): void {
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
    public updateNetworkStatus(status: 'connected' | 'disconnected' | 'error', latency: number): void {
        this.networkStats.status = status;
        this.networkStats.latency = latency;
        this.networkStats.lastUpdate = new Date();
    }
    
    /**
     * ثبت درخواست ناموفق
     */
    public recordFailedRequest(): void {
        this.networkStats.failedRequests++;
    }
    
    /**
     * دریافت معیارهای فعلی
     */
    public getCurrentMetrics(): HealthMetrics {
        return { ...this.metrics };
    }
    
    /**
     * دریافت تاریخچه معیارها
     */
    public getMetricsHistory(): HealthMetrics[] {
        return [...this.metricsHistory];
    }
    
    /**
     * بررسی سلامت ساده
     */
    public getHealthStatus(): { status: string; uptime: number; errors: number } {
        return {
            status: this.metrics.status,
            uptime: this.metrics.uptime,
            errors: this.metrics.errors.total
        };
    }
    
    /**
     * تنظیم کانفیگ جدید
     */
    public updateConfig(config: Partial<MonitoringConfig>): void {
        this.config = { ...this.config, ...config };
    }
}
