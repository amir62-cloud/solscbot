import { Connection, ConnectionConfig } from '@solana/web3.js';
import { EventEmitter } from 'events';
import { Logger } from './logger';

/**
 * سیستم مدیریت اتصال RPC و تلاش مجدد
 * RPC Connection Management & Failover System
 */

export interface RPCEndpoint {
    name: string;
    url: string;
    priority: number; // 1 = highest priority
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
    maxRetries: number; // حداکثر تلاش: 10
    retryDelayMs: number; // تاخیر بین تلاش‌ها: 5000ms
    healthCheckIntervalMs: number; // بازه بررسی سلامت: 30000ms
    connectionTimeoutMs: number; // timeout اتصال: 10000ms
    enableAutoFailover: boolean; // فعال‌سازی failover خودکار
    notifyOnFailure: boolean; // اطلاع‌رسانی خرابی
}

export class RPCConnectionManager extends EventEmitter {
    private logger = new Logger();
    private endpoints: RPCEndpoint[] = [];
    private currentConnection: Connection | null = null;
    private currentEndpoint: RPCEndpoint | null = null;
    private retryCount = 0;
    private isRetrying = false;
    private healthCheckInterval: NodeJS.Timeout | null = null;
    private startTime = new Date();
    private isManuallyDisabled = false;

    constructor(private config: RPCManagerConfig) {
        super();
        this.initializeDefaultEndpoints();
        this.startHealthCheck();
    }

    /**
     * تنظیم endpoint های پیش‌فرض
     */
    private initializeDefaultEndpoints(): void {
        const defaultEndpoints: RPCEndpoint[] = [
            {
                name: 'اختصاصی - Primary',
                url: 'YOUR_PRIVATE_RPC_URL_HERE',
                priority: 1,
                isActive: true,
                errorCount: 0
            },
            {
                name: 'اختصاصی - Secondary',
                url: 'YOUR_SECONDARY_PRIVATE_RPC_URL_HERE',
                priority: 2,
                isActive: true,
                errorCount: 0
            },
            {
                name: 'Helius Public',
                url: 'https://rpc.helius.xyz/?api-key=YOUR_HELIUS_KEY',
                priority: 3,
                isActive: true,
                errorCount: 0
            },
            {
                name: 'QuickNode Public',
                url: 'https://api.mainnet-beta.solana.com',
                priority: 4,
                isActive: true,
                errorCount: 0
            },
            {
                name: 'Solana Labs',
                url: 'https://api.mainnet-beta.solana.com',
                priority: 5,
                isActive: true,
                errorCount: 0
            }
        ];

        this.endpoints = defaultEndpoints;
        console.log(`🔗 ${this.endpoints.length} RPC endpoint پیکربندی شد`);
    }

    /**
     * اضافه کردن endpoint جدید
     */
    addEndpoint(endpoint: Omit<RPCEndpoint, 'errorCount' | 'isActive'>): void {
        const newEndpoint: RPCEndpoint = {
            ...endpoint,
            errorCount: 0,
            isActive: true
        };

        this.endpoints.push(newEndpoint);
        this.endpoints.sort((a, b) => a.priority - b.priority);
        
        console.log(`✅ RPC endpoint اضافه شد: ${endpoint.name}`);
        this.logger.info(`Added RPC endpoint: ${endpoint.name} - ${endpoint.url}`);
        
        this.emit('endpointAdded', newEndpoint);
    }

    /**
     * حذف endpoint
     */
    removeEndpoint(name: string): boolean {
        const index = this.endpoints.findIndex(ep => ep.name === name);
        if (index === -1) return false;

        const removed = this.endpoints.splice(index, 1)[0];
        console.log(`🗑️ RPC endpoint حذف شد: ${removed.name}`);
        this.emit('endpointRemoved', removed);
        return true;
    }

