/**
 * 🔒 Enhanced Input Validation System
 * سیستم جامع اعتبارسنجی ورودی‌ها برای حفاظت از حملات امنیتی
 */
/**
 * قوانین اعتبارسنجی
 */
export interface ValidationRule {
    type: 'string' | 'number' | 'email' | 'address' | 'privateKey' | 'url';
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
    pattern?: RegExp;
    allowedValues?: any[];
    customValidator?: (value: any) => string | null;
}
/**
 * نتیجه اعتبارسنجی
 */
export interface ValidationResult {
    isValid: boolean;
    errors: string[];
    sanitizedValue?: any;
}
/**
 * کلاس اصلی اعتبارسنجی
 */
export declare class EnhancedInputValidator {
    private static instance;
    private readonly securityPatterns;
    private readonly solanaAddressPattern;
    private readonly privateKeyPattern;
    static getInstance(): EnhancedInputValidator;
    /**
     * اعتبارسنجی ورودی اصلی
     */
    validate(value: any, rules: ValidationRule): ValidationResult;
    /**
     * اعتبارسنجی رشته
     */
    private validateString;
    /**
     * اعتبارسنجی عدد
     */
    private validateNumber;
    /**
     * اعتبارسنجی ایمیل
     */
    private validateEmail;
    /**
     * اعتبارسنجی آدرس سولانا
     */
    private validateSolanaAddress;
    /**
     * اعتبارسنجی کلید خصوصی
     */
    private validatePrivateKey;
    /**
     * اعتبارسنجی URL
     */
    private validateUrl;
    /**
     * بررسی‌های امنیتی
     */
    private performSecurityChecks;
    /**
     * پاک‌سازی HTML
     */
    sanitizeHtml(value: string): string;
    /**
     * اعتبارسنجی چندین فیلد
     */
    validateMultiple(data: Record<string, any>, rules: Record<string, ValidationRule>): {
        isValid: boolean;
        errors: Record<string, string[]>;
        sanitizedData: Record<string, any>;
    };
    /**
     * اعتبارسنجی کانفیگ ربات
     */
    validateBotConfig(config: any): ValidationResult;
    /**
     * اعتبارسنجی آدرس توکن برای تریدینگ
     */
    validateTokenAddress(address: string): ValidationResult;
    /**
     * اعتبارسنجی مقدار SOL
     */
    validateSOLAmount(amount: any): ValidationResult;
}
/**
 * تابع کمکی برای اعتبارسنجی سریع
 */
export declare function validateInput(value: any, rules: ValidationRule): ValidationResult;
/**
 * تابع کمکی برای اعتبارسنجی کانفیگ
 */
export declare function validateBotConfig(config: any): ValidationResult;
/**
 * تابع کمکی برای اعتبارسنجی آدرس توکن
 */
export declare function validateTokenAddress(address: string): ValidationResult;
/**
 * تابع کمکی برای اعتبارسنجی مقدار SOL
 */
export declare function validateSOLAmount(amount: any): ValidationResult;
