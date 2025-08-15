import { Connection } from '@solana/web3.js';
import { EventEmitter } from 'events';
/**
 * سیستم مدیریت اتصال RPC و تلاش مجدد
 * RPC Connection Management & Failover System
 */
export interface RPCEndpoint {
    name: string;
    url: string;
    priority: number;
    isActive: boolean;
    lastChecked?: Date;
    responseTime?: number;
    errorCount: number;
}
export interface ConnectionStatus {
    isConnected: boolean;
    currentEndpoint?: RPCEndpoint;
    totalRetries: number;
    lastError?: string;
    uptime: number;
    startTime: Date;
}
export interface RPCManagerConfig {
    maxRetries: number;
    retryDelayMs: number;
    healthCheckIntervalMs: number;
    connectionTimeoutMs: number;
    enableAutoFailover: boolean;
    notifyOnFailure: boolean;
}
export declare class RPCConnectionManager extends EventEmitter {
    private config;
    private logger;
    private endpoints;
    private currentConnection;
    private currentEndpoint;
    private retryCount;
    private isRetrying;
    private healthCheckInterval;
    private startTime;
    private isManuallyDisabled;
    constructor(config: RPCManagerConfig);
    /**
     * تنظیم endpoint های پیش‌فرض
     */
    private initializeDefaultEndpoints;
    /**
     * اضافه کردن endpoint جدید
     */
    addEndpoint(endpoint: Omit<RPCEndpoint, 'errorCount' | 'isActive'>): void;
    /**
     * حذف endpoint
     */
    removeEndpoint(name: string): boolean;
    /**
     * اتصال به بهترین endpoint موجود
     */
    connect(): Promise<boolean>;
    /**
     * تست اتصال
     */
    private testConnection;
    /**
     * تلاش مجدد برای اتصال
     */
    retry(): Promise<boolean>;
    /**
     * تلاش دستی برای اتصال مجدد
     */
    manualReconnect(): Promise<boolean>;
    /**
     * شروع بررسی سلامت خودکار
     */
    private startHealthCheck;
    /**
     * دریافت اتصال فعلی
     */
    getConnection(): Connection | null;
    /**
     * دریافت وضعیت اتصال
     */
    getStatus(): ConnectionStatus;
    /**
     * دریافت لیست endpoint ها
     */
    getEndpoints(): RPCEndpoint[];
    /**
     * فعال/غیرفعال کردن endpoint
     */
    toggleEndpoint(name: string, isActive: boolean): boolean;
    /**
     * غیرفعال کردن دستی سیستم
     */
    disableManually(): void;
    /**
     * توقف سیستم
     */
    shutdown(): void;
}
