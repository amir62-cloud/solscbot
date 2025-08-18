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
import { spawn, ChildProcess } from 'child_process';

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
    private startTime: number = Date.now(); // زمان شروع مانیتورینگ

    constructor() {
        super();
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
                    this.analyzeLogLine(line.trim());
                }
            }
        } catch (error) {
            // Silently skip malformed data
        }
    }

    private analyzeLogLine(line: string): void {
        try {
            // جستجو برای الگوی ایجاد توکن در Pump.fun
            if (this.isTokenCreationLog(line)) {
                this.extractTokenFromLine(line);
            }
        } catch (error) {
            // Silently skip malformed logs
        }
    }

    private isTokenCreationLog(line: string): boolean {
        // الگوهای کلیدی مربوط به ایجاد توکن در Pump.fun
        return line.includes('Program log: Instruction: Create') ||
               line.includes('Program log: Instruction: InitializeMint') ||
               line.includes('CreateMetadataAccountV3') ||
               line.includes('mint') ||
               line.includes('Mint') ||
               line.includes('Initialize');
    }

    private extractTokenFromLine(line: string): void {
        try {
            // استخراج آدرس توکن از خط لاگ
            const tokenAddress = this.extractTokenAddress(line);
            
            if (tokenAddress && !this.detectedTokens.has(tokenAddress)) {
                this.detectedTokens.add(tokenAddress);
                
                const tokenInfo: TokenDetection = {
                    tokenAddress: tokenAddress,
                    transactionSignature: this.extractTransactionSignature(line) || '',
                    blockTime: Date.now(),
                    logType: this.determineLogType(line)
                };

                console.log(`🎯 NEW PUMP.FUN TOKEN DETECTED: ${tokenInfo.tokenAddress}`);
                
                // ارسال رویداد
                this.emit('tokenDetected', tokenInfo);
                
                // محدود کردن حافظه
                if (this.detectedTokens.size > 1000) {
                    const firstItem = this.detectedTokens.values().next().value;
                    this.detectedTokens.delete(firstItem);
                }
            }
        } catch (error) {
            // Skip extraction errors
        }
    }

    private extractTokenAddress(line: string): string | null {
        try {
            // الگوهای مختلف برای پیدا کردن آدرس توکن
            const patterns = [
                /mint\s+([A-Za-z0-9]{32,44})/i,
                /create\s+([A-Za-z0-9]{32,44})/i,
                /token\s+([A-Za-z0-9]{32,44})/i,
                /([A-Za-z0-9]{32,44})/g // عمومی برای آدرس‌های سولانا
            ];

            for (const pattern of patterns) {
                const matches = line.match(pattern);
                if (matches) {
                    for (let i = 1; i < matches.length; i++) {
                        const address = matches[i];
                        if (address && this.isValidSolanaAddress(address)) {
                            return address;
                        }
                    }
                }
            }

            return null;
        } catch (error) {
            return null;
        }
    }

    private isValidSolanaAddress(address: string): boolean {
        // Simple validation - Solana addresses are base58 and 32-44 characters
        const base58Regex = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
        return base58Regex.test(address);
    }

    private extractTransactionSignature(line: string): string | null {
        try {
            // جستجو برای transaction signature در خط
            const sigPattern = /([A-Za-z0-9]{64,88})/g;
            const matches = line.match(sigPattern);
            
            if (matches) {
                // احتمالاً اولین match طولانی transaction signature است
                return matches.find(match => match.length >= 64) || null;
            }
            
            return null;
        } catch (error) {
            return null;
        }
    }

    private determineLogType(line: string): 'mint' | 'mint2' | 'create' {
        if (line.toLowerCase().includes('mint2')) return 'mint2';
        if (line.toLowerCase().includes('mint')) return 'mint';
        return 'create';
    }

    async stopLogMonitoring(): Promise<void> {
        console.log('🛑 Stopping log monitoring...');
        
        this.isRunning = false;
        
        if (this.solanaLogsProcess) {
            this.solanaLogsProcess.kill('SIGTERM');
            this.solanaLogsProcess = null;
        }
        
        console.log('✅ Log monitoring stopped');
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
