/**
 * 🔒 Enhanced Input Validation System
 * سیستم پیشرفته اعتبارسنجی ورودی با قوانین سفارشی
 */
export interface ValidationRule {
    required?: boolean;
    type?: 'string' | 'number' | 'boolean' | 'array' | 'object' | 'email' | 'url' | 'solana-address';
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
    pattern?: RegExp;
    enum?: any[];
    custom?: (value: any) => boolean | string;
    sanitize?: boolean;
    allowEmpty?: boolean;
}
export interface ValidationSchema {
    [key: string]: ValidationRule;
}
export interface ValidationResult {
    isValid: boolean;
    errors: Record<string, string[]>;
    data: any;
    warnings?: string[];
}
export declare class InputValidator {
    private static emailPattern;
    private static urlPattern;
    private static xssPatterns;
    /**
     * 🔍 Validate data against schema
     */
    static validate(data: any, schema: ValidationSchema): ValidationResult;
    /**
     * 🔢 Type validation
     */
    private static validateType;
    /**
     * ➕ Additional validations
     */
    private static validateAdditional;
    /**
     * 🧽 Sanitization
     */
    private static sanitize;
    /**
     * 🛡️ Security checks
     */
    private static containsXSS;
    private static containsSQLInjection;
    private static isValidSolanaAddress;
    /**
     * 🔧 Utility methods
     */
    static createSchema(rules: Record<string, Partial<ValidationRule>>): ValidationSchema;
    /**
     * 🎯 Quick validation methods
     */
    static isEmail(email: string): boolean;
    static isURL(url: string): boolean;
    static isSolanaAddress(address: string): boolean;
    static isStrongPassword(password: string): {
        isStrong: boolean;
        feedback: string[];
    };
    /**
     * 📋 Pre-defined schemas
     */
    static schemas: {
        user: ValidationSchema;
        tradingConfig: ValidationSchema;
        apiRequest: ValidationSchema;
        telegramBot: ValidationSchema;
    };
}
export declare const validate: typeof InputValidator.validate, isEmail: typeof InputValidator.isEmail, isURL: typeof InputValidator.isURL, isSolanaAddress: typeof InputValidator.isSolanaAddress, isStrongPassword: typeof InputValidator.isStrongPassword, schemas: {
    user: ValidationSchema;
    tradingConfig: ValidationSchema;
    apiRequest: ValidationSchema;
    telegramBot: ValidationSchema;
};
