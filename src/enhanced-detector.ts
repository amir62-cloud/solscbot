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
                    // بررسی برای وجود رشته "Program log: Instruction: Create"
                    if (line.includes('Program log: Instruction: Create')) {
                        console.log('🎯 Found CREATE instruction!');
                        // برای دیباگ - چاپ کل لاگ
                        const logIndex = lines.indexOf(line);
                        console.log('📄 Looking for Program data in next 10 lines...');
                        
                        // جستجو برای "Program data" در خطوط بعدی
                        for (let i = logIndex + 1; i < Math.min(logIndex + 10, lines.length); i++) {
                            if (lines[i].includes('Program data:')) {
                                console.log('📦 Found Program data:', lines[i].substring(0, 100) + '...');
                                this.extractTokenFromProgramData(lines[i].trim());
                                break;
                            }
                        }
                    }
                    
                    // همچنین بررسی مستقیم برای "Program data: Create" (روش قبلی)
                    if (line.includes('Program data: Create')) {
                        console.log('🎯 Found legacy Create format!');
                        this.extractTokenFromProgramData(line.trim());
                    }
                }
            }
        } catch (error) {
            console.error('❌ Error processing log data:', error);
        }
    }

    private extractTokenFromProgramData(line: string): void {
        try {
            console.log('🔍 Extracting token from line:', line.substring(0, 100) + '...');
            
            // استخراج رشته Base64 بعد از "Program data:"
            let programDataIndex = line.indexOf('Program data:');
            if (programDataIndex === -1) {
                console.log('❌ No "Program data:" found');
                return;
            }
            
            const afterProgramData = line.substring(programDataIndex + 'Program data:'.length).trim();
            console.log('📄 Program data content:', afterProgramData.substring(0, 50) + '...');
            
            // حذف کاراکترهای غیر base64 برای استحکام بیشتر
            const match = afterProgramData.match(/[A-Za-z0-9+/=]+/);
            const base64Data = match?.[0];
            
            if (!base64Data) {
                console.log('❌ No valid base64 data found');
                return;
            }
            
            console.log('🔐 Base64 data length:', base64Data.length);
            
            // تبدیل Base64 به Buffer
            const buffer = Buffer.from(base64Data, 'base64');
            console.log('📦 Buffer length:', buffer.length);
            
            // برای pump.fun، می‌توانیم از آخرین token creation log استفاده کنیم
            // پیدا کردن آخرین mint address که در logs ظاهر شده
            const logLines = log.split('\n');
            let mintAddress = null;
            
            // جستجو در logs برای mint address که معمولاً در Program invoke و Program return ظاهر می‌شود
            for (let i = logLines.length - 1; i >= 0; i--) {
                const line = logLines[i];
                
                // Pattern های مختلف برای پیدا کردن mint address
                const patterns = [
                    /\b([A-Za-z0-9]{43,44})\b/g,  // Public key format
                    /mint:\s*([A-Za-z0-9]{43,44})/,
                    /token:\s*([A-Za-z0-9]{43,44})/,
                    /address:\s*([A-Za-z0-9]{43,44})/
                ];
                
                for (const pattern of patterns) {
                    const matches = line.match(pattern);
                    if (matches) {
                        for (const match of matches) {
                            const address = match.length > 40 ? match : match.split(/[:\s]+/).pop();
                            if (address && address.length >= 43) {
                                try {
                                    const pubkey = new PublicKey(address);
                                    if (pubkey.toString() !== '11111111111111111111111111111111' && 
                                        !this.detectedTokens.has(address)) {
                                        mintAddress = address;
                                        break;
                                    }
                                } catch (e) {
                                    continue;
                                }
                            }
                        }
                        if (mintAddress) break;
                    }
                }
                if (mintAddress) break;
            }
            
            if (mintAddress) {
                console.log(`� FOUND TOKEN FROM LOGS: ${mintAddress}`);
                this.detectedTokens.add(mintAddress);
                
                const tokenInfo: TokenDetection = {
                    tokenAddress: mintAddress,
                    transactionSignature: '',
                    blockTime: Date.now(),
                    logType: 'create'
                };

                console.log(`🎯 NEW PUMP.FUN TOKEN DETECTED: ${tokenInfo.tokenAddress}`);
                
                // ارسال رویداد
                this.emit('tokenDetected', tokenInfo);
                return;
            }
            
            console.log('❌ No valid token address found in any offset');
        } catch (error) {
            console.error('❌ Error extracting token:', error);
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
