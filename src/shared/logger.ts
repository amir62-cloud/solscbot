// Centralized logging service
import { ILogger } from '../types/index';

enum LogLevel {
    DEBUG = 0,
    INFO = 1,
    WARN = 2,
    ERROR = 3
}

class Logger implements ILogger {
    private currentLevel: LogLevel = LogLevel.INFO;

    setLevel(level: 'debug' | 'info' | 'warn' | 'error'): void {
        this.currentLevel = LogLevel[level.toUpperCase() as keyof typeof LogLevel];
    }

    debug(message: string, meta?: any): void {
        if (this.currentLevel <= LogLevel.DEBUG) {
            this.log('DEBUG', message, meta, '🔍');
        }
    }

    info(message: string, meta?: any): void {
        if (this.currentLevel <= LogLevel.INFO) {
            this.log('INFO', message, meta, '📋');
        }
    }

    warn(message: string, meta?: any): void {
        if (this.currentLevel <= LogLevel.WARN) {
            this.log('WARN', message, meta, '⚠️');
        }
    }

    error(message: string, meta?: any): void {
        if (this.currentLevel <= LogLevel.ERROR) {
            this.log('ERROR', message, meta, '❌');
        }
    }

    private log(level: string, message: string, meta?: any, emoji?: string): void {
        const timestamp = new Date().toISOString();
        const prefix = `${emoji} [${timestamp}] ${level}:`;
        
        if (meta) {
            console.log(`${prefix} ${message}`, meta);
        } else {
            console.log(`${prefix} ${message}`);
        }
    }

    // Trading specific logging methods
    tradeStarted(tokenAddress: string, amount: number): void {
        this.info(`🚀 Trade started`, { tokenAddress, amount });
    }

    tradeCompleted(tokenAddress: string, profit: number, signature: string): void {
        this.info(`✅ Trade completed`, { tokenAddress, profit, signature });
    }

    tradeFailed(tokenAddress: string, error: string): void {
        this.error(`💥 Trade failed`, { tokenAddress, error });
    }

    rpcStatus(isConnected: boolean, endpoint?: string): void {
        if (isConnected) {
            this.info(`🟢 RPC connected`, { endpoint });
        } else {
            this.warn(`🔴 RPC disconnected`, { endpoint });
        }
    }

    positionUpdate(positionId: string, state: string, meta?: any): void {
        this.debug(`📊 Position update`, { positionId, state, ...meta });
    }
}

// Export singleton instance
export const logger = new Logger();

// Set log level from environment
const logLevel = process.env.LOG_LEVEL?.toLowerCase() as 'debug' | 'info' | 'warn' | 'error';
if (logLevel) {
    logger.setLevel(logLevel);
}
