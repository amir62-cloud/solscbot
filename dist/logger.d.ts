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
export declare class Logger {
    private logFile;
    private logLevel;
    private enableFileLogging;
    constructor(logLevel?: keyof LogLevel, enableFileLogging?: boolean);
    private formatMessage;
    private shouldLog;
    trace(message: string, data?: any): void;
    debug(message: string, data?: any): void;
    info(message: string, data?: any): void;
    warn(message: string, data?: any): void;
    error(message: string, data?: any): void;
    logTrade(trade: TradeLog): void;
    private writeToFile;
    setLogLevel(level: keyof LogLevel): void;
    enableFileOutput(enabled: boolean): void;
}
export declare const logger: Logger;
export {};
