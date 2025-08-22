/**
 * 📊 Trade Logger - جزئیات کامل معاملات
 *
 * این کلاس تمام جزئیات خرید، فروش و کارمزدها را ثبت می‌کند
 */
export declare class TradeLogger {
    private logFile;
    private startTime;
    constructor();
    private getTimestamp;
    private initializeLog;
    /**
     * ثبت اطلاعات اولیه والت
     */
    logWalletInfo(address: string, balance: number): void;
    /**
     * ثبت تشخیص توکن جدید
     */
    logTokenDetection(tokenInfo: any): void;
    /**
     * ثبت شروع فرآیند خرید
     */
    logBuyStart(tokenAddress: string, amountSol: number): string;
    /**
     * ثبت مرحله‌ای از فرآیند خرید
     */
    logBuyStep(tradeId: string, step: string, details: any, duration?: number): void;
    /**
     * ثبت کارمزدها
     */
    logFees(tradeId: string, transactionFee: number, priorityFee?: number): void;
    /**
     * ثبت نتیجه نهایی خرید
     */
    logBuyResult(tradeId: string, success: boolean, signature?: string, tokensReceived?: number, finalPrice?: number, slippage?: number, error?: string): void;
    /**
     * ثبت آمار نهایی session
     */
    logSessionSummary(): void;
    /**
     * دریافت آدرس آخرین توکن خریداری شده
     */
    getLastPurchasedToken(): string | null;
    /**
     * دریافت مسیر فایل لاگ
     */
    getLogFilePath(): string;
    private readLog;
    private writeLog;
}
