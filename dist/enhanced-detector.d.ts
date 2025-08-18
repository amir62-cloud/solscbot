/**
 * 🎯 Enhanced Token Detection with Solana CLI Logs
 * این فایل منطق جدید برای پیدا کردن توکن‌های جدید را پیاده می‌کند
 * بر اساس so                const tokenInfo: TokenDetection = {
                    tokenAddress: cleanAddress,
                    transactionSignature: signature || '',
                    blockTime: Date.now(),
                    logType: this.determineLogType(line)
                };

                // فیلتر زمانی: فقط توکن‌های جدید (بعد از شروع مانیتورینگ)
                const timeDiff = tokenInfo.blockTime - this.startTime;
                if (timeDiff < -60000) { // 1 دقیقه tolerance
                    console.log(`⏭️ توکن قدیمی نادیده گرفته شد: ${cleanAddress}`);
                    return;
                }

                console.log(`🎯 NEW PUMP.FUN TOKEN DETECTED: ${tokenInfo.tokenAddress}`);
                
                // ارسال رویداد
                this.emit('tokenDetected', tokenInfo);LI command
 */
import { EventEmitter } from 'events';
export interface TokenDetection {
    tokenAddress: string;
    transactionSignature: string;
    blockTime: number;
    logType: 'mint' | 'mint2' | 'create';
}
export declare class EnhancedTokenDetector extends EventEmitter {
    private solanaLogsProcess;
    private isRunning;
    private detectedTokens;
    private restartAttempts;
    private maxRestartAttempts;
    private startTime;
    constructor();
    startLogMonitoring(): Promise<void>;
    private processLogData;
    private analyzeLogLine;
    private isTokenCreationLog;
    private extractTokenFromLine;
    private extractTokenAddress;
    private isValidSolanaAddress;
    private extractTransactionSignature;
    private determineLogType;
    stopLogMonitoring(): Promise<void>;
    isMonitoringActive(): boolean;
    getDetectedTokensCount(): number;
    clearDetectedTokens(): void;
}
