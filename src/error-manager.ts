/**
 * 🚨 Advanced Error Management System
 * ⚡ سیستم پیشرفته مدیریت خطاها
 * 📊 ردیابی، دسته‌بندی و گزارش خطاها
 */

import { logger } from './shared/logger';

// انواع خطاها
export enum ErrorType {
    NETWORK = 'NETWORK',
    TRANSACTION = 'TRANSACTION', 
    WALLET = 'WALLET',
    RPC = 'RPC',
    VALIDATION = 'VALIDATION',
    TIMEOUT = 'TIMEOUT',
    SLIPPAGE = 'SLIPPAGE',
    INSUFFICIENT_FUNDS = 'INSUFFICIENT_FUNDS',
    DUPLICATE_TOKEN = 'DUPLICATE_TOKEN',
    RATE_LIMIT = 'RATE_LIMIT',
    UNKNOWN = 'UNKNOWN'
}

// سطح شدت خطا
export enum ErrorSeverity {
    LOW = 'LOW',        // خطاهای قابل نادیده‌گیری
    MEDIUM = 'MEDIUM',  // خطاهای نیازمند retry
    HIGH = 'HIGH',      // خطاهای خطرناک
    CRITICAL = 'CRITICAL' // خطاهای نیازمند توقف فوری
}

// اطلاعات خطا
export interface ErrorInfo {
    type: ErrorType;
    severity: ErrorSeverity;
    message: string;
    originalError?: any;
    context?: any;
    timestamp: Date;
    stackTrace?: string;
    retryable: boolean;
    maxRetries?: number;
    retryCount?: number;
}

// آمار خطاها
export interface ErrorStats {
    totalErrors: number;
    errorsByType: Record<ErrorType, number>;
    errorsBySeverity: Record<ErrorSeverity, number>;
    retryableErrors: number;
    criticalErrors: number;
    lastError?: ErrorInfo;
    errorRate: number; // خطا در دقیقه
}

export class AdvancedErrorManager {
    private static instance: AdvancedErrorManager;
    private errorHistory: ErrorInfo[] = [];
    private errorStats: ErrorStats;
    private maxHistorySize = 1000;
    private startTime = Date.now();

    private constructor() {
        this.errorStats = {
            totalErrors: 0,
            errorsByType: {} as Record<ErrorType, number>,
            errorsBySeverity: {} as Record<ErrorSeverity, number>,
            retryableErrors: 0,
            criticalErrors: 0,
            errorRate: 0
        };

        // مقداردهی اولیه counters
        Object.values(ErrorType).forEach(type => {
            this.errorStats.errorsByType[type] = 0;
        });
        Object.values(ErrorSeverity).forEach(severity => {
            this.errorStats.errorsBySeverity[severity] = 0;
        });
    }

    public static getInstance(): AdvancedErrorManager {
        if (!AdvancedErrorManager.instance) {
            AdvancedErrorManager.instance = new AdvancedErrorManager();
        }
        return AdvancedErrorManager.instance;
    }

    /**
     * 📝 ثبت خطا
     */
    public reportError(
        type: ErrorType,
        severity: ErrorSeverity,
        message: string,
        originalError?: any,
        context?: any
    ): ErrorInfo {
        const errorInfo: ErrorInfo = {
            type,
            severity,
            message,
            originalError,
            context,
            timestamp: new Date(),
            stackTrace: originalError?.stack || new Error().stack,
            retryable: this.isRetryable(type, severity),
            maxRetries: this.getMaxRetries(type, severity),
            retryCount: 0
        };

        this.addToHistory(errorInfo);
        this.updateStats(errorInfo);
        this.logError(errorInfo);
        
        // اقدام فوری برای خطاهای Critical
        if (severity === ErrorSeverity.CRITICAL) {
            this.handleCriticalError(errorInfo);
        }

        return errorInfo;
    }

    /**
     * 🔄 مدیریت retry logic
     */
    public shouldRetry(errorInfo: ErrorInfo): boolean {
        if (!errorInfo.retryable) return false;
        if (!errorInfo.maxRetries) return false;
        
        const currentRetryCount = errorInfo.retryCount || 0;
        return currentRetryCount < errorInfo.maxRetries;
    }

