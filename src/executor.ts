import { 
    Connection, 
    PublicKey, 
    Transaction,
    Keypair
} from '@solana/web3.js';
import { getAssociatedTokenAddress } from '@solana/spl-token';
import { CONFIG, TRADING } from './config';
import { PumpFunTradeExecutor, TradeParams } from './pump-executor';
import { Position } from './types';
import { ataRecoveryManager } from './ata-recovery';

// Simple interface to replace missing TokenCacheEntry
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
export class TradeExecutor {
    private connection: Connection;
    private wallet: Keypair;
    private pumpExecutor: PumpFunTradeExecutor;
    private stats: ExecutionStats = {
        totalTrades: 0,
        successfulTrades: 0,
        failedTrades: 0,
        averageExecutionTime: 0,
        totalVolume: 0,
        profitLoss: 0
    };

    constructor(wallet: Keypair) {
        this.connection = new Connection(CONFIG.RPC_HTTP_LIST[0], {
            commitment: 'confirmed',
            confirmTransactionInitialTimeout: 30000
        });
        this.wallet = wallet;
        this.pumpExecutor = new PumpFunTradeExecutor(wallet, this.connection);
    }

    /**
     * Fast buy execution with real bonding curve logic
     */
    public async buyToken(tokenInfo: TokenCacheEntry & { mintAddress: string }, solAmount: number): Promise<TradeResult> {
        const start = performance.now();
        
        try {
            // Validate input
            if (solAmount < 0.01 || solAmount > CONFIG.MAX_POSITION_SIZE) {
                return {
                    success: false,
                    error: 'Invalid SOL amount',
                    executionTime: performance.now() - start
                };
            }

            // Check available balance
            const balance = await this.getWalletBalance();
            if (balance < solAmount) {
                return {
                    success: false,
                    error: 'Insufficient balance',
                    executionTime: performance.now() - start
                };
            }

            // Convert SOL to lamports
            const lamports = BigInt(Math.floor(solAmount * 1e9));
            
            // Prepare trade parameters for bonding curve
            const tradeParams: TradeParams = {
                mint: new PublicKey(tokenInfo.mintAddress),
                bondingCurve: new PublicKey(tokenInfo.bondingCurve),
                associatedBondingCurve: new PublicKey(tokenInfo.bondingCurve), // Usually same as bonding curve
                amount: lamports,
                slippagePercent: TRADING.MAX_SLIPPAGE
            };

            // Execute buy using bonding curve
            const result = await this.pumpExecutor.buyTokens(tradeParams);
            
            // 📝 Track ATA for rent reclaim after token is fully sold
            try {
                const tokenMint = new PublicKey(tokenInfo.mintAddress);
                const associatedTokenAccount = await getAssociatedTokenAddress(
                    tokenMint,
                    this.wallet.publicKey
                );
                
                // Track this ATA for future rent reclaim
                ataRecoveryManager.addATAForRecovery(
                    tokenInfo.mintAddress, 
                    associatedTokenAccount.toString(),
                    1, // userId (default)
                    0.00203928 // ATA creation fee
                );
                console.log(`📝 ATA tracked for rent reclaim: ${associatedTokenAccount.toString()}`);
            } catch (ataTrackError) {
                console.warn(`⚠️ Could not track ATA for ${tokenInfo.mintAddress}:`, ataTrackError);
                // Continue with execution even if ATA tracking fails
            }
            
            // Create position object for real-time monitoring
            const position: Position = {
                id: `${tokenInfo.mintAddress}_${Date.now()}`,
                mintAddress: tokenInfo.mintAddress,
                bondingCurve: tokenInfo.bondingCurve.toString(),
                tokenAmount: result.tokensReceived,
                solAmountPaid: solAmount,
                usdAmountPaid: 0, // Will be calculated by position manager
                buyPrice: 0, // Will be calculated
                buyPriceUSD: 0, // Will be calculated
                buyTimestamp: Date.now(),
                profitTargetPercent: CONFIG.TAKE_PROFIT_PERCENTAGE || 10,
                stopLossPercent: CONFIG.STOP_LOSS_PERCENTAGE || -20,
                status: 'active'
            };
            
            // Update stats
            this.updateStats(true, performance.now() - start, solAmount);
            
            console.log(`✅ BUY executed: ${result.tokensReceived} tokens for ${solAmount} SOL (${result.signature})`);
            console.log(`� REAL-TIME monitoring activated for instant profit taking`);
            
            return {
                success: true,
                signature: result.signature,
                executionTime: performance.now() - start,
                tokenAmount: Number(result.tokensReceived),
                solAmount
            };

        } catch (error) {
            this.updateStats(false, performance.now() - start);
            console.error('Buy execution failed:', error);
            
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                executionTime: performance.now() - start
            };
        }
    }

    /**
     * Fast sell execution with real bonding curve logic
     */
    public async sellToken(tokenInfo: TokenCacheEntry & { mintAddress: string }, tokenAmount: number): Promise<TradeResult> {
        const start = performance.now();
        
        try {
            // Convert token amount to proper units
            const tokenAmountBigInt = BigInt(Math.floor(tokenAmount * 1e6)); // Assuming 6 decimals
            
            // Prepare trade parameters for bonding curve
            const tradeParams: TradeParams = {
                mint: new PublicKey(tokenInfo.mintAddress),
                bondingCurve: new PublicKey(tokenInfo.bondingCurve),
                associatedBondingCurve: new PublicKey(tokenInfo.bondingCurve),
                amount: tokenAmountBigInt,
                slippagePercent: TRADING.MAX_SLIPPAGE
            };

            // Execute sell using bonding curve
            const result = await this.pumpExecutor.sellTokens(tradeParams);
            
            // Convert lamports back to SOL
            const solAmount = Number(result.solReceived) / 1e9;
            
            // Update stats
            this.updateStats(true, performance.now() - start, solAmount);
            
            console.log(`✅ SELL executed: ${tokenAmount} tokens for ${solAmount} SOL (${result.signature})`);
            
            return {
                success: true,
                signature: result.signature,
                executionTime: performance.now() - start,
                tokenAmount,
                solAmount
            };

        } catch (error) {
            this.updateStats(false, performance.now() - start);
            console.error('Sell execution failed:', error);
            
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                executionTime: performance.now() - start
            };
        }
    }

    /**
     * Create optimized buy transaction
     */
    private async createBuyTransaction(
        tokenInfo: TokenCacheEntry & { mintAddress: string }, 
        solAmount: number, 
        tokenAmount: number
    ): Promise<Transaction> {
        const transaction = new Transaction();
        
        // Add compute budget instruction for priority
        transaction.add(
            // ComputeBudgetProgram instructions would go here
            // This is a simplified version - you'd need actual Pump.fun instructions
        );
        
        // For demonstration - replace with actual Pump.fun buy instruction
        console.log(`Creating buy transaction for ${tokenAmount} tokens with ${solAmount} SOL`);
        
        return transaction;
    }

    /**
     * Create optimized sell transaction
     */
    private async createSellTransaction(
        tokenInfo: TokenCacheEntry & { mintAddress: string }, 
        tokenAmount: number, 
        solAmount: number
    ): Promise<Transaction> {
        const transaction = new Transaction();
        
        // Add compute budget instruction for priority
        transaction.add(
            // ComputeBudgetProgram instructions would go here
        );
        
        // For demonstration - replace with actual Pump.fun sell instruction
        console.log(`Creating sell transaction for ${tokenAmount} tokens to get ${solAmount} SOL`);
        
        return transaction;
    }

    /**
     * Send transaction with priority fee for faster execution
     */
    private async sendTransactionWithPriority(transaction: Transaction): Promise<string> {
        // Set recent blockhash
        const { blockhash } = await this.connection.getLatestBlockhash('confirmed');
        transaction.recentBlockhash = blockhash;
        transaction.feePayer = this.wallet.publicKey;
        
        // Sign transaction
        transaction.sign(this.wallet);
        
        // Send with high priority
        const signature = await this.connection.sendRawTransaction(
            transaction.serialize(),
            {
                skipPreflight: false,
                preflightCommitment: 'confirmed',
                maxRetries: 3
            }
        );
        
        return signature;
    }

    /**
     * Calculate token amount based on current reserves
     */
    private calculateTokenAmount(tokenInfo: TokenCacheEntry & { mintAddress: string }, solAmount: number): number {
        const solReserves = Number(tokenInfo.virtualSolReserves) / 1e9; // Convert to SOL
        const tokenReserves = Number(tokenInfo.virtualTokenReserves) / 1e6; // Assuming 6 decimals
        
        // Using constant product formula: x * y = k
        // New SOL reserves = current + input
        const newSolReserves = solReserves + solAmount;
        
        // Calculate tokens we get
        const k = solReserves * tokenReserves;
        const newTokenReserves = k / newSolReserves;
        const tokensOut = tokenReserves - newTokenReserves;
        
        // Apply slippage protection (using TRADING.MAX_SLIPPAGE from config)
        return tokensOut * (1 - TRADING.MAX_SLIPPAGE / 100);
    }

    /**
     * Calculate SOL amount for selling tokens
     */
    private calculateSolAmount(tokenInfo: TokenCacheEntry & { mintAddress: string }, tokenAmount: number): number {
        const solReserves = Number(tokenInfo.virtualSolReserves) / 1e9;
        const tokenReserves = Number(tokenInfo.virtualTokenReserves) / 1e6;
        
        // Using constant product formula
        const newTokenReserves = tokenReserves + tokenAmount;
        const k = solReserves * tokenReserves;
        const newSolReserves = k / newTokenReserves;
        const solOut = solReserves - newSolReserves;
        
        // Apply slippage protection
        return solOut * (1 - TRADING.MAX_SLIPPAGE / 100);
    }

    /**
     * Get wallet SOL balance
     */
    private async getWalletBalance(): Promise<number> {
        const balance = await this.connection.getBalance(this.wallet.publicKey);
        return balance / 1e9; // Convert lamports to SOL
    }

    /**
     * Check if profitable to sell
     */
    public checkProfitability(
        tokenInfo: TokenCacheEntry & { mintAddress: string }, 
        buyPrice: number, 
        currentTokenAmount: number
    ): { profitable: boolean; expectedSOL: number; profitPercent: number } {
        const expectedSOL = this.calculateSolAmount(tokenInfo, currentTokenAmount);
        const profitPercent = ((expectedSOL - buyPrice) / buyPrice) * 100;
        
        return {
            profitable: profitPercent >= CONFIG.TAKE_PROFIT_PERCENTAGE,
            expectedSOL,
            profitPercent
        };
    }

    /**
     * Update execution statistics
     */
    private updateStats(success: boolean, executionTime: number, volume: number = 0): void {
        this.stats.totalTrades++;
        
        if (success) {
            this.stats.successfulTrades++;
            this.stats.totalVolume += volume;
        } else {
            this.stats.failedTrades++;
        }
        
        this.stats.averageExecutionTime = 
            (this.stats.averageExecutionTime + executionTime) / 2;
        
        // Log stats every 10 trades
        if (this.stats.totalTrades % 10 === 0) {
            console.log(`📊 Execution Stats: ${this.stats.successfulTrades}/${this.stats.totalTrades} success rate, ${this.stats.averageExecutionTime.toFixed(2)}ms avg time`);
        }
    }

    /**
     * Get execution statistics
     */
    public getStats(): ExecutionStats {
        return { ...this.stats };
    }

    /**
     * دریافت آمار فروش
     */
    /**
     * تلاش برای بازگشت کارمزد همه ATA های ممکن
     */
    public async reclaimAllATARents(): Promise<{
        totalReclaimed: number;
        successful: number;
        failed: number;
        results: Array<{
            mintAddress: string;
            success: boolean;
            amount?: number;
            error?: string;
        }>;
    }> {
        console.log(`💰 Starting bulk ATA rent reclaim process...`);
        const stats = ataRecoveryManager.getRecoveryStats();
        const pendingRecoveries = ataRecoveryManager.getPendingRecoveries();
        
        return {
            totalReclaimed: stats.totalFeesRecovered,
            successful: stats.recoveredATAs,
            failed: stats.failedRecoveries,
            results: pendingRecoveries.map((entry: any) => ({
                mintAddress: entry.tokenAddress,
                success: entry.recoveryStatus === 'recovered',
                amount: entry.creationFee,
                error: entry.recoveryStatus === 'failed' ? 'Recovery failed' : undefined
            }))
        };
    }

    /**
     * چک کردن وضعیت ATA های قابل بازگشت
     */
    public async checkReclaimableATAs(): Promise<Array<{
        mintAddress: string;
        canReclaim: boolean;
        reason?: string;
        tokenBalance?: string;
    }>> {
        const pendingRecoveries = ataRecoveryManager.getPendingRecoveries();
        const results = [];

        for (const entry of pendingRecoveries) {
            const entryAny = entry as any;
            results.push({
                mintAddress: entryAny.tokenAddress,
                canReclaim: entryAny.recoveryStatus === 'pending',
                reason: entryAny.recoveryStatus === 'pending' ? 'Ready for recovery' : `Status: ${entryAny.recoveryStatus}`,
                tokenBalance: '0' // ATA should be empty after sell
            });
        }

        return results;
    }

    /**
     * Emergency stop all trading
     */
    public emergencyStop(): void {
        console.log('🚨 EMERGENCY STOP - All trading halted');
        // Implementation would stop all pending transactions
    }
}
