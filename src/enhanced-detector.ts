/**
 * 🎯 Enhanced Token Detection with Solana CLI Logs
 * - منبع: solana logs (برای بیشینه سرعت)
 * - تریگر: "Program data: Create" 
 * - استخراج mint: از داده Base64 با offset=8 و طول 32 بایت
 * - جلوگیری از تکرار: Set + پاکسازی دوره‌ای هر ۱۰ دقیقه
 */

import { EventEmitter } from 'events';
import { spawn, ChildProcess } from 'child_process';
import { PublicKey } from '@solana/web3.js';

export interface TokenDetection {
    tokenAddress: string;
    transactionSignature: string;
    blockTime: number;
    logType: 'mint' | 'mint2' | 'create';
}

export class EnhancedTokenDetector extends EventEmitter {
    private solanaLogsProcess: ChildProcess | null = null;
    private isRunning = false;
    private detectedTokens = new Set<string>();
    private restartAttempts = 0;
    private maxRestartAttempts = 5;
    private cleanupInterval: NodeJS.Timeout | null = null;

    constructor() {
        super();
        
        // تنظیم پاکسازی دوره‌ای حافظه هر ۱۰ دقیقه
        this.cleanupInterval = setInterval(() => {
            this.clearDetectedTokens();
        }, 10 * 60 * 1000); // ۱۰ دقیقه
    }

    async startLogMonitoring(): Promise<void> {
        if (this.isRunning || this.solanaLogsProcess !== null) {
            console.log('⚠️ Log monitoring already running');
            return;
        }

        console.log('🚀 Starting real-time Solana logs monitoring via CLI...');
        
        try {
            this.isRunning = true;
            this.restartAttempts = 0;

            // آدرس برنامه Pump.fun
            const PUMP_FUN_PROGRAM_ID = '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P';

            // اجرای دستور solana logs
            this.solanaLogsProcess = spawn('solana', [
                'logs',
                PUMP_FUN_PROGRAM_ID,
                '--commitment',
                'confirmed'
            ]);

            // گوش دادن به خروجی stdout
            this.solanaLogsProcess.stdout?.on('data', (data: Buffer) => {
                this.processLogData(data.toString());
            });

            // گوش دادن به خطاها
            this.solanaLogsProcess.stderr?.on('data', (data: Buffer) => {
                console.error('❌ Solana logs stderr:', data.toString().trim());
            });

            // مدیریت بسته شدن پروسه
            this.solanaLogsProcess.on('exit', (code: number | null) => {
                console.log(`🔄 Solana logs process exited with code: ${code}`);
                this.solanaLogsProcess = null;
                
                if (this.isRunning && this.restartAttempts < this.maxRestartAttempts) {
                    this.restartAttempts++;
                    console.log(`🔄 Attempting restart ${this.restartAttempts}/${this.maxRestartAttempts}...`);
                    setTimeout(() => this.startLogMonitoring(), 2000);
                } else {
                    this.isRunning = false;
                }
            });

            // مدیریت خطاها
            this.solanaLogsProcess.on('error', (error: Error) => {
                console.error('❌ Failed to start solana logs process:', error.message);
                this.isRunning = false;
                this.solanaLogsProcess = null;
            });

            console.log('✅ Real-time CLI logs monitoring started');
            console.log('👀 Watching for Pump.fun token creation operations...');

        } catch (error) {
            console.error('❌ Error starting log monitoring:', error);
            this.isRunning = false;
            this.solanaLogsProcess = null;
        }
    }

    private processLogData(data: string): void {
        try {
            // تقسیم داده‌ها به خطوط جداگانه
            const lines = data.split('\n');
            
            for (const line of lines) {
                if (line.trim()) {
                    // بررسی برای وجود رشته "Program data: Create"
                    if (line.includes('Program data: Create')) {
                        this.extractTokenFromProgramData(line.trim());
                    }
                }
            }
        } catch (error) {
            // Silently skip malformed data
        }
    }

    private extractTokenFromProgramData(line: string): void {
        try {
            // استخراج رشته Base64 بعد از "Program data: Create"
            const programDataIndex = line.indexOf('Program data: Create');
            if (programDataIndex === -1) return;
            
            const afterProgramData = line.substring(programDataIndex + 'Program data: Create'.length).trim();
            // حذف کاراکترهای غیر base64 برای استحکام بیشتر
            const match = afterProgramData.match(/[A-Za-z0-9+/=]+/);
            const base64Data = match?.[0];
            
            if (!base64Data) return;
            
            // تبدیل Base64 به Buffer
            const buffer = Buffer.from(base64Data, 'base64');
            
            // استخراج آدرس mint از بایت هشتم (offset: 8)
            if (buffer.length >= 40) { // حداقل 32 بایت برای آدرس + 8 بایت offset
                const mintBytes = buffer.slice(8, 40); // 32 بایت آدرس mint
                const tokenAddress = new PublicKey(mintBytes).toString(); // تبدیل به آدرس Solana
                
                if (tokenAddress && !this.detectedTokens.has(tokenAddress)) {
                    this.detectedTokens.add(tokenAddress);
                    
                    const tokenInfo: TokenDetection = {
                        tokenAddress: tokenAddress,
                        transactionSignature: '',
                        blockTime: Date.now(),
                        logType: 'create'
                    };

                    console.log(`🎯 NEW PUMP.FUN TOKEN DETECTED: ${tokenInfo.tokenAddress}`);
                    
                    // ارسال رویداد
                    this.emit('tokenDetected', tokenInfo);
                }
            }
        } catch (error) {
            // Skip extraction errors
        }
    }

    async stopLogMonitoring(): Promise<void> {
        console.log('🛑 Stopping log monitoring...');
        
        this.isRunning = false;
        
        if (this.solanaLogsProcess) {
            this.solanaLogsProcess.kill('SIGTERM');
            this.solanaLogsProcess = null;
        }

        // پاکسازی تایمر دوره‌ای برای جلوگیری از memory leak
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
            this.cleanupInterval = null;
        }
        
        console.log('✅ Log monitoring stopped');
    }

    // Alias methods for compatibility
    async start(): Promise<void> {
        return this.startLogMonitoring();
    }

    async stop(): Promise<void> {
        return this.stopLogMonitoring();
    }

    isMonitoringActive(): boolean {
        return this.isRunning && this.solanaLogsProcess !== null;
    }

    getDetectedTokensCount(): number {
        return this.detectedTokens.size;
    }

    clearDetectedTokens(): void {
        this.detectedTokens.clear();
        console.log('🗑️ Detected tokens cache cleared');
    }
}