    /**
     * اتصال به بهترین endpoint موجود
     */
    async connect(): Promise<boolean> {
        if (this.isManuallyDisabled) {
            console.log('❌ اتصال به صورت دستی غیرفعال شده است');
            return false;
        }

        const activeEndpoints = this.endpoints
            .filter(ep => ep.isActive)
            .sort((a, b) => a.priority - b.priority);

        if (activeEndpoints.length === 0) {
            console.log('❌ هیچ RPC endpoint فعالی موجود نیست');
            this.emit('noActiveEndpoints');
            return false;
        }

        for (const endpoint of activeEndpoints) {
            try {
                console.log(`🔄 تلاش اتصال به: ${endpoint.name}`);
                
                const startTime = Date.now();
                const connection = new Connection(endpoint.url, {
                    commitment: 'confirmed',
                    confirmTransactionInitialTimeout: this.config.connectionTimeoutMs
                });

                // تست اتصال
                await this.testConnection(connection);
                
                const responseTime = Date.now() - startTime;
                endpoint.responseTime = responseTime;
                endpoint.lastChecked = new Date();
                endpoint.errorCount = 0;

                this.currentConnection = connection;
                this.currentEndpoint = endpoint;
                this.retryCount = 0;

                console.log(`✅ اتصال موفق به ${endpoint.name} (${responseTime}ms)`);
                this.logger.info(`Connected to RPC: ${endpoint.name} - Response time: ${responseTime}ms`);
                
                this.emit('connected', {
                    endpoint,
                    responseTime,
                    connection
                });

                return true;

            } catch (error: any) {
                endpoint.errorCount++;
                endpoint.lastChecked = new Date();
                
                console.log(`❌ خطا در اتصال به ${endpoint.name}: ${error.message}`);
                this.logger.error(`RPC connection failed: ${endpoint.name}`, error);
                
                this.emit('connectionFailed', {
                    endpoint,
                    error: error.message
                });

                // اگر خطا زیاد شد، endpoint رو غیرفعال کن
                if (endpoint.errorCount >= 5) {
                    endpoint.isActive = false;
                    console.log(`🚫 ${endpoint.name} به دلیل خطاهای مکرر غیرفعال شد`);
                    this.emit('endpointDisabled', endpoint);
                }
            }
        }

        return false;
    }

    /**
     * تست اتصال
     */
    private async testConnection(connection: Connection): Promise<void> {
        // تست ساده: دریافت slot فعلی
        await Promise.race([
            connection.getSlot(),
            new Promise((_, reject) => 
                setTimeout(() => reject(new Error('Connection timeout')), this.config.connectionTimeoutMs)
            )
        ]);
    }

    /**
     * تلاش مجدد برای اتصال
     */
    async retry(): Promise<boolean> {
        if (this.isRetrying || this.isManuallyDisabled) {
            return false;
        }

        this.isRetrying = true;
        this.retryCount++;

        console.log(`🔄 تلاش مجدد ${this.retryCount}/${this.config.maxRetries}`);
        this.emit('retryAttempt', this.retryCount);

        if (this.retryCount >= this.config.maxRetries) {
            console.log(`❌ پس از ${this.config.maxRetries} بار تلاش، اتصال برقرار نشد`);
            this.logger.error(`Max retries (${this.config.maxRetries}) reached. Connection failed.`);
            
            this.isRetrying = false;
            this.emit('maxRetriesReached', this.retryCount);
            
            // اطلاع‌رسانی به کاربر
            this.emit('criticalFailure', {
                retries: this.retryCount,
                message: `پس از ${this.config.maxRetries} بار تلاش غیرموفق، تلاش برای اتصال متوقف شد`
            });

            return false;
        }

        try {
            // تاخیر قبل از تلاش مجدد
            await new Promise(resolve => setTimeout(resolve, this.config.retryDelayMs));

            const connected = await this.connect();
            this.isRetrying = false;

            if (connected) {
                console.log(`✅ اتصال مجدد موفق در تلاش ${this.retryCount}`);
                this.emit('reconnected', this.retryCount);
                return true;
            } else {
                // ادامه تلاش مجدد
                return this.retry();
            }

        } catch (error: any) {
            this.isRetrying = false;
            this.logger.error(`Retry attempt ${this.retryCount} failed:`, error);
            return this.retry();
        }
    }

