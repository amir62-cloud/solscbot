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
export class EnhancedInputValidator {
    private static instance: EnhancedInputValidator;
    
    // Security patterns
    private readonly securityPatterns = {
        xss: /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
        sqlInjection: /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b)/gi,
        commandInjection: /[;&|`$\(\)]/g,
        pathTraversal: /\.\.[\/\\]/g,
        htmlTags: /<[^>]*>/g
    };
    
    // Solana address pattern
    private readonly solanaAddressPattern = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
    
    // Private key pattern (base58)
    private readonly privateKeyPattern = /^[1-9A-HJ-NP-Za-km-z]{64,88}$/;
    
    public static getInstance(): EnhancedInputValidator {
        if (!EnhancedInputValidator.instance) {
            EnhancedInputValidator.instance = new EnhancedInputValidator();
        }
        return EnhancedInputValidator.instance;
    }
    
    /**
     * اعتبارسنجی ورودی اصلی
     */
    public validate(value: any, rules: ValidationRule): ValidationResult {
        const errors: string[] = [];
        let sanitizedValue = value;
        
        try {
            // Check if required
            if (rules.required && (value === null || value === undefined || value === '')) {
                errors.push('This field is required');
                return { isValid: false, errors };
            }
            
            // Skip validation for empty optional fields
            if (!rules.required && (value === null || value === undefined || value === '')) {
                return { isValid: true, errors: [], sanitizedValue: value };
            }
            
            // Type validation
            switch (rules.type) {
                case 'string':
                    sanitizedValue = this.validateString(value, rules, errors);
                    break;
                case 'number':
                    sanitizedValue = this.validateNumber(value, rules, errors);
                    break;
                case 'email':
                    sanitizedValue = this.validateEmail(value, rules, errors);
                    break;
                case 'address':
                    sanitizedValue = this.validateSolanaAddress(value, rules, errors);
                    break;
                case 'privateKey':
                    sanitizedValue = this.validatePrivateKey(value, rules, errors);
                    break;
                case 'url':
                    sanitizedValue = this.validateUrl(value, rules, errors);
                    break;
                default:
                    errors.push(`Unknown validation type: ${rules.type}`);
            }
            
            // Security checks
            this.performSecurityChecks(sanitizedValue, errors);
            
            // Custom validator
            if (rules.customValidator && errors.length === 0) {
                const customError = rules.customValidator(sanitizedValue);
                if (customError) {
                    errors.push(customError);
                }
            }
            
            return {
                isValid: errors.length === 0,
                errors,
                sanitizedValue: errors.length === 0 ? sanitizedValue : undefined
            };
            
        } catch (error) {
            errors.push(`Validation error: ${error instanceof Error ? error.message : 'Unknown error'}`);
            return { isValid: false, errors };
        }
    }
    
    /**
     * اعتبارسنجی رشته
     */
    private validateString(value: any, rules: ValidationRule, errors: string[]): string {
        if (typeof value !== 'string') {
            value = String(value);
        }
        
        const trimmedValue = value.trim();
        
        // Length validation
        if (rules.minLength && trimmedValue.length < rules.minLength) {
            errors.push(`Minimum length is ${rules.minLength} characters`);
        }
        
        if (rules.maxLength && trimmedValue.length > rules.maxLength) {
            errors.push(`Maximum length is ${rules.maxLength} characters`);
        }
        
        // Pattern validation
        if (rules.pattern && !rules.pattern.test(trimmedValue)) {
            errors.push('Invalid format');
        }
        
        // Allowed values
        if (rules.allowedValues && !rules.allowedValues.includes(trimmedValue)) {
            errors.push(`Value must be one of: ${rules.allowedValues.join(', ')}`);
        }
        
        return trimmedValue;
    }
    
    /**
     * اعتبارسنجی عدد
     */
    private validateNumber(value: any, rules: ValidationRule, errors: string[]): number {
        const numValue = Number(value);
        
        if (isNaN(numValue)) {
            errors.push('Must be a valid number');
            return numValue;
        }
        
        if (rules.min !== undefined && numValue < rules.min) {
            errors.push(`Minimum value is ${rules.min}`);
        }
        
        if (rules.max !== undefined && numValue > rules.max) {
            errors.push(`Maximum value is ${rules.max}`);
        }
        
        return numValue;
    }
    
    /**
     * اعتبارسنجی ایمیل
     */
    private validateEmail(value: any, rules: ValidationRule, errors: string[]): string {
        const emailValue = String(value).trim().toLowerCase();
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (!emailPattern.test(emailValue)) {
            errors.push('Invalid email format');
        }
        
        return emailValue;
    }
    
    /**
     * اعتبارسنجی آدرس سولانا
     */
    private validateSolanaAddress(value: any, rules: ValidationRule, errors: string[]): string {
        const addressValue = String(value).trim();
        
        if (!this.solanaAddressPattern.test(addressValue)) {
            errors.push('Invalid Solana address format');
        }
        
        return addressValue;
    }
    
    /**
     * اعتبارسنجی کلید خصوصی
     */
    private validatePrivateKey(value: any, rules: ValidationRule, errors: string[]): string {
        const keyValue = String(value).trim();
        
        if (!this.privateKeyPattern.test(keyValue)) {
            errors.push('Invalid private key format');
        }
        
        return keyValue;
    }
    
    /**
     * اعتبارسنجی URL
     */
    private validateUrl(value: any, rules: ValidationRule, errors: string[]): string {
        const urlValue = String(value).trim();
        
        try {
            new URL(urlValue);
        } catch {
            errors.push('Invalid URL format');
        }
        
        return urlValue;
    }
    
    /**
     * بررسی‌های امنیتی
     */
    private performSecurityChecks(value: any, errors: string[]): void {
        if (typeof value !== 'string') return;
        
        // XSS detection
        if (this.securityPatterns.xss.test(value)) {
            errors.push('Potential XSS attack detected');
        }
        
        // SQL injection detection
        if (this.securityPatterns.sqlInjection.test(value)) {
            errors.push('Potential SQL injection detected');
        }
        
        // Command injection detection
        if (this.securityPatterns.commandInjection.test(value)) {
            errors.push('Potential command injection detected');
        }
        
        // Path traversal detection
        if (this.securityPatterns.pathTraversal.test(value)) {
            errors.push('Potential path traversal attack detected');
        }
    }
    
    /**
     * پاک‌سازی HTML
     */
    public sanitizeHtml(value: string): string {
        return value.replace(this.securityPatterns.htmlTags, '');
    }
    
    /**
     * اعتبارسنجی چندین فیلد
     */
    public validateMultiple(data: Record<string, any>, rules: Record<string, ValidationRule>): {
        isValid: boolean;
        errors: Record<string, string[]>;
        sanitizedData: Record<string, any>;
    } {
        const errors: Record<string, string[]> = {};
        const sanitizedData: Record<string, any> = {};
        let isValid = true;
        
        for (const [field, rule] of Object.entries(rules)) {
            const result = this.validate(data[field], rule);
            
            if (!result.isValid) {
                errors[field] = result.errors;
                isValid = false;
            } else {
                sanitizedData[field] = result.sanitizedValue;
            }
        }
        
        return { isValid, errors, sanitizedData };
    }
    
    /**
     * اعتبارسنجی کانفیگ ربات
     */
    public validateBotConfig(config: any): ValidationResult {
        const rules: Record<string, ValidationRule> = {
            privateKey: {
                type: 'privateKey',
                required: true
            },
            rpcEndpoint: {
                type: 'url',
                required: true
            },
            buyAmountSOL: {
                type: 'number',
                required: true,
                min: 0.001,
                max: 100
            },
            maxPositions: {
                type: 'number',
                required: true,
                min: 1,
                max: 50
            },
            slippageTolerance: {
                type: 'number',
                required: false,
                min: 0.1,
                max: 50
            },
            takeProfitPercentage: {
                type: 'number',
                required: false,
                min: 1,
                max: 1000
            },
            stopLossPercentage: {
                type: 'number',
                required: false,
                min: 1,
                max: 90
            }
        };
        
        const result = this.validateMultiple(config, rules);
        
        return {
            isValid: result.isValid,
            errors: Object.values(result.errors).flat(),
            sanitizedValue: result.sanitizedData
        };
    }
    
    /**
     * اعتبارسنجی آدرس توکن برای تریدینگ
     */
    public validateTokenAddress(address: string): ValidationResult {
        return this.validate(address, {
            type: 'address',
            required: true,
            customValidator: (addr: string) => {
                // Additional checks for token addresses
                if (addr === '11111111111111111111111111111111') {
                    return 'System program address is not a valid token';
                }
                return null;
            }
        });
    }
    
    /**
     * اعتبارسنجی مقدار SOL
     */
    public validateSOLAmount(amount: any): ValidationResult {
        return this.validate(amount, {
            type: 'number',
            required: true,
            min: 0.000000001, // 1 lamport
            max: 1000000 // 1M SOL
        });
    }
}

/**
 * تابع کمکی برای اعتبارسنجی سریع
 */
export function validateInput(value: any, rules: ValidationRule): ValidationResult {
    return EnhancedInputValidator.getInstance().validate(value, rules);
}

/**
 * تابع کمکی برای اعتبارسنجی کانفیگ
 */
export function validateBotConfig(config: any): ValidationResult {
    return EnhancedInputValidator.getInstance().validateBotConfig(config);
}

/**
 * تابع کمکی برای اعتبارسنجی آدرس توکن
 */
export function validateTokenAddress(address: string): ValidationResult {
    return EnhancedInputValidator.getInstance().validateTokenAddress(address);
}

/**
 * تابع کمکی برای اعتبارسنجی مقدار SOL
 */
export function validateSOLAmount(amount: any): ValidationResult {
    return EnhancedInputValidator.getInstance().validateSOLAmount(amount);
}
