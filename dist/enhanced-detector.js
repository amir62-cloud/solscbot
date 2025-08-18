"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnhancedTokenDetector = void 0;
const events_1 = require("events");
const child_process_1 = require("child_process");
class EnhancedTokenDetector extends events_1.EventEmitter {
    constructor() {
        super();
        this.solanaLogsProcess = null;
        this.isRunning = false;
        this.detectedTokens = new Set();
        this.restartAttempts = 0;
        this.maxRestartAttempts = 5;
        this.startTime = Date.now(); // زمان شروع مانیتورینگ
    }
    async startLogMonitoring() {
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
            this.solanaLogsProcess = (0, child_process_1.spawn)('solana', [
                'logs',
                PUMP_FUN_PROGRAM_ID,
                '--commitment',
                'confirmed'
            ]);
            // گوش دادن به خروجی stdout
            this.solanaLogsProcess.stdout?.on('data', (data) => {
                this.processLogData(data.toString());
            });
            // گوش دادن به خطاها
            this.solanaLogsProcess.stderr?.on('data', (data) => {
                console.error('❌ Solana logs stderr:', data.toString().trim());
            });
            // مدیریت بسته شدن پروسه
            this.solanaLogsProcess.on('exit', (code) => {
                console.log(`🔄 Solana logs process exited with code: ${code}`);
                this.solanaLogsProcess = null;
                if (this.isRunning && this.restartAttempts < this.maxRestartAttempts) {
                    this.restartAttempts++;
                    console.log(`🔄 Attempting restart ${this.restartAttempts}/${this.maxRestartAttempts}...`);
                    setTimeout(() => this.startLogMonitoring(), 2000);
                }
                else {
                    this.isRunning = false;
                }
            });
            // مدیریت خطاها
            this.solanaLogsProcess.on('error', (error) => {
                console.error('❌ Failed to start solana logs process:', error.message);
                this.isRunning = false;
                this.solanaLogsProcess = null;
            });
            console.log('✅ Real-time CLI logs monitoring started');
            console.log('👀 Watching for Pump.fun token creation operations...');
        }
        catch (error) {
            console.error('❌ Error starting log monitoring:', error);
            this.isRunning = false;
            this.solanaLogsProcess = null;
        }
    }
    processLogData(data) {
        try {
            // تقسیم داده‌ها به خطوط جداگانه
            const lines = data.split('\n');
            for (const line of lines) {
                if (line.trim()) {
                    this.analyzeLogLine(line.trim());
                }
            }
        }
        catch (error) {
            // Silently skip malformed data
        }
    }
    analyzeLogLine(line) {
        try {
            // جستجو برای الگوی ایجاد توکن در Pump.fun
            if (this.isTokenCreationLog(line)) {
                this.extractTokenFromLine(line);
            }
        }
        catch (error) {
            // Silently skip malformed logs
        }
    }
    isTokenCreationLog(line) {
        // الگوهای کلیدی مربوط به ایجاد توکن در Pump.fun
        return line.includes('Program log: Instruction: Create') ||
            line.includes('Program log: Instruction: InitializeMint') ||
            line.includes('CreateMetadataAccountV3') ||
            line.includes('mint') ||
            line.includes('Mint') ||
            line.includes('Initialize');
    }
    extractTokenFromLine(line) {
        try {
            // استخراج آدرس توکن از خط لاگ
            const tokenAddress = this.extractTokenAddress(line);
            if (tokenAddress && !this.detectedTokens.has(tokenAddress)) {
                this.detectedTokens.add(tokenAddress);
                const tokenInfo = {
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
        }
        catch (error) {
            // Skip extraction errors
        }
    }
    extractTokenAddress(line) {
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
        }
        catch (error) {
            return null;
        }
    }
    isValidSolanaAddress(address) {
        // Simple validation - Solana addresses are base58 and 32-44 characters
        const base58Regex = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
        return base58Regex.test(address);
    }
    extractTransactionSignature(line) {
        try {
            // جستجو برای transaction signature در خط
            const sigPattern = /([A-Za-z0-9]{64,88})/g;
            const matches = line.match(sigPattern);
            if (matches) {
                // احتمالاً اولین match طولانی transaction signature است
                return matches.find(match => match.length >= 64) || null;
            }
            return null;
        }
        catch (error) {
            return null;
        }
    }
    determineLogType(line) {
        if (line.toLowerCase().includes('mint2'))
            return 'mint2';
        if (line.toLowerCase().includes('mint'))
            return 'mint';
        return 'create';
    }
    async stopLogMonitoring() {
        console.log('🛑 Stopping log monitoring...');
        this.isRunning = false;
        if (this.solanaLogsProcess) {
            this.solanaLogsProcess.kill('SIGTERM');
            this.solanaLogsProcess = null;
        }
        console.log('✅ Log monitoring stopped');
    }
    isMonitoringActive() {
        return this.isRunning && this.solanaLogsProcess !== null;
    }
    getDetectedTokensCount() {
        return this.detectedTokens.size;
    }
    clearDetectedTokens() {
        this.detectedTokens.clear();
        console.log('🗑️ Detected tokens cache cleared');
    }
}
exports.EnhancedTokenDetector = EnhancedTokenDetector;
//# sourceMappingURL=enhanced-detector.js.map