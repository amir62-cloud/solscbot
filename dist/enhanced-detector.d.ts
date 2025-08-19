/**
 * 🎯 Enhanced Token Detection with Solana CLI Logs
 * - منبع: solana logs (برای بیشینه سرعت)
 * - تریگر: "Program data: Create"
 * - استخراج mint: از داده Base64 با offset=8 و طول 32 بایت
 * - جلوگیری از تکرار: Set + پاکسازی دوره‌ای هر ۱۰ دقیقه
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
    private cleanupInterval;
    constructor();
    startLogMonitoring(): Promise<void>;
    private processLogData;
    private extractTokenFromProgramData;
    stopLogMonitoring(): Promise<void>;
    start(): Promise<void>;
    stop(): Promise<void>;
    isMonitoringActive(): boolean;
    getDetectedTokensCount(): number;
    clearDetectedTokens(): void;
}
