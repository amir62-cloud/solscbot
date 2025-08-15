import { Keypair } from '@solana/web3.js';
interface TokenCacheEntry {
    bondingCurve: string;
    virtualSolReserves: number;
    virtualTokenReserves: number;
    realSolReserves?: number;
    realTokenReserves?: number;
    price?: number;
    lastUpdate?: number;
}
export interface TradeResult {
    success: boolean;
    signature?: string;
    error?: string;
    executionTime: number;
    tokenAmount?: number;
    solAmount?: number;
}
export interface ExecutionStats {
    totalTrades: number;
    successfulTrades: number;
    failedTrades: number;
    averageExecutionTime: number;
    totalVolume: number;
    profitLoss: number;
}
/**
 * Ultra-fast trade executor
 * Target: < 30ms execution time
 */
export declare class TradeExecutor {
    private connection;
    private wallet;
    private pumpExecutor;
    private stats;
    constructor(wallet: Keypair);
    /**
     * Fast buy execution with real bonding curve logic
     */
    buyToken(tokenInfo: TokenCacheEntry & {
        mintAddress: string;
    }, solAmount: number): Promise<TradeResult>;
    /**
     * Fast sell execution with real bonding curve logic
     */
    sellToken(tokenInfo: TokenCacheEntry & {
        mintAddress: string;
    }, tokenAmount: number): Promise<TradeResult>;
    /**
     * Create optimized buy transaction
     */
    private createBuyTransaction;
    /**
     * Create optimized sell transaction
     */
    private createSellTransaction;
    /**
     * Send transaction with priority fee for faster execution
     */
    private sendTransactionWithPriority;
    /**
     * Calculate token amount based on current reserves
     */
    private calculateTokenAmount;
    /**
     * Calculate SOL amount for selling tokens
     */
    private calculateSolAmount;
    /**
     * Get wallet SOL balance
     */
    private getWalletBalance;
    /**
     * Check if profitable to sell
     */
    checkProfitability(tokenInfo: TokenCacheEntry & {
        mintAddress: string;
    }, buyPrice: number, currentTokenAmount: number): {
        profitable: boolean;
        expectedSOL: number;
        profitPercent: number;
    };
    /**
     * Update execution statistics
     */
    private updateStats;
    /**
     * Get execution statistics
     */
    getStats(): ExecutionStats;
    /**
     * دریافت آمار فروش
     */
    /**
     * تلاش برای بازگشت کارمزد همه ATA های ممکن
     */
    reclaimAllATARents(): Promise<{
        totalReclaimed: number;
        successful: number;
        failed: number;
        results: Array<{
            mintAddress: string;
            success: boolean;
            amount?: number;
            error?: string;
        }>;
    }>;
    /**
     * چک کردن وضعیت ATA های قابل بازگشت
     */
    checkReclaimableATAs(): Promise<Array<{
        mintAddress: string;
        canReclaim: boolean;
        reason?: string;
        tokenBalance?: string;
    }>>;
    /**
     * Emergency stop all trading
     */
    emergencyStop(): void;
}
export {};
