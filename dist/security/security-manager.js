"use strict";
/**
 * 🔒 Enhanced Security Manager
 * مدیریت امنیت پیشرفته با اعتبارسنجی، رمزنگاری و محافظت از API
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.securityManager = exports.SecurityManager = void 0;
const crypto_1 = require("crypto");
const web3_js_1 = require("@solana/web3.js");
class SecurityManager {
    constructor(config = {}) {
        this.rateLimits = new Map();
        this.apiKeys = new Map();
        this.auditLogs = [];
        this.config = {
            maxRequestsPerMinute: 60,
            apiKeyRotationHours: 24,
            enableEncryption: true,
            saltRounds: 12,
            tokenExpirationMinutes: 60,
            ...config
        };
        // Generate encryption key
        this.encryptionKey = (0, crypto_1.randomBytes)(32);
        this.log('INFO', 'SecurityManager initialized', { config: this.config });
    }
    /**
     * 🔐 Input validation and sanitization
     */
    validateInput(input, rules) {
        const errors = [];
        // Type validation
        if (rules.type && typeof input !== rules.type) {
            errors.push(`Expected ${rules.type}, got ${typeof input}`);
        }
        // String validations
        if (typeof input === 'string') {
            if (rules.minLength && input.length < rules.minLength) {
                errors.push(`Minimum length is ${rules.minLength}`);
            }
            if (rules.maxLength && input.length > rules.maxLength) {
                errors.push(`Maximum length is ${rules.maxLength}`);
            }
            if (rules.pattern && !rules.pattern.test(input)) {
                errors.push(`Input does not match required pattern`);
            }
            // XSS protection
            if (this.containsXSS(input)) {
                errors.push('Input contains potentially malicious content');
            }
        }
        // Number validations
        if (typeof input === 'number') {
            if (rules.min !== undefined && input < rules.min) {
                errors.push(`Minimum value is ${rules.min}`);
            }
            if (rules.max !== undefined && input > rules.max) {
                errors.push(`Maximum value is ${rules.max}`);
            }
        }
        // Solana address validation
        if (rules.isSolanaAddress) {
            if (!this.isValidSolanaAddress(input)) {
                errors.push('Invalid Solana address format');
            }
        }
        // Custom validation
        if (rules.custom) {
            const customResult = rules.custom(input);
            if (customResult !== true) {
                errors.push(customResult);
            }
        }
        const isValid = errors.length === 0;
        if (!isValid) {
            this.log('WARN', 'Input validation failed', { input: this.sanitizeForLog(input), errors });
        }
        return {
            isValid,
            errors,
            sanitized: isValid ? this.sanitizeInput(input) : input
        };
    }
    /**
     * 🛡️ Rate limiting
     */
    checkRateLimit(identifier) {
        const now = Date.now();
        const entry = this.rateLimits.get(identifier);
        if (!entry || now > entry.resetTime) {
            // Reset or create new entry
            this.rateLimits.set(identifier, {
                requests: 1,
                resetTime: now + 60000 // 1 minute
            });
            return {
                allowed: true,
                remaining: this.config.maxRequestsPerMinute - 1,
                resetTime: now + 60000
            };
        }
        if (entry.requests >= this.config.maxRequestsPerMinute) {
            this.log('WARN', 'Rate limit exceeded', {
                identifier: this.hashIdentifier(identifier),
                requests: entry.requests
            });
            return {
                allowed: false,
                remaining: 0,
                resetTime: entry.resetTime
            };
        }
        entry.requests++;
        this.rateLimits.set(identifier, entry);
        return {
            allowed: true,
            remaining: this.config.maxRequestsPerMinute - entry.requests,
            resetTime: entry.resetTime
        };
    }
    /**
     * 🔑 API Key management
     */
    generateApiKey(identifier) {
        const apiKey = this.generateSecureToken(32);
        const hash = this.hashApiKey(apiKey);
        const now = Date.now();
        this.apiKeys.set(identifier, {
            hash,
            createdAt: now,
            expiresAt: now + (this.config.apiKeyRotationHours * 60 * 60 * 1000)
        });
        this.log('INFO', 'API key generated', { identifier: this.hashIdentifier(identifier) });
        return apiKey;
    }
    validateApiKey(identifier, apiKey) {
        const entry = this.apiKeys.get(identifier);
        if (!entry) {
            this.log('WARN', 'API key validation failed - not found', {
                identifier: this.hashIdentifier(identifier)
            });
            return false;
        }
        if (Date.now() > entry.expiresAt) {
            this.apiKeys.delete(identifier);
            this.log('WARN', 'API key validation failed - expired', {
                identifier: this.hashIdentifier(identifier)
            });
            return false;
        }
        const hash = this.hashApiKey(apiKey);
        const isValid = hash === entry.hash;
        if (!isValid) {
            this.log('WARN', 'API key validation failed - invalid hash', {
                identifier: this.hashIdentifier(identifier)
            });
        }
        return isValid;
    }
    /**
     * 🔐 Encryption utilities
     */
    encrypt(data) {
        if (!this.config.enableEncryption)
            return data;
        const iv = (0, crypto_1.randomBytes)(16);
        const cipher = require('crypto').createCipher('aes-256-cbc', this.encryptionKey);
        let encrypted = cipher.update(data, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        return iv.toString('hex') + ':' + encrypted;
    }
    decrypt(encryptedData) {
        if (!this.config.enableEncryption)
            return encryptedData;
        const parts = encryptedData.split(':');
        if (parts.length !== 2) {
            throw new Error('Invalid encrypted data format');
        }
        const iv = Buffer.from(parts[0], 'hex');
        const encrypted = parts[1];
        const decipher = require('crypto').createDecipher('aes-256-cbc', this.encryptionKey);
        let decrypted = decipher.update(encrypted, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    }
    /**
     * 🛡️ XSS and injection protection
     */
    containsXSS(input) {
        const xssPatterns = [
            /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
            /javascript:/gi,
            /on\w+\s*=/gi,
            /<iframe/gi,
            /<object/gi,
            /<embed/gi,
            /<link/gi,
            /<meta/gi
        ];
        return xssPatterns.some(pattern => pattern.test(input));
    }
    sanitizeInput(input) {
        if (typeof input === 'string') {
            return input
                .replace(/[<>\"']/g, '') // Remove dangerous characters
                .trim()
                .substring(0, 1000); // Limit length
        }
        return input;
    }
    /**
     * 🔍 Solana address validation
     */
    isValidSolanaAddress(address) {
        try {
            new web3_js_1.PublicKey(address);
            return true;
        }
        catch {
            return false;
        }
    }
    /**
     * 🔒 Utility functions
     */
    generateSecureToken(length) {
        return (0, crypto_1.randomBytes)(length).toString('hex');
    }
    hashApiKey(apiKey) {
        return (0, crypto_1.createHash)('sha256').update(apiKey).digest('hex');
    }
    hashIdentifier(identifier) {
        return (0, crypto_1.createHash)('sha256').update(identifier).digest('hex').substring(0, 8);
    }
    sanitizeForLog(data) {
        if (typeof data === 'string' && data.length > 100) {
            return data.substring(0, 100) + '...';
        }
        return data;
    }
    /**
     * 📝 Security audit logging
     */
    log(level, event, details = {}) {
        const logEntry = {
            timestamp: Date.now(),
            level,
            event,
            details
        };
        this.auditLogs.push(logEntry);
        // Keep only last 1000 logs
        if (this.auditLogs.length > 1000) {
            this.auditLogs = this.auditLogs.slice(-1000);
        }
        // Console output for immediate visibility
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] [SECURITY:${level}] ${event}`, details);
    }
    /**
     * 📊 Security metrics
     */
    getSecurityMetrics() {
        const now = Date.now();
        const last24h = now - (24 * 60 * 60 * 1000);
        const recentLogs = this.auditLogs.filter(log => log.timestamp > last24h);
        const warningCount = recentLogs.filter(log => log.level === 'WARN').length;
        const errorCount = recentLogs.filter(log => log.level === 'ERROR').length;
        const criticalCount = recentLogs.filter(log => log.level === 'CRITICAL').length;
        return {
            activeRateLimits: this.rateLimits.size,
            activeApiKeys: this.apiKeys.size,
            last24hWarnings: warningCount,
            last24hErrors: errorCount,
            last24hCritical: criticalCount,
            totalAuditLogs: this.auditLogs.length,
            encryptionEnabled: this.config.enableEncryption
        };
    }
    /**
     * 🧹 Cleanup expired entries
     */
    cleanup() {
        const now = Date.now();
        // Clean expired rate limits
        for (const [key, entry] of this.rateLimits) {
            if (now > entry.resetTime) {
                this.rateLimits.delete(key);
            }
        }
        // Clean expired API keys
        for (const [key, entry] of this.apiKeys) {
            if (now > entry.expiresAt) {
                this.apiKeys.delete(key);
            }
        }
        this.log('INFO', 'Security cleanup completed', {
            rateLimitsActive: this.rateLimits.size,
            apiKeysActive: this.apiKeys.size
        });
    }
}
exports.SecurityManager = SecurityManager;
// Export singleton instance
exports.securityManager = new SecurityManager();
//# sourceMappingURL=security-manager.js.map