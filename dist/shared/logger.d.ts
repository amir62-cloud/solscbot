import { ILogger } from '../types/index';
declare class Logger implements ILogger {
    private currentLevel;
    setLevel(level: 'debug' | 'info' | 'warn' | 'error'): void;
    debug(message: string, meta?: any): void;
    info(message: string, meta?: any): void;
    warn(message: string, meta?: any): void;
    error(message: string, meta?: any): void;
    private log;
    tradeStarted(tokenAddress: string, amount: number): void;
    tradeCompleted(tokenAddress: string, profit: number, signature: string): void;
    tradeFailed(tokenAddress: string, error: string): void;
    rpcStatus(isConnected: boolean, endpoint?: string): void;
    positionUpdate(positionId: string, state: string, meta?: any): void;
}
export declare const logger: Logger;
export {};