    /**
     * تلاش دستی برای اتصال مجدد
     */
    async manualReconnect(): Promise<boolean> {
        console.log('🔧 تلاش دستی برای اتصال مجدد...');
        
        this.isManuallyDisabled = false;
        this.retryCount = 0;
        this.isRetrying = false;

        // فعال‌سازی مجدد تمام endpoint ها
        this.endpoints.forEach(ep => {
            ep.isActive = true;
            ep.errorCount = 0;
        });

        this.emit('manualReconnectStarted');
        
        const connected = await this.connect();
        
        if (connected) {
            console.log('✅ اتصال دستی موفق');
            this.emit('manualReconnectSuccess');
        } else {
            console.log('❌ اتصال دستی ناموفق');
            this.emit('manualReconnectFailed');
        }

        return connected;
    }

    /**
     * شروع بررسی سلامت خودکار
     */
    private startHealthCheck(): void {
        this.healthCheckInterval = setInterval(async () => {
            if (!this.currentConnection || !this.currentEndpoint) return;

            try {
                await this.testConnection(this.currentConnection);
                console.log(`💚 بررسی سلامت موفق: ${this.currentEndpoint.name}`);
                
            } catch (error: any) {
                console.log(`💔 بررسی سلامت ناموفق: ${this.currentEndpoint.name}`);
                this.logger.error(`Health check failed for ${this.currentEndpoint.name}:`, error);
                
                this.emit('healthCheckFailed', {
                    endpoint: this.currentEndpoint,
                    error: error.message
                });

                // تلاش برای اتصال مجدد
                if (this.config.enableAutoFailover && !this.isRetrying) {
                    console.log('🔄 شروع تلاش خودکار برای اتصال مجدد...');
                    this.retry();
                }
            }

        }, this.config.healthCheckIntervalMs);

        console.log(`💓 بررسی سلامت فعال شد (هر ${this.config.healthCheckIntervalMs/1000} ثانیه)`);
    }

    /**
     * دریافت اتصال فعلی
     */
    getConnection(): Connection | null {
        return this.currentConnection;
    }

    /**
     * دریافت وضعیت اتصال
     */
    getStatus(): ConnectionStatus {
        return {
            isConnected: !!this.currentConnection,
            currentEndpoint: this.currentEndpoint || undefined,
            totalRetries: this.retryCount,
            uptime: Date.now() - this.startTime.getTime(),
            startTime: this.startTime
        };
    }

    /**
     * دریافت لیست endpoint ها
     */
    getEndpoints(): RPCEndpoint[] {
        return [...this.endpoints];
    }

    /**
     * فعال/غیرفعال کردن endpoint
     */
    toggleEndpoint(name: string, isActive: boolean): boolean {
        const endpoint = this.endpoints.find(ep => ep.name === name);
        if (!endpoint) return false;

        endpoint.isActive = isActive;
        endpoint.errorCount = 0;
        
        console.log(`${isActive ? '✅' : '❌'} ${name} ${isActive ? 'فعال' : 'غیرفعال'} شد`);
        this.emit('endpointToggled', { endpoint, isActive });
        
        return true;
    }

    /**
     * غیرفعال کردن دستی سیستم
     */
    disableManually(): void {
        this.isManuallyDisabled = true;
        this.isRetrying = false;
        
        if (this.currentConnection) {
            this.currentConnection = null;
            this.currentEndpoint = null;
        }
        
        console.log('🛑 سیستم اتصال به صورت دستی غیرفعال شد');
        this.emit('manuallyDisabled');
    }

    /**
     * توقف سیستم
     */
    shutdown(): void {
        if (this.healthCheckInterval) {
            clearInterval(this.healthCheckInterval);
            this.healthCheckInterval = null;
        }

        this.isRetrying = false;
        this.currentConnection = null;
        this.currentEndpoint = null;

        console.log('🛑 سیستم مدیریت RPC متوقف شد');
        this.emit('shutdown');
    }
}