    /**
     * ⚠️ تشخیص نوع خطا از پیام یا کد خطا
     */
    public classifyError(error: any): { type: ErrorType; severity: ErrorSeverity } {
        const errorMessage = error?.message?.toLowerCase() || '';
        const errorCode = error?.code;

        // خطاهای شبکه
        if (errorMessage.includes('network') || errorMessage.includes('timeout') || 
            errorMessage.includes('connection') || errorCode === 'ECONNREFUSED') {
            return { type: ErrorType.NETWORK, severity: ErrorSeverity.MEDIUM };
        }

        // خطاهای تراکنش
        if (errorMessage.includes('transaction') || errorMessage.includes('signature') ||
            errorMessage.includes('confirmation')) {
            return { type: ErrorType.TRANSACTION, severity: ErrorSeverity.MEDIUM };
        }

        // خطاهای Slippage
        if (errorMessage.includes('slippage') || errorMessage.includes('price impact')) {
            return { type: ErrorType.SLIPPAGE, severity: ErrorSeverity.LOW };
        }

        // خطاهای کیف پول
        if (errorMessage.includes('wallet') || errorMessage.includes('private key') ||
            errorMessage.includes('keypair')) {
            return { type: ErrorType.WALLET, severity: ErrorSeverity.HIGH };
        }

        // خطاهای RPC
        if (errorMessage.includes('rpc') || errorMessage.includes('429') ||
            errorCode === 429) {
            return { type: ErrorType.RPC, severity: ErrorSeverity.MEDIUM };
        }

        // کمبود موجودی
        if (errorMessage.includes('insufficient') || errorMessage.includes('balance')) {
            return { type: ErrorType.INSUFFICIENT_FUNDS, severity: ErrorSeverity.HIGH };
        }

        // توکن تکراری
        if (errorMessage.includes('duplicate') || errorMessage.includes('already traded')) {
            return { type: ErrorType.DUPLICATE_TOKEN, severity: ErrorSeverity.LOW };
        }

        // Rate Limiting
        if (errorMessage.includes('rate limit') || errorMessage.includes('too many requests')) {
            return { type: ErrorType.RATE_LIMIT, severity: ErrorSeverity.MEDIUM };
        }

        // خطای timeout
        if (errorMessage.includes('timeout') || errorMessage.includes('timed out')) {
            return { type: ErrorType.TIMEOUT, severity: ErrorSeverity.MEDIUM };
        }

        return { type: ErrorType.UNKNOWN, severity: ErrorSeverity.MEDIUM };
    }

    /**
     * 📊 گزارش کامل آمار خطاها
     */
    public getErrorReport(): ErrorStats & {
        recentErrors: ErrorInfo[];
        criticalErrorsToday: number;
        topErrorTypes: Array<{ type: ErrorType; count: number }>;
    } {
        const now = Date.now();
        const oneDayAgo = now - (24 * 60 * 60 * 1000);
        
        const criticalErrorsToday = this.errorHistory.filter(
            err => err.severity === ErrorSeverity.CRITICAL && 
                   err.timestamp.getTime() > oneDayAgo
        ).length;

        const topErrorTypes = Object.entries(this.errorStats.errorsByType)
            .map(([type, count]) => ({ type: type as ErrorType, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);

        return {
            ...this.errorStats,
            recentErrors: this.errorHistory.slice(-10),
            criticalErrorsToday,
            topErrorTypes
        };
    }

    /**
     * 🔧 تنظیم retry برای انواع خطا
     */
    private isRetryable(type: ErrorType, severity: ErrorSeverity): boolean {
        if (severity === ErrorSeverity.CRITICAL) return false;
        
        const retryableTypes = [
            ErrorType.NETWORK,
            ErrorType.TRANSACTION,
            ErrorType.RPC,
            ErrorType.TIMEOUT,
            ErrorType.RATE_LIMIT
        ];
        
        return retryableTypes.includes(type);
    }

    private getMaxRetries(type: ErrorType, severity: ErrorSeverity): number {
        if (!this.isRetryable(type, severity)) return 0;
        
        switch (type) {
            case ErrorType.NETWORK:
            case ErrorType.RPC:
                return 3;
            case ErrorType.TRANSACTION:
                return 2;
            case ErrorType.TIMEOUT:
                return 3;
            case ErrorType.RATE_LIMIT:
                return 5;
            default:
                return 1;
        }
    }

    /**
     * 🗂️ مدیریت تاریخچه خطاها
     */
    private addToHistory(errorInfo: ErrorInfo): void {
        this.errorHistory.push(errorInfo);
        
        // محدود کردن اندازه تاریخچه
        if (this.errorHistory.length > this.maxHistorySize) {
            this.errorHistory = this.errorHistory.slice(-this.maxHistorySize);
        }
    }

    /**
     * 📈 به‌روزرسانی آمار
     */
    private updateStats(errorInfo: ErrorInfo): void {
        this.errorStats.totalErrors++;
        this.errorStats.errorsByType[errorInfo.type]++;
        this.errorStats.errorsBySeverity[errorInfo.severity]++;
        
        if (errorInfo.retryable) {
            this.errorStats.retryableErrors++;
        }
        
        if (errorInfo.severity === ErrorSeverity.CRITICAL) {
            this.errorStats.criticalErrors++;
        }
        
        this.errorStats.lastError = errorInfo;
        
        // محاسبه نرخ خطا (خطا در دقیقه)
        const uptimeMinutes = (Date.now() - this.startTime) / (1000 * 60);
        this.errorStats.errorRate = this.errorStats.totalErrors / Math.max(uptimeMinutes, 1);
    }

    /**
     * 📝 ثبت خطا در لاگ
     */
    private logError(errorInfo: ErrorInfo): void {
        const logMessage = `${errorInfo.type} - ${errorInfo.message}`;
        
        switch (errorInfo.severity) {
            case ErrorSeverity.LOW:
                logger.info(`⚠️ ${logMessage}`, errorInfo.context);
                break;
            case ErrorSeverity.MEDIUM:
                logger.warn(`🟡 ${logMessage}`, errorInfo.context);
                break;
            case ErrorSeverity.HIGH:
                logger.error(`🔴 ${logMessage}`, errorInfo.context);
                break;
            case ErrorSeverity.CRITICAL:
                logger.error(`💥 CRITICAL: ${logMessage}`, errorInfo);
                break;
        }
    }

    /**
     * 🚨 مدیریت خطاهای Critical
     */
    private handleCriticalError(errorInfo: ErrorInfo): void {
        console.error('💥 CRITICAL ERROR DETECTED:', errorInfo);
        
        // ارسال آلرت فوری
        // در محیط واقعی می‌توانید پیامک، ایمیل یا تلگرام ارسال کنید
        
        // ثبت در سیستم مانیتورینگ خارجی
        this.notifyExternalMonitoring(errorInfo);
    }

    /**
     * 📡 اطلاع‌رسانی به سیستم مانیتورینگ خارجی
     */
    private notifyExternalMonitoring(errorInfo: ErrorInfo): void {
        // این بخش برای اتصال به سیستم‌های مانیتورینگ خارجی است
        // مثل Sentry, DataDog, New Relic و غیره
        console.log('🔔 External monitoring notification:', {
            error: errorInfo.message,
            type: errorInfo.type,
            severity: errorInfo.severity,
            timestamp: errorInfo.timestamp
        });
    }

    /**
     * 🧹 پاک‌سازی تاریخچه قدیمی
     */
    public cleanupOldErrors(daysToKeep: number = 7): void {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
        
        this.errorHistory = this.errorHistory.filter(
            error => error.timestamp > cutoffDate
        );
        
        console.log(`🧹 Cleaned up old errors. Keeping ${this.errorHistory.length} recent errors.`);
    }
}

// Singleton instance
export const errorManager = AdvancedErrorManager.getInstance();

// Helper functions برای استفاده آسان
export const reportError = (
    type: ErrorType,
    severity: ErrorSeverity,
    message: string,
    originalError?: any,
    context?: any
) => errorManager.reportError(type, severity, message, originalError, context);

export const classifyAndReportError = (error: any, context?: any) => {
    const { type, severity } = errorManager.classifyError(error);
    return errorManager.reportError(type, severity, error.message || 'Unknown error', error, context);
};
