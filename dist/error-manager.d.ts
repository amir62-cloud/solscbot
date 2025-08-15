/**
 * 🚨 Advanced Error Management System
 * ⚡ سیستم پیشرفته مدیریت خطاها
 * 📊 ردیابی، دسته‌بندی و گزارش خطاها
 */
export declare enum ErrorType {
    NETWORK = "NETWORK",
    TRANSACTION = "TRANSACTION",
    WALLET = "WALLET",
    RPC = "RPC",
    VALIDATION = "VALIDATION",
    TIMEOUT = "TIMEOUT",
    SLIPPAGE = "SLIPPAGE",
    INSUFFICIENT_FUNDS = "INSUFFICIENT_FUNDS",
    DUPLICATE_TOKEN = "DUPLICATE_TOKEN",
    RATE_LIMIT = "RATE_LIMIT",
    UNKNOWN = "UNKNOWN"
}
export declare enum ErrorSeverity {
    LOW = "LOW",// خطاهای قابل نادیده‌گیری
    MEDIUM = "MEDIUM",// خطاهای نیازمند retry
    HIGH = "HIGH",// خطاهای خطرناک
    CRITICAL = "CRITICAL"
}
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
export interface ErrorStats {
    totalErrors: number;
    errorsByType: Record<ErrorType, number>;
    errorsBySeverity: Record<ErrorSeverity, number>;
    retryableErrors: number;
    criticalErrors: number;
    lastError?: ErrorInfo;
    errorRate: number;
}
export declare class AdvancedErrorManager {
    private static instance;
    private errorHistory;
    private errorStats;
    private maxHistorySize;
    private startTime;
    private constructor();
    static getInstance(): AdvancedErrorManager;
    /**
     * 📝 ثبت خطا
     */
    reportError(type: ErrorType, severity: ErrorSeverity, message: string, originalError?: any, context?: any): ErrorInfo;
    /**
     * 🔄 مدیریت retry logic
     */
    shouldRetry(errorInfo: ErrorInfo): boolean;
    /**
     * ⚠️ تشخیص نوع خطا از پیام یا کد خطا
     */
    classifyError(error: any): {
        type: ErrorType;
        severity: ErrorSeverity;
    };
    /**
     * 📊 گزارش کامل آمار خطاها
     */
    getErrorReport(): ErrorStats & {
        recentErrors: ErrorInfo[];
        criticalErrorsToday: number;
        topErrorTypes: Array<{
            type: ErrorType;
            count: number;
        }>;
    };
    /**
     * 🔧 تنظیم retry برای انواع خطا
     */
    private isRetryable;
    private getMaxRetries;
    /**
     * 🗂️ مدیریت تاریخچه خطاها
     */
    private addToHistory;
    /**
     * 📈 به‌روزرسانی آمار
     */
    private updateStats;
    /**
     * 📝 ثبت خطا در لاگ
     */
    private logError;
    /**
     * 🚨 مدیریت خطاهای Critical
     */
    private handleCriticalError;
    /**
     * 📡 اطلاع‌رسانی به سیستم مانیتورینگ خارجی
     */
    private notifyExternalMonitoring;
    /**
     * 🧹 پاک‌سازی تاریخچه قدیمی
     */
    cleanupOldErrors(daysToKeep?: number): void;
}
export declare const errorManager: AdvancedErrorManager;
export declare const reportError: (type: ErrorType, severity: ErrorSeverity, message: string, originalError?: any, context?: any) => ErrorInfo;
export declare const classifyAndReportError: (error: any, context?: any) => ErrorInfo;
