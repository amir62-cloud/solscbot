"use strict";
/**
 * 🚨 Advanced Error Management System
 * ⚡ سیستم پیشرفته مدیریت خطاها
 * 📊 ردیابی، دسته‌بندی و گزارش خطاها
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.classifyAndReportError = exports.reportError = exports.errorManager = exports.AdvancedErrorManager = exports.ErrorSeverity = exports.ErrorType = void 0;
const logger_1 = require("./shared/logger");
// انواع خطاها
var ErrorType;
(function (ErrorType) {
    ErrorType["NETWORK"] = "NETWORK";
    ErrorType["TRANSACTION"] = "TRANSACTION";
    ErrorType["WALLET"] = "WALLET";
    ErrorType["RPC"] = "RPC";
    ErrorType["VALIDATION"] = "VALIDATION";
    ErrorType["TIMEOUT"] = "TIMEOUT";
    ErrorType["SLIPPAGE"] = "SLIPPAGE";
    ErrorType["INSUFFICIENT_FUNDS"] = "INSUFFICIENT_FUNDS";
    ErrorType["DUPLICATE_TOKEN"] = "DUPLICATE_TOKEN";
    ErrorType["RATE_LIMIT"] = "RATE_LIMIT";
    ErrorType["UNKNOWN"] = "UNKNOWN";
})(ErrorType || (exports.ErrorType = ErrorType = {}));
// سطح شدت خطا
var ErrorSeverity;
(function (ErrorSeverity) {
    ErrorSeverity["LOW"] = "LOW";
    ErrorSeverity["MEDIUM"] = "MEDIUM";
    ErrorSeverity["HIGH"] = "HIGH";
    ErrorSeverity["CRITICAL"] = "CRITICAL"; // خطاهای نیازمند توقف فوری
})(ErrorSeverity || (exports.ErrorSeverity = ErrorSeverity = {}));
class AdvancedErrorManager {
    constructor() {
        this.errorHistory = [];
        this.maxHistorySize = 1000;
        this.startTime = Date.now();
        this.errorStats = {
            totalErrors: 0,
            errorsByType: {},
            errorsBySeverity: {},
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
    static getInstance() {
        if (!AdvancedErrorManager.instance) {
            AdvancedErrorManager.instance = new AdvancedErrorManager();
        }
        return AdvancedErrorManager.instance;
    }
    /**
     * 📝 ثبت خطا
     */
    reportError(type, severity, message, originalError, context) {
        const errorInfo = {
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
    shouldRetry(errorInfo) {
        if (!errorInfo.retryable)
            return false;
        if (!errorInfo.maxRetries)
            return false;
        const currentRetryCount = errorInfo.retryCount || 0;
        return currentRetryCount < errorInfo.maxRetries;
    }
    /**
     * ⚠️ تشخیص نوع خطا از پیام یا کد خطا
     */
    classifyError(error) {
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
    getErrorReport() {
        const now = Date.now();
        const oneDayAgo = now - (24 * 60 * 60 * 1000);
        const criticalErrorsToday = this.errorHistory.filter(err => err.severity === ErrorSeverity.CRITICAL &&
            err.timestamp.getTime() > oneDayAgo).length;
        const topErrorTypes = Object.entries(this.errorStats.errorsByType)
            .map(([type, count]) => ({ type: type, count }))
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
    isRetryable(type, severity) {
        if (severity === ErrorSeverity.CRITICAL)
            return false;
        const retryableTypes = [
            ErrorType.NETWORK,
            ErrorType.TRANSACTION,
            ErrorType.RPC,
            ErrorType.TIMEOUT,
            ErrorType.RATE_LIMIT
        ];
        return retryableTypes.includes(type);
    }
    getMaxRetries(type, severity) {
        if (!this.isRetryable(type, severity))
            return 0;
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
    addToHistory(errorInfo) {
        this.errorHistory.push(errorInfo);
        // محدود کردن اندازه تاریخچه
        if (this.errorHistory.length > this.maxHistorySize) {
            this.errorHistory = this.errorHistory.slice(-this.maxHistorySize);
        }
    }
    /**
     * 📈 به‌روزرسانی آمار
     */
    updateStats(errorInfo) {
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
    logError(errorInfo) {
        const logMessage = `${errorInfo.type} - ${errorInfo.message}`;
        switch (errorInfo.severity) {
            case ErrorSeverity.LOW:
                logger_1.logger.info(`⚠️ ${logMessage}`, errorInfo.context);
                break;
            case ErrorSeverity.MEDIUM:
                logger_1.logger.warn(`🟡 ${logMessage}`, errorInfo.context);
                break;
            case ErrorSeverity.HIGH:
                logger_1.logger.error(`🔴 ${logMessage}`, errorInfo.context);
                break;
            case ErrorSeverity.CRITICAL:
                logger_1.logger.error(`💥 CRITICAL: ${logMessage}`, errorInfo);
                break;
        }
    }
    /**
     * 🚨 مدیریت خطاهای Critical
     */
    handleCriticalError(errorInfo) {
        console.error('💥 CRITICAL ERROR DETECTED:', errorInfo);
        // ارسال آلرت فوری
        // در محیط واقعی می‌توانید پیامک، ایمیل یا تلگرام ارسال کنید
        // ثبت در سیستم مانیتورینگ خارجی
        this.notifyExternalMonitoring(errorInfo);
    }
    /**
     * 📡 اطلاع‌رسانی به سیستم مانیتورینگ خارجی
     */
    notifyExternalMonitoring(errorInfo) {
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
    cleanupOldErrors(daysToKeep = 7) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
        this.errorHistory = this.errorHistory.filter(error => error.timestamp > cutoffDate);
        console.log(`🧹 Cleaned up old errors. Keeping ${this.errorHistory.length} recent errors.`);
    }
}
exports.AdvancedErrorManager = AdvancedErrorManager;
// Singleton instance
exports.errorManager = AdvancedErrorManager.getInstance();
// Helper functions برای استفاده آسان
const reportError = (type, severity, message, originalError, context) => exports.errorManager.reportError(type, severity, message, originalError, context);
exports.reportError = reportError;
const classifyAndReportError = (error, context) => {
    const { type, severity } = exports.errorManager.classifyError(error);
    return exports.errorManager.reportError(type, severity, error.message || 'Unknown error', error, context);
};
exports.classifyAndReportError = classifyAndReportError;
//# sourceMappingURL=error-manager.js.map