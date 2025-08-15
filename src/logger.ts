interface TradeLog {
    type: 'entry' | 'exit';
    tokenMint: string;
    price: number;
    quantity: number;
    timestamp: number;
    orderId: string;
    pnl?: number;
    exitReason?: 'take_profit' | 'stop_loss';
}

interface LogLevel {
    INFO: 'INFO';
    WARN: 'WARN'; 
    ERROR: 'ERROR';
    DEBUG: 'DEBUG';
    TRACE: 'TRACE';
}

export class Logger {
    private logFile: string = 'trades.log';
    private logLevel: keyof LogLevel = 'INFO';
    private enableFileLogging: boolean = false;

    constructor(logLevel: keyof LogLevel = 'INFO', enableFileLogging: boolean = false) {
        this.logLevel = logLevel;
        this.enableFileLogging = enableFileLogging;
    }

    private formatMessage(level: string, message: string, data?: any): string {
        const timestamp = new Date().toISOString();
        const dataStr = data ? ` | Data: ${JSON.stringify(data)}` : '';
        return `[${timestamp}] [${level}] ${message}${dataStr}`;
    }

    private shouldLog(level: keyof LogLevel): boolean {
        const levels: Record<keyof LogLevel, number> = {
            TRACE: 0,
            DEBUG: 1,
            INFO: 2,
            WARN: 3,
            ERROR: 4
        };
        
        return levels[level] >= levels[this.logLevel];
    }

    trace(message: string, data?: any): void {
        if (!this.shouldLog('TRACE')) return;
        const formatted = this.formatMessage('TRACE', message, data);
        console.log(formatted);
        this.writeToFile(formatted);
    }

    debug(message: string, data?: any): void {
        if (!this.shouldLog('DEBUG')) return;
        const formatted = this.formatMessage('DEBUG', message, data);
        console.log(formatted);
        this.writeToFile(formatted);
    }

    info(message: string, data?: any): void {
        if (!this.shouldLog('INFO')) return;
        const formatted = this.formatMessage('INFO', message, data);
        console.log(formatted);
        this.writeToFile(formatted);
    }

    warn(message: string, data?: any): void {
        if (!this.shouldLog('WARN')) return;
        const formatted = this.formatMessage('WARN', message, data);
        console.warn(formatted);
        this.writeToFile(formatted);
    }

    error(message: string, data?: any): void {
        if (!this.shouldLog('ERROR')) return;
        const formatted = this.formatMessage('ERROR', message, data);
        console.error(formatted);
        this.writeToFile(formatted);
    }

    logTrade(trade: TradeLog): void {
        const formatted = this.formatMessage('TRADE', 'Trade executed', trade);
        console.log(formatted);
        this.writeToFile(formatted);
    }

    private writeToFile(message: string): void {
        if (!this.enableFileLogging) return;
        
        // در محیط واقعی، اینجا به فایل می‌نویسیم
        // برای اکنون فقط در console نمایش می‌دهیم
        // fs.appendFileSync(this.logFile, message + '\n');
    }

    setLogLevel(level: keyof LogLevel): void {
        this.logLevel = level;
    }

    enableFileOutput(enabled: boolean): void {
        this.enableFileLogging = enabled;
    }
}

// Export default instance
export const logger = new Logger('INFO', false);
