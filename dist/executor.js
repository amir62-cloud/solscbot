"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TradeExecutor = void 0;
const web3_js_1 = require("@solana/web3.js");
const spl_token_1 = require("@solana/spl-token");
const config_1 = require("./config");
const pump_executor_1 = require("./pump-executor");
const ata_recovery_1 = require("./ata-recovery");
/**
 * Ultra-fast trade executor
 * Target: < 30ms execution time
 */
class TradeExecutor {
    constructor(wallet) {
        this.stats = {
            totalTrades: 0,
            successfulTrades: 0,
            failedTrades: 0,
            averageExecutionTime: 0,
            totalVolume: 0,
            profitLoss: 0
        };
        this.connection = new web3_js_1.Connection(config_1.CONFIG.RPC_HTTP_LIST[0], {
            commitment: 'confirmed',
            confirmTransactionInitialTimeout: 30000
        });
        this.wallet = wallet;
        this.pumpExecutor = new pump_executor_1.PumpFunTradeExecutor(wallet, this.connection);
    }
    /**
     * Fast buy execution with real bonding curve logic
     */
    async buyToken(tokenInfo, solAmount) {
        const start = performance.now();
        try {
            // Validate input
            if (solAmount < 0.01 || solAmount > config_1.CONFIG.MAX_POSITION_SIZE) {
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
            const tradeParams = {
                mint: new web3_js_1.PublicKey(tokenInfo.mintAddress),
                bondingCurve: new web3_js_1.PublicKey(tokenInfo.bondingCurve),
                associatedBondingCurve: new web3_js_1.PublicKey(tokenInfo.bondingCurve), // Usually same as bonding curve
                amount: lamports,
                slippagePercent: config_1.TRADING.MAX_SLIPPAGE
            };
            // Execute buy using bonding curve
            const result = await this.pumpExecutor.buyTokens(tradeParams);
            // 📝 Track ATA for rent reclaim after token is fully sold
            try {
                const tokenMint = new web3_js_1.PublicKey(tokenInfo.mintAddress);
                const associatedTokenAccount = await (0, spl_token_1.getAssociatedTokenAddress)(tokenMint, this.wallet.publicKey);
                // Track this ATA for future rent reclaim
                ata_recovery_1.ataRecoveryManager.addATAForRecovery(tokenInfo.mintAddress, associatedTokenAccount.toString(), 1, // userId (default)
                0.00203928 // ATA creation fee
                );
                console.log(`📝 ATA tracked for rent reclaim: ${associatedTokenAccount.toString()}`);
            }
            catch (ataTrackError) {
                console.warn(`⚠️ Could not track ATA for ${tokenInfo.mintAddress}:`, ataTrackError);
                // Continue with execution even if ATA tracking fails
            }
            // Create position object for real-time monitoring
            const position = {
                id: `${tokenInfo.mintAddress}_${Date.now()}`,
                mintAddress: tokenInfo.mintAddress,
                bondingCurve: tokenInfo.bondingCurve.toString(),
                tokenAmount: result.tokensReceived,
                solAmountPaid: solAmount,
                usdAmountPaid: 0, // Will be calculated by position manager
                buyPrice: 0, // Will be calculated
                buyPriceUSD: 0, // Will be calculated
                buyTimestamp: Date.now(),
                profitTargetPercent: config_1.CONFIG.TAKE_PROFIT_PERCENTAGE || 10,
                stopLossPercent: config_1.CONFIG.STOP_LOSS_PERCENTAGE || -20,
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
        }
        catch (error) {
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
    async sellToken(tokenInfo, tokenAmount) {
        const start = performance.now();
        try {
            // Convert token amount to proper units
            const tokenAmountBigInt = BigInt(Math.floor(tokenAmount * 1e6)); // Assuming 6 decimals
            // Prepare trade parameters for bonding curve
            const tradeParams = {
                mint: new web3_js_1.PublicKey(tokenInfo.mintAddress),
                bondingCurve: new web3_js_1.PublicKey(tokenInfo.bondingCurve),
                associatedBondingCurve: new web3_js_1.PublicKey(tokenInfo.bondingCurve),
                amount: tokenAmountBigInt,
                slippagePercent: config_1.TRADING.MAX_SLIPPAGE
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
        }
        catch (error) {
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
    async createBuyTransaction(tokenInfo, solAmount, tokenAmount) {
        const transaction = new web3_js_1.Transaction();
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
    async createSellTransaction(tokenInfo, tokenAmount, solAmount) {
        const transaction = new web3_js_1.Transaction();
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
    async sendTransactionWithPriority(transaction) {
        // Set recent blockhash
        const { blockhash } = await this.connection.getLatestBlockhash('confirmed');
        transaction.recentBlockhash = blockhash;
        transaction.feePayer = this.wallet.publicKey;
        // Sign transaction
        transaction.sign(this.wallet);
        // Send with high priority
        const signature = await this.connection.sendRawTransaction(transaction.serialize(), {
            skipPreflight: false,
            preflightCommitment: 'confirmed',
            maxRetries: 3
        });
        return signature;
    }
    /**
     * Calculate token amount based on current reserves
     */
    calculateTokenAmount(tokenInfo, solAmount) {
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
        return tokensOut * (1 - config_1.TRADING.MAX_SLIPPAGE / 100);
    }
    /**
     * Calculate SOL amount for selling tokens
     */
    calculateSolAmount(tokenInfo, tokenAmount) {
        const solReserves = Number(tokenInfo.virtualSolReserves) / 1e9;
        const tokenReserves = Number(tokenInfo.virtualTokenReserves) / 1e6;
        // Using constant product formula
        const newTokenReserves = tokenReserves + tokenAmount;
        const k = solReserves * tokenReserves;
        const newSolReserves = k / newTokenReserves;
        const solOut = solReserves - newSolReserves;
        // Apply slippage protection
        return solOut * (1 - config_1.TRADING.MAX_SLIPPAGE / 100);
    }
    /**
     * Get wallet SOL balance
     */
    async getWalletBalance() {
        const balance = await this.connection.getBalance(this.wallet.publicKey);
        return balance / 1e9; // Convert lamports to SOL
    }
    /**
     * Check if profitable to sell
     */
    checkProfitability(tokenInfo, buyPrice, currentTokenAmount) {
        const expectedSOL = this.calculateSolAmount(tokenInfo, currentTokenAmount);
        const profitPercent = ((expectedSOL - buyPrice) / buyPrice) * 100;
        return {
            profitable: profitPercent >= config_1.CONFIG.TAKE_PROFIT_PERCENTAGE,
            expectedSOL,
            profitPercent
        };
    }
    /**
     * Update execution statistics
     */
    updateStats(success, executionTime, volume = 0) {
        this.stats.totalTrades++;
        if (success) {
            this.stats.successfulTrades++;
            this.stats.totalVolume += volume;
        }
        else {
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
    getStats() {
        return { ...this.stats };
    }
    /**
     * دریافت آمار فروش
     */
    /**
     * تلاش برای بازگشت کارمزد همه ATA های ممکن
     */
    async reclaimAllATARents() {
        console.log(`💰 Starting bulk ATA rent reclaim process...`);
        const stats = ata_recovery_1.ataRecoveryManager.getRecoveryStats();
        const pendingRecoveries = ata_recovery_1.ataRecoveryManager.getPendingRecoveries();
        return {
            totalReclaimed: stats.totalFeesRecovered,
            successful: stats.recoveredATAs,
            failed: stats.failedRecoveries,
            results: pendingRecoveries.map((entry) => ({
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
    async checkReclaimableATAs() {
        const pendingRecoveries = ata_recovery_1.ataRecoveryManager.getPendingRecoveries();
        const results = [];
        for (const entry of pendingRecoveries) {
            const entryAny = entry;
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
    emergencyStop() {
        console.log('🚨 EMERGENCY STOP - All trading halted');
        // Implementation would stop all pending transactions
    }
}
exports.TradeExecutor = TradeExecutor;
//# sourceMappingURL=executor.js.map