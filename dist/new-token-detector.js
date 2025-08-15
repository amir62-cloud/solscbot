"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NewTokenDetector = void 0;
const web3_js_1 = require("@solana/web3.js");
const events_1 = require("events");
class NewTokenDetector extends events_1.EventEmitter {
    constructor(rpcHttpUrl, wsUrl, pumpProgramId = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P") {
        super();
        this.subscriptionId = null;
        this.commitment = 'confirmed';
        this.processedSignatures = new Set();
        this.isRunning = false;
        // اگر wsUrl دارید از آن استفاده می‌کنیم تا onLogs واقعاً real-time شود
        this.connection = new web3_js_1.Connection(rpcHttpUrl, {
            commitment: this.commitment,
            wsEndpoint: wsUrl,
        });
        this.programId = new web3_js_1.PublicKey(pumpProgramId);
    }
    async start() {
        if (this.isRunning || this.subscriptionId !== null) {
            console.log('🟡 NewTokenDetector already running');
            return;
        }
        console.log('🚀 Starting NewTokenDetector...');
        console.log('📡 Program ID:', this.programId.toBase58());
        const cb = async (logs, ctx) => {
            try {
                const signature = logs.signature;
                const slot = ctx.slot;
                const logLines = logs.logs || [];
                // جلوگیری از پردازش تکراری
                if (this.processedSignatures.has(signature)) {
                    return;
                }
                this.processedSignatures.add(signature);
                // محدود کردن تعداد signatures ذخیره شده
                if (this.processedSignatures.size > 1000) {
                    const firstSig = this.processedSignatures.values().next().value;
                    this.processedSignatures.delete(firstSig);
                }
                // تلاش ساده برای استخراج mint از لاگ‌ها
                const mintFromLog = this.extractMintFromLogs(logLines);
                // بررسی اینکه آیا این یک token creation است
                const isTokenCreation = this.isTokenCreationEvent(logLines);
                if (isTokenCreation || mintFromLog) {
                    const event = {
                        signature,
                        slot,
                        logs: logLines,
                        mint: mintFromLog,
                        timestamp: Date.now(),
                    };
                    console.log('🚨 NEW TOKEN DETECTED!');
                    console.log('🔗 Signature:', signature);
                    console.log('🪙 Mint:', mintFromLog || 'Unknown');
                    console.log('📝 Logs sample:', logLines.slice(0, 3));
                    this.emit('newToken', event);
                }
            }
            catch (error) {
                console.error('❌ Error processing logs:', error);
            }
        };
        try {
            this.subscriptionId = this.connection.onLogs(this.programId, cb, this.commitment);
            this.isRunning = true;
            console.log('✅ NewTokenDetector started successfully');
            console.log('🆔 Subscription ID:', this.subscriptionId);
        }
        catch (error) {
            console.error('❌ Failed to start NewTokenDetector:', error);
            throw error;
        }
    }
    async stop() {
        if (!this.isRunning) {
            console.log('🟡 NewTokenDetector not running');
            return;
        }
        console.log('🛑 Stopping NewTokenDetector...');
        if (this.subscriptionId !== null) {
            try {
                await this.connection.removeOnLogsListener(this.subscriptionId);
                console.log('✅ Unsubscribed from logs');
            }
            catch (error) {
                console.error('❌ Error unsubscribing:', error);
            }
            finally {
                this.subscriptionId = null;
            }
        }
        this.isRunning = false;
        this.processedSignatures.clear();
        console.log('✅ NewTokenDetector stopped');
    }
    extractMintFromLogs(logs) {
        // الگوهای محتمل برای استخراج mint address
        const mintRegexes = [
            // Pattern: "Program log: mint: <address>"
            /mint[:=]\s*([1-9A-HJ-NP-Za-km-z]{32,44})/i,
            // Pattern: "Program log: token_mint=<address>"
            /token[_-]?mint[:=]\s*([1-9A-HJ-NP-Za-km-z]{32,44})/i,
            // Pattern: "Program log: Mint <address>"
            /Mint\s+([1-9A-HJ-NP-Za-km-z]{32,44})/i,
            // Pattern: Any Solana public key (32-44 chars base58)
            /\b([1-9A-HJ-NP-Za-km-z]{32,44})\b/g,
        ];
        for (const line of logs) {
            for (const rx of mintRegexes) {
                const matches = line.match(rx);
                if (matches) {
                    // برای regex های global، همه matches را چک می‌کنیم
                    if (rx.global) {
                        const allMatches = [...line.matchAll(rx)];
                        for (const match of allMatches) {
                            if (match[1] && this.isValidSolanaAddress(match[1])) {
                                return match[1];
                            }
                        }
                    }
                    else if (matches[1] && this.isValidSolanaAddress(matches[1])) {
                        return matches[1];
                    }
                }
            }
        }
        return null;
    }
    isTokenCreationEvent(logs) {
        // کلمات کلیدی که نشان‌دهنده ایجاد توکن جدید هستند
        const creationKeywords = [
            'Create',
            'Initialize',
            'InitializeMint',
            'create',
            'initialize',
            'mint',
            'token',
            'new',
            'launch',
        ];
        return logs.some(line => creationKeywords.some(keyword => line.toLowerCase().includes(keyword.toLowerCase())));
    }
    isValidSolanaAddress(address) {
        try {
            new web3_js_1.PublicKey(address);
            return address.length >= 32 && address.length <= 44;
        }
        catch {
            return false;
        }
    }
    // Getter methods
    getIsRunning() {
        return this.isRunning;
    }
    getSubscriptionId() {
        return this.subscriptionId;
    }
    getProcessedCount() {
        return this.processedSignatures.size;
    }
}
exports.NewTokenDetector = NewTokenDetector;
exports.default = NewTokenDetector;
//# sourceMappingURL=new-token-detector.js.map