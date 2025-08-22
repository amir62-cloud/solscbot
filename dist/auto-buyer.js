"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AutoBuyer = void 0;
const web3_js_1 = require("@solana/web3.js");
const spl_token_1 = require("@solana/spl-token");
const bn_js_1 = __importDefault(require("bn.js"));
const pumpfun_1 = require("./platforms/pumpfun");
const config_1 = require("./config");
/**
 * 🚀 Automatic Token Buyer - Chainstack Style
 *
 * This class automatically executes buy orders immediately after token detection
 * with proper risk management, slippage protection, and retry logic.
 */
class AutoBuyer {
    constructor(connection, wallet, config, priorityFeeManager) {
        this.connection = connection;
        this.wallet = wallet;
        this.config = config;
        this.curveManager = new pumpfun_1.PumpFunCurveManager(connection);
        this.priorityFeeManager = priorityFeeManager;
        console.log(`🤖 AutoBuyer initialized:`);
        console.log(`   💰 Buy Amount: ${config.buyAmountSol} SOL`);
        console.log(`   📊 Max Slippage: ${(config.maxSlippage * 100).toFixed(1)}%`);
        console.log(`   🔄 Max Retries: ${config.maxRetries}`);
        console.log(`   ⏱️ Stabilization: ${config.stabilizationDelay}ms`);
        console.log(`   🚀 Priority Fee: ${config.usePriorityFee ? 'Enabled' : 'Disabled'}`);
    }
    /**
     * Main entry point: Execute automatic buy for detected token
     * @param tokenInfo Token information from detection
     * @returns Auto-buy result
     */
    async executeBuy(tokenInfo) {
        const startTime = Date.now();
        try {
            console.log(`🎯 AUTO-BUY TRIGGERED for ${tokenInfo.mint.toString()}`);
            // 1. Wait for stabilization if configured
            if (this.config.stabilizationDelay > 0) {
                console.log(`⏳ Waiting ${this.config.stabilizationDelay}ms for market stabilization...`);
                await this.sleep(this.config.stabilizationDelay);
            }
            // 2. Pre-flight checks
            const preflightResult = await this.preflightChecks(tokenInfo);
            if (!preflightResult.passed) {
                return {
                    success: false,
                    error: preflightResult.reason,
                    executionTimeMs: Date.now() - startTime
                };
            }
            // 3. Execute buy with retries
            let lastError;
            for (let attempt = 1; attempt <= this.config.maxRetries; attempt++) {
                try {
                    console.log(`🔄 Buy attempt ${attempt}/${this.config.maxRetries}`);
                    const result = await this.executeSingleBuy(tokenInfo);
                    return {
                        success: true,
                        signature: result.signature,
                        tokensReceived: result.tokensReceived,
                        executionTimeMs: Date.now() - startTime,
                        finalPrice: result.finalPrice,
                        slippageActual: result.slippageActual
                    };
                }
                catch (error) {
                    lastError = error;
                    console.error(`❌ Attempt ${attempt} failed:`, error);
                    if (attempt < this.config.maxRetries) {
                        const waitTime = Math.min(1000 * Math.pow(2, attempt - 1), 5000); // Exponential backoff, max 5s
                        console.log(`⏱️ Retrying in ${waitTime}ms...`);
                        await this.sleep(waitTime);
                    }
                }
            }
            // All attempts failed
            return {
                success: false,
                error: `All ${this.config.maxRetries} attempts failed. Last error: ${lastError}`,
                executionTimeMs: Date.now() - startTime
            };
        }
        catch (error) {
            console.error('💥 Fatal error in auto-buy:', error);
            return {
                success: false,
                error: `Fatal error: ${error}`,
                executionTimeMs: Date.now() - startTime
            };
        }
    }
    /**
     * Pre-flight checks before buying
     */
    async preflightChecks(tokenInfo) {
        try {
            // Check if curve exists and get state
            const curveState = await this.curveManager.getBondingCurveState(tokenInfo.bondingCurve);
            if (!curveState) {
                return { passed: false, reason: 'Bonding curve not found or invalid' };
            }
            // Check if curve is complete
            if (this.curveManager.isCurveComplete(curveState)) {
                return { passed: false, reason: 'Bonding curve already completed (migrated to Raydium)' };
            }
            // Check minimum liquidity
            if (this.config.minLiquidity) {
                const realSolReserves = curveState.realSolReserves.toNumber() / 1e9; // Convert to SOL
                if (realSolReserves < this.config.minLiquidity) {
                    return {
                        passed: false,
                        reason: `Insufficient liquidity: ${realSolReserves.toFixed(4)} SOL < ${this.config.minLiquidity} SOL`
                    };
                }
            }
            // Check maximum market cap
            if (this.config.maxMarketCap) {
                const price = this.curveManager.calculatePrice(curveState);
                const marketCap = price * (curveState.tokenTotalSupply.toNumber() / 1e6); // Assuming 6 decimals
                if (marketCap > this.config.maxMarketCap) {
                    return {
                        passed: false,
                        reason: `Market cap too high: ${marketCap.toFixed(4)} SOL > ${this.config.maxMarketCap} SOL`
                    };
                }
            }
            // Check wallet balance
            const walletBalance = await this.connection.getBalance(this.wallet.publicKey);
            const requiredBalance = (this.config.buyAmountSol * 1.1) * 1e9; // 10% buffer for fees
            if (walletBalance < requiredBalance) {
                return {
                    passed: false,
                    reason: `Insufficient wallet balance: ${(walletBalance / 1e9).toFixed(4)} SOL < ${(requiredBalance / 1e9).toFixed(4)} SOL`
                };
            }
            console.log(`✅ Pre-flight checks passed:`);
            console.log(`   📊 Curve Progress: ${this.curveManager.getCurveProgress(curveState).toFixed(2)}%`);
            console.log(`   💰 Current Price: ${this.curveManager.calculatePrice(curveState).toFixed(8)} SOL`);
            console.log(`   💧 Real SOL Reserves: ${(curveState.realSolReserves.toNumber() / 1e9).toFixed(4)} SOL`);
            return { passed: true };
        }
        catch (error) {
            return { passed: false, reason: `Pre-flight check failed: ${error}` };
        }
    }
    /**
     * Execute single buy attempt
     */
    async executeSingleBuy(tokenInfo) {
        // 1. Get all required addresses
        const addresses = await pumpfun_1.PumpFunAddressProvider.getRequiredAddressesForBuy(tokenInfo.mint, this.wallet.publicKey);
        // 2. Get current curve state for calculations
        const curveState = await this.curveManager.getBondingCurveState(addresses.bondingCurve);
        if (!curveState) {
            throw new Error('Unable to fetch curve state');
        }
        // 3. Calculate amounts
        const buyAmountLamports = new bn_js_1.default(this.config.buyAmountSol * 1e9);
        const maxSolCost = buyAmountLamports.mul(new bn_js_1.default(Math.floor((1 + this.config.maxSlippage) * 1000))).div(new bn_js_1.default(1000));
        // Calculate expected tokens
        const expectedTokens = this.curveManager.calculateTokensOut(curveState, buyAmountLamports);
        const preBuyPrice = this.curveManager.calculatePrice(curveState);
        console.log(`📋 Trade Details:`);
        console.log(`   💰 Buy Amount: ${this.config.buyAmountSol} SOL`);
        console.log(`   🎯 Expected Tokens: ${(expectedTokens.toNumber() / 1e6).toFixed(6)}`);
        console.log(`   💲 Pre-buy Price: ${preBuyPrice.toFixed(8)} SOL`);
        console.log(`   🛡️ Max SOL Cost: ${(maxSolCost.toNumber() / 1e9).toFixed(6)} SOL`);
        // 4. Build transaction
        const instructions = [];
        // Check if user token account exists, create if not
        const userTokenAccountInfo = await this.connection.getAccountInfo(addresses.userTokenAccount);
        if (!userTokenAccountInfo) {
            const createAtaIx = (0, spl_token_1.createAssociatedTokenAccountInstruction)(this.wallet.publicKey, // payer
            addresses.userTokenAccount, // ata
            this.wallet.publicKey, // owner
            addresses.mint // mint
            );
            instructions.push(createAtaIx);
            console.log(`📝 Adding create ATA instruction`);
        }
        // Add priority fee if enabled
        if (this.config.usePriorityFee && this.priorityFeeManager) {
            const priorityFee = await this.priorityFeeManager.calculatePriorityFee([
                addresses.bondingCurve,
                addresses.mint
            ]);
            if (priorityFee) {
                // Note: Priority fee logic would go here
                // This would require additional Solana transaction modifiers
                console.log(`🚀 Priority fee: ${priorityFee} microlamports`);
            }
        }
        // Build buy instruction
        const buyIx = pumpfun_1.PumpFunInstructionBuilder.createBuyInstruction({
            mint: addresses.mint,
            bondingCurve: addresses.bondingCurve,
            associatedBondingCurve: addresses.associatedBondingCurve,
            userTokenAccount: addresses.userTokenAccount,
            buyer: addresses.buyer,
            global: addresses.global,
            amount: buyAmountLamports,
            maxSolCost: maxSolCost
        });
        instructions.push(buyIx);
        // 5. Create and send transaction
        const transaction = new web3_js_1.Transaction().add(...instructions);
        const { blockhash } = await this.connection.getLatestBlockhash('confirmed');
        transaction.recentBlockhash = blockhash;
        transaction.feePayer = this.wallet.publicKey;
        // Sign and send
        transaction.sign(this.wallet);
        const signature = await this.connection.sendRawTransaction(transaction.serialize(), {
            skipPreflight: false,
            preflightCommitment: 'confirmed'
        });
        console.log(`🚀 Transaction sent: ${signature}`);
        // 6. Confirm transaction
        const confirmation = await this.connection.confirmTransaction(signature, 'confirmed');
        if (confirmation.value.err) {
            throw new Error(`Transaction failed: ${JSON.stringify(confirmation.value.err)}`);
        }
        console.log(`✅ AUTO-BUY SUCCESS: ${signature}`);
        // 7. Calculate actual results
        const tokensReceived = expectedTokens; // Simplified - in reality, parse transaction logs
        const actualSlippage = 0; // Would calculate from actual execution
        return {
            signature,
            tokensReceived,
            finalPrice: preBuyPrice, // Simplified
            slippageActual: actualSlippage
        };
    }
    /**
     * Utility: Sleep for given milliseconds
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    /**
     * Get default auto-buy configuration
     */
    static getDefaultConfig() {
        return {
            buyAmountSol: config_1.CONFIG.BASE_POSITION_SIZE,
            maxSlippage: config_1.CONFIG.MAX_SLIPPAGE,
            maxRetries: config_1.CONFIG.MAX_RETRIES,
            stabilizationDelay: 2000, // 2 seconds
            usePriorityFee: config_1.CONFIG.PRIORITY_FEES.ENABLE_DYNAMIC,
            minLiquidity: 1.0, // 1 SOL minimum
            maxMarketCap: 100.0 // 100 SOL maximum
        };
    }
    /**
     * Create auto-buyer with default configuration
     */
    static createDefault(connection, wallet, priorityFeeManager) {
        return new AutoBuyer(connection, wallet, AutoBuyer.getDefaultConfig(), priorityFeeManager);
    }
}
exports.AutoBuyer = AutoBuyer;
//# sourceMappingURL=auto-buyer.js.map