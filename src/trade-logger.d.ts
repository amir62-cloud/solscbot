export declare class TradeLogger {
    private logFile;
    private startTime;
    constructor();
    private getTimestamp;
    private initializeLog;
    logWalletInfo(address: string, balance: number): void;
    logTokenDetection(tokenInfo: any): void;
    logBuyStart(tokenAddress: string, amountSol: number): string;
    logBuyStep(tradeId: string, step: string, details: any, duration?: number): void;
    logFees(tradeId: string, transactionFee: number, priorityFee?: number): void;
    logBuyResult(tradeId: string, success: boolean, signature?: string, tokensReceived?: number, finalPrice?: number, slippage?: number, error?: string): void;
    logSessionSummary(): void;
    getLastPurchasedToken(): string | null;
    getLogFilePath(): string;
    private readLog;
    private writeLog;
}
//# sourceMappingURL=trade-logger.d.ts.map