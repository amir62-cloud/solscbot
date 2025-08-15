/**
 * 🔒 Enhanced Security Manager
 * مدیریت امنیت پیشرفته با اعتبارسنجی، رمزنگاری و محافظت از API
 */
export interface SecurityConfig {
    maxRequestsPerMinute: number;
    apiKeyRotationHours: number;
    enableEncryption: boolean;
    saltRounds: number;
    tokenExpirationMinutes: number;
}
export interface RateLimitEntry {
    requests: number;
    resetTime: number;
}
export interface SecurityAuditLog {
    timestamp: number;
    level: 'INFO' | 'WARN' | 'ERROR' | 'CRITICAL';
    event: string;
    details: any;
    ipAddress?: string;
    userId?: string;
}
export declare class SecurityManager {
    private config;
    private rateLimits;
    private apiKeys;
    private auditLogs;
    private encryptionKey;
    constructor(config?: Partial<SecurityConfig>);
    /**
     * 🔐 Input validation and sanitization
     */
    validateInput(input: any, rules: ValidationRules): ValidationResult;
    /**
     * 🛡️ Rate limiting
     */
    checkRateLimit(identifier: string): RateLimitResult;
    /**
     * 🔑 API Key management
     */
    generateApiKey(identifier: string): string;
    validateApiKey(identifier: string, apiKey: string): boolean;
    /**
     * 🔐 Encryption utilities
     */
    encrypt(data: string): string;
    decrypt(encryptedData: string): string;
    /**
     * 🛡️ XSS and injection protection
     */
    private containsXSS;
    private sanitizeInput;
    /**
     * 🔍 Solana address validation
     */
    private isValidSolanaAddress;
    /**
     * 🔒 Utility functions
     */
    private generateSecureToken;
    private hashApiKey;
    private hashIdentifier;
    private sanitizeForLog;
    /**
     * 📝 Security audit logging
     */
    private log;
    /**
     * 📊 Security metrics
     */
    getSecurityMetrics(): SecurityMetrics;
    /**
     * 🧹 Cleanup expired entries
     */
    cleanup(): void;
}
export interface ValidationRules {
    type?: 'string' | 'number' | 'boolean' | 'object';
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
    pattern?: RegExp;
    isSolanaAddress?: boolean;
    custom?: (value: any) => boolean | string;
}
export interface ValidationResult {
    isValid: boolean;
    errors: string[];
    sanitized: any;
}
export interface RateLimitResult {
    allowed: boolean;
    remaining: number;
    resetTime: number;
}
export interface SecurityMetrics {
    activeRateLimits: number;
    activeApiKeys: number;
    last24hWarnings: number;
    last24hErrors: number;
    last24hCritical: number;
    totalAuditLogs: number;
    encryptionEnabled: boolean;
}
export declare const securityManager: SecurityManager;
