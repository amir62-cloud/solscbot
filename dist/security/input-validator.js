"use strict";
/**
 * 🔒 Enhanced Input Validation System
 * سیستم پیشرفته اعتبارسنجی ورودی با قوانین سفارشی
 */
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.schemas = exports.isStrongPassword = exports.isSolanaAddress = exports.isURL = exports.isEmail = exports.validate = exports.InputValidator = void 0;
const web3_js_1 = require("@solana/web3.js");
class InputValidator {
    /**
     * 🔍 Validate data against schema
     */
    static validate(data, schema) {
        const errors = {};
        const warnings = [];
        const sanitizedData = {};
        for (const [field, rule] of Object.entries(schema)) {
            const value = data[field];
            const fieldErrors = [];
            // Check required fields
            if (rule.required && (value === undefined || value === null)) {
                fieldErrors.push(`${field} is required`);
                continue;
            }
            // Skip validation for optional empty fields
            if (!rule.required && (value === undefined || value === null)) {
                if (rule.allowEmpty) {
                    sanitizedData[field] = value;
                }
                continue;
            }
            // Type validation
            const typeValid = this.validateType(value, rule.type);
            if (!typeValid.isValid) {
                fieldErrors.push(...typeValid.errors);
                continue;
            }
            // Additional validations based on type
            const additionalValidation = this.validateAdditional(value, rule);
            if (!additionalValidation.isValid) {
                fieldErrors.push(...additionalValidation.errors);
            }
            // Warnings for potentially unsafe content
            if (additionalValidation.warnings) {
                warnings.push(...additionalValidation.warnings);
            }
            // Sanitization
            let sanitizedValue = rule.sanitize ? this.sanitize(value, rule.type) : value;
            // Custom validation
            if (rule.custom) {
                const customResult = rule.custom(sanitizedValue);
                if (customResult !== true) {
                    fieldErrors.push(typeof customResult === 'string' ? customResult : `${field} failed custom validation`);
                }
            }
            // Set field errors or sanitized value
            if (fieldErrors.length > 0) {
                errors[field] = fieldErrors;
            }
            else {
                sanitizedData[field] = sanitizedValue;
            }
        }
        return {
            isValid: Object.keys(errors).length === 0,
            errors,
            data: sanitizedData,
            warnings: warnings.length > 0 ? warnings : undefined
        };
    }
    /**
     * 🔢 Type validation
     */
    static validateType(value, type) {
        if (!type)
            return { isValid: true, errors: [] };
        const errors = [];
        switch (type) {
            case 'string':
                if (typeof value !== 'string') {
                    errors.push('Must be a string');
                }
                break;
            case 'number':
                if (typeof value !== 'number' || isNaN(value)) {
                    errors.push('Must be a valid number');
                }
                break;
            case 'boolean':
                if (typeof value !== 'boolean') {
                    errors.push('Must be a boolean');
                }
                break;
            case 'array':
                if (!Array.isArray(value)) {
                    errors.push('Must be an array');
                }
                break;
            case 'object':
                if (typeof value !== 'object' || Array.isArray(value) || value === null) {
                    errors.push('Must be an object');
                }
                break;
            case 'email':
                if (typeof value !== 'string' || !this.emailPattern.test(value)) {
                    errors.push('Must be a valid email address');
                }
                break;
            case 'url':
                if (typeof value !== 'string' || !this.urlPattern.test(value)) {
                    errors.push('Must be a valid URL');
                }
                break;
            case 'solana-address':
                if (!this.isValidSolanaAddress(value)) {
                    errors.push('Must be a valid Solana address');
                }
                break;
        }
        return { isValid: errors.length === 0, errors };
    }
    /**
     * ➕ Additional validations
     */
    static validateAdditional(value, rule) {
        const errors = [];
        const warnings = [];
        // String validations
        if (typeof value === 'string') {
            // Length validations
            if (rule.minLength !== undefined && value.length < rule.minLength) {
                errors.push(`Must be at least ${rule.minLength} characters long`);
            }
            if (rule.maxLength !== undefined && value.length > rule.maxLength) {
                errors.push(`Must be no more than ${rule.maxLength} characters long`);
            }
            // Pattern validation
            if (rule.pattern && !rule.pattern.test(value)) {
                errors.push('Does not match required pattern');
            }
            // XSS detection
            if (this.containsXSS(value)) {
                errors.push('Contains potentially malicious content');
            }
            // SQL injection detection
            if (this.containsSQLInjection(value)) {
                warnings.push('Input may contain SQL injection patterns');
            }
        }
        // Number validations
        if (typeof value === 'number') {
            if (rule.min !== undefined && value < rule.min) {
                errors.push(`Must be at least ${rule.min}`);
            }
            if (rule.max !== undefined && value > rule.max) {
                errors.push(`Must be no more than ${rule.max}`);
            }
        }
        // Enum validation
        if (rule.enum && !rule.enum.includes(value)) {
            errors.push(`Must be one of: ${rule.enum.join(', ')}`);
        }
        return {
            isValid: errors.length === 0,
            errors,
            warnings: warnings.length > 0 ? warnings : undefined
        };
    }
    /**
     * 🧽 Sanitization
     */
    static sanitize(value, type) {
        if (typeof value === 'string') {
            // Remove potentially dangerous characters
            let sanitized = value
                .trim()
                .replace(/[<>]/g, '') // Remove angle brackets
                .replace(/javascript:/gi, '') // Remove javascript protocol
                .replace(/on\w+\s*=/gi, ''); // Remove event handlers
            // Type-specific sanitization
            switch (type) {
                case 'email':
                    sanitized = sanitized.toLowerCase();
                    break;
                case 'url':
                    // Ensure protocol
                    if (!sanitized.startsWith('http://') && !sanitized.startsWith('https://')) {
                        sanitized = 'https://' + sanitized;
                    }
                    break;
            }
            return sanitized;
        }
        return value;
    }
    /**
     * 🛡️ Security checks
     */
    static containsXSS(value) {
        return this.xssPatterns.some(pattern => pattern.test(value));
    }
    static containsSQLInjection(value) {
        const sqlPatterns = [
            /(\bselect\b|\binsert\b|\bupdate\b|\bdelete\b|\bdrop\b|\bunion\b)/i,
            /(\'\s*or\s*\'\d*\'\s*=\s*\'\d*)/i,
            /(\'\s*;\s*drop\s*table)/i,
            /(\-\-|\#|\/\*|\*\/)/
        ];
        return sqlPatterns.some(pattern => pattern.test(value));
    }
    static isValidSolanaAddress(address) {
        if (typeof address !== 'string')
            return false;
        try {
            new web3_js_1.PublicKey(address);
            return true;
        }
        catch {
            return false;
        }
    }
    /**
     * 🔧 Utility methods
     */
    static createSchema(rules) {
        const schema = {};
        for (const [field, rule] of Object.entries(rules)) {
            schema[field] = {
                required: false,
                sanitize: true,
                allowEmpty: false,
                ...rule
            };
        }
        return schema;
    }
    /**
     * 🎯 Quick validation methods
     */
    static isEmail(email) {
        return this.emailPattern.test(email);
    }
    static isURL(url) {
        return this.urlPattern.test(url);
    }
    static isSolanaAddress(address) {
        return this.isValidSolanaAddress(address);
    }
    static isStrongPassword(password) {
        const feedback = [];
        if (password.length < 8) {
            feedback.push('Password must be at least 8 characters long');
        }
        if (!/[a-z]/.test(password)) {
            feedback.push('Password must contain at least one lowercase letter');
        }
        if (!/[A-Z]/.test(password)) {
            feedback.push('Password must contain at least one uppercase letter');
        }
        if (!/\d/.test(password)) {
            feedback.push('Password must contain at least one number');
        }
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
            feedback.push('Password must contain at least one special character');
        }
        return {
            isStrong: feedback.length === 0,
            feedback
        };
    }
}
exports.InputValidator = InputValidator;
_a = InputValidator;
InputValidator.emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
InputValidator.urlPattern = /^https?:\/\/.+/;
InputValidator.xssPatterns = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /<iframe/gi,
    /<object/gi,
    /<embed/gi
];
/**
 * 📋 Pre-defined schemas
 */
InputValidator.schemas = {
    user: _a.createSchema({
        username: { required: true, type: 'string', minLength: 3, maxLength: 20, pattern: /^[a-zA-Z0-9_]+$/ },
        email: { required: true, type: 'email' },
        password: { required: true, type: 'string', minLength: 8 },
        age: { type: 'number', min: 13, max: 120 }
    }),
    tradingConfig: _a.createSchema({
        buyAmount: { required: true, type: 'number', min: 0.001, max: 100 },
        slippage: { required: true, type: 'number', min: 0.1, max: 50 },
        profitTarget: { required: true, type: 'number', min: 1, max: 1000 },
        stopLoss: { required: true, type: 'number', min: 1, max: 99 },
        walletAddress: { required: true, type: 'solana-address' }
    }),
    apiRequest: _a.createSchema({
        method: { required: true, type: 'string', enum: ['GET', 'POST', 'PUT', 'DELETE'] },
        endpoint: { required: true, type: 'string', minLength: 1 },
        apiKey: { type: 'string', minLength: 32 },
        timestamp: { required: true, type: 'number' }
    }),
    telegramBot: _a.createSchema({
        token: { required: true, type: 'string', pattern: /^\d+:[a-zA-Z0-9_-]+$/ },
        chatId: { required: true, type: 'string' },
        message: { required: true, type: 'string', maxLength: 4096 }
    })
};
// Export for convenience
exports.validate = InputValidator.validate, exports.isEmail = InputValidator.isEmail, exports.isURL = InputValidator.isURL, exports.isSolanaAddress = InputValidator.isSolanaAddress, exports.isStrongPassword = InputValidator.isStrongPassword, exports.schemas = InputValidator.schemas;
//# sourceMappingURL=input-validator.js.map