"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AutoBuyer = void 0;
const web3_js_1 = require("@solana/web3.js");
const spl_token_1 = require("@solana/spl-token");
const bn_js_1 = __importDefault(require("bn.js"));
const _1 = require("./");
const trade_logger_1 = require("./trade-logger");
const config_1 = require("./config");
/**
 * 🚀 Automatic Token Buyer - Chainstack Style
 *
 * This class automatically executes buy orders immediately after token detection
 * with proper risk management, slippage protection, and retry logic.
 */
class AutoBuyer {
    constructor(connection, wallet, config, priorityFeeManager, tradeLogger) {
        this.connection = connection;
        this.wallet = wallet;
        this.config = config;
        this.curveManager = new _1.PumpFunCurveManager(connection);
        this.priorityFeeManager = priorityFeeManager;
        this.tradeLogger = tradeLogger || new trade_logger_1.TradeLogger();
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
        // Start logging this trade
        const tradeId = this.tradeLogger.logBuyStart(tokenInfo.mint.toString(), this.config.buyAmountSol);
        try {
            console.log(`🎯 AUTO-BUY TRIGGERED for ${tokenInfo.mint.toString()}`);
            this.tradeLogger.logBuyStep(tradeId, 'AUTO_BUY_TRIGGERED', {
                token_mint: tokenInfo.mint.toString(),
                token_name: tokenInfo.name,
                token_symbol: tokenInfo.symbol,
                buy_amount_sol: this.config.buyAmountSol
            });
            // 1. Wait for stabilization if configured
            if (this.config.stabilizationDelay > 0) {
                console.log(`⏳ Waiting ${this.config.stabilizationDelay}ms for market stabilization...`);
                this.tradeLogger.logBuyStep(tradeId, 'STABILIZATION_WAIT', {
                    delay_ms: this.config.stabilizationDelay
                });
                await this.sleep(this.config.stabilizationDelay);
            }
            // 2. Pre-flight checks
            const preflightStart = Date.now();
            const preflightResult = await this.preflightChecks(tokenInfo);
            const preflightDuration = Date.now() - preflightStart;
            this.tradeLogger.logBuyStep(tradeId, 'PREFLIGHT_CHECKS', {
                passed: preflightResult.passed,
                reason: preflightResult.reason || 'All checks passed',
                duration_ms: preflightDuration
            }, preflightDuration);
            if (!preflightResult.passed) {
                this.tradeLogger.logBuyResult(tradeId, false, undefined, undefined, undefined, undefined, preflightResult.reason);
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
                    this.tradeLogger.logBuyStep(tradeId, 'BUY_ATTEMPT', {
                        attempt_number: attempt,
                        max_retries: this.config.maxRetries
                    });
                    const attemptStart = Date.now();
                    const result = await this.executeSingleBuy(tokenInfo, tradeId);
                    const attemptDuration = Date.now() - attemptStart;
                    this.tradeLogger.logBuyStep(tradeId, 'BUY_SUCCESS', {
                        attempt_number: attempt,
                        signature: result.signature,
                        tokens_received: result.tokensReceived.toString(),
                        duration_ms: attemptDuration
                    }, attemptDuration);
                    this.tradeLogger.logBuyResult(tradeId, true, result.signature, result.tokensReceived.toNumber(), result.finalPrice, result.slippageActual);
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
                    this.tradeLogger.logBuyStep(tradeId, 'BUY_ATTEMPT_FAILED', {
                        attempt_number: attempt,
                        error: error.toString()
                    });
                    if (attempt < this.config.maxRetries) {
                        const waitTime = Math.min(1000 * Math.pow(2, attempt - 1), 5000); // Exponential backoff, max 5s
                        console.log(`⏱️ Retrying in ${waitTime}ms...`);
                        this.tradeLogger.logBuyStep(tradeId, 'RETRY_WAIT', {
                            wait_time_ms: waitTime,
                            next_attempt: attempt + 1
                        });
                        await this.sleep(waitTime);
                    }
                }
            }
            // All attempts failed
            const errorMessage = `All ${this.config.maxRetries} attempts failed. Last error: ${lastError}`;
            this.tradeLogger.logBuyResult(tradeId, false, undefined, undefined, undefined, undefined, errorMessage);
            return {
                success: false,
                error: errorMessage,
                executionTimeMs: Date.now() - startTime
            };
        }
        catch (error) {
            console.error('💥 Fatal error in auto-buy:', error);
            const errorMessage = `Fatal error: ${error}`;
            this.tradeLogger.logBuyResult(tradeId, false, undefined, undefined, undefined, undefined, errorMessage);
            return {
                success: false,
                error: errorMessage,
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
    async executeSingleBuy(tokenInfo, tradeId) {
        var _a, _b, _c, _d, _e;
        // 1. Calculate amounts first
        const buyAmountLamports = new bn_js_1.default(this.config.buyAmountSol * 1e9);
        const minTokensExpected = new bn_js_1.default(1); // Will be updated after curve calculations
        // 2. Get all required addresses
        const addressStart = Date.now();
        const addresses = (0, _1.getRequiredAddressesForBuy)(tokenInfo.mint, tokenInfo.creator, this.wallet.publicKey);
        const addressDuration = Date.now() - addressStart;
        this.tradeLogger.logBuyStep(tradeId, 'ADDRESS_RESOLUTION', {
            mint: addresses.mint.toString(),
            bonding_curve: addresses.bondingCurve.toString(),
            user_token_account: addresses.associatedUser.toString(),
            duration_ms: addressDuration
        }, addressDuration);
        // 2. Get current curve state for calculations and migration check
        const curveStart = Date.now();
        const curveState = await this.curveManager.getBondingCurveState(addresses.bondingCurve);
        const curveDuration = Date.now() - curveStart;
        if (!curveState) {
            throw new Error('Unable to fetch curve state');
        }
        // Check if token has migrated to AMM
        const isAmm = curveState.complete;
        if (curveState) {
            console.log(`📊 Curve progress: ${this.curveManager.getCurveProgress(curveState).toFixed(2)}%`);
            console.log(`🔄 Migration status: ${isAmm ? 'Migrated to AMM' : 'Still in pump phase'}`);
        }
        this.tradeLogger.logBuyStep(tradeId, 'CURVE_STATE_FETCH', {
            curve_progress: this.curveManager.getCurveProgress(curveState),
            current_price: this.curveManager.calculatePrice(curveState),
            real_sol_reserves: curveState.realSolReserves.toNumber() / 1e9,
            duration_ms: curveDuration
        }, curveDuration);
        // 3. Recalculate amounts with curve data
        const maxSolCost = buyAmountLamports.mul(new bn_js_1.default(Math.floor((1 + this.config.maxSlippage) * 1000))).div(new bn_js_1.default(1000));
        // Calculate expected tokens
        const expectedTokens = this.curveManager.calculateTokensOut(curveState, buyAmountLamports);
        const preBuyPrice = this.curveManager.calculatePrice(curveState);
        this.tradeLogger.logBuyStep(tradeId, 'AMOUNT_CALCULATION', {
            buy_amount_lamports: buyAmountLamports.toString(),
            max_sol_cost: maxSolCost.toString(),
            expected_tokens: expectedTokens.toString(),
            pre_buy_price: preBuyPrice,
            max_slippage: this.config.maxSlippage
        });
        console.log(`📋 Trade Details:`);
        console.log(`   💰 Buy Amount: ${this.config.buyAmountSol} SOL`);
        console.log(`   🎯 Expected Tokens: ${(expectedTokens.toNumber() / 1e6).toFixed(6)}`);
        console.log(`   💲 Pre-buy Price: ${preBuyPrice.toFixed(8)} SOL`);
        console.log(`   🛡️ Max SOL Cost: ${(maxSolCost.toNumber() / 1e9).toFixed(6)} SOL`);
        // 4. Build transaction
        const instructions = [];
        const txStart = Date.now();
        // Check if user token account exists, create if not
        const userTokenAccountInfo = await this.connection.getAccountInfo(addresses.associatedUser);
        if (!userTokenAccountInfo) {
            const createAtaIx = (0, spl_token_1.createAssociatedTokenAccountInstruction)(this.wallet.publicKey, // payer
            addresses.associatedUser, // ata
            this.wallet.publicKey, // owner
            addresses.mint // mint
            );
            instructions.push(createAtaIx);
            console.log(`📝 Adding create ATA instruction`);
            this.tradeLogger.logBuyStep(tradeId, 'CREATE_ATA_INSTRUCTION', {
                user_token_account: addresses.associatedUser.toString()
            });
        }
        // Add priority fee if enabled
        let priorityFeeAmount = 0;
        if (this.config.usePriorityFee && this.priorityFeeManager) {
            const priorityFee = await this.priorityFeeManager.calculatePriorityFee([
                addresses.bondingCurve,
                addresses.mint
            ]);
            if (priorityFee) {
                priorityFeeAmount = priorityFee / 1e6; // Convert microlamports to SOL
                console.log(`🚀 Priority fee: ${priorityFee} microlamports (${priorityFeeAmount.toFixed(8)} SOL)`);
                this.tradeLogger.logBuyStep(tradeId, 'PRIORITY_FEE_CALCULATION', {
                    priority_fee_microlamports: priorityFee,
                    priority_fee_sol: priorityFeeAmount
                });
            }
        }
        // Build buy instruction with correct creator
        const buyAmountSol = buyAmountLamports.toNumber() / 1000000000; // Convert to SOL
        const buyIx = await _1.PumpFunInstructionBuilder.buildBuyInstructionWithCreator(this.connection, addresses.user, addresses.mint, buyAmountSol, tokenInfo.creator, // Use creator from token info
        isAmm);
        instructions.push(buyIx);
        this.tradeLogger.logBuyStep(tradeId, 'INSTRUCTION_BUILDING', {
            instruction_count: instructions.length,
            has_create_ata: !userTokenAccountInfo,
            has_priority_fee: priorityFeeAmount > 0
        });
        // 5. Create and send transaction
        const transaction = new web3_js_1.Transaction().add(...instructions);
        const { blockhash } = await this.connection.getLatestBlockhash('confirmed');
        transaction.recentBlockhash = blockhash;
        transaction.feePayer = this.wallet.publicKey;
        // Sign and send
        transaction.sign(this.wallet);
        // 🔍 DEBUG: Check transaction signers
        console.log(`🔍 DEBUG Transaction Info:
    - Fee Payer: ${(_a = transaction.feePayer) === null || _a === void 0 ? void 0 : _a.toString()}
    - Wallet PublicKey: ${this.wallet.publicKey.toString()}
    - Signatures count: ${((_b = transaction.signatures) === null || _b === void 0 ? void 0 : _b.length) || 0}
    - Instructions count: ${transaction.instructions.length}
    - Buy instruction accounts: ${((_d = (_c = transaction.instructions[transaction.instructions.length - 1]) === null || _c === void 0 ? void 0 : _c.keys) === null || _d === void 0 ? void 0 : _d.length) || 0}`);
        const txDuration = Date.now() - txStart;
        this.tradeLogger.logBuyStep(tradeId, 'TRANSACTION_BUILDING', {
            blockhash: blockhash,
            fee_payer: this.wallet.publicKey.toString(),
            duration_ms: txDuration
        }, txDuration);
        const sendStart = Date.now();
        const signature = await this.connection.sendRawTransaction(transaction.serialize(), {
            skipPreflight: false,
            preflightCommitment: 'confirmed'
        });
        const sendDuration = Date.now() - sendStart;
        console.log(`🚀 Transaction sent: ${signature}`);
        this.tradeLogger.logBuyStep(tradeId, 'TRANSACTION_SENT', {
            signature: signature,
            duration_ms: sendDuration
        }, sendDuration);
        // 6. Confirm transaction
        const confirmStart = Date.now();
        const confirmation = await this.connection.confirmTransaction(signature, 'confirmed');
        const confirmDuration = Date.now() - confirmStart;
        if (confirmation.value.err) {
            throw new Error(`Transaction failed: ${JSON.stringify(confirmation.value.err)}`);
        }
        this.tradeLogger.logBuyStep(tradeId, 'TRANSACTION_CONFIRMED', {
            signature: signature,
            confirmation_status: 'confirmed',
            duration_ms: confirmDuration
        }, confirmDuration);
        console.log(`✅ AUTO-BUY SUCCESS: ${signature}`);
        // 7. Calculate and log fees
        const txInfo = await this.connection.getTransaction(signature, {
            commitment: 'confirmed',
            maxSupportedTransactionVersion: 0
        });
        let transactionFee = 0;
        if ((_e = txInfo === null || txInfo === void 0 ? void 0 : txInfo.meta) === null || _e === void 0 ? void 0 : _e.fee) {
            transactionFee = txInfo.meta.fee / 1e9; // Convert lamports to SOL
        }
        this.tradeLogger.logFees(tradeId, transactionFee, priorityFeeAmount);
        // 8. Calculate actual results (simplified for now)
        const tokensReceived = expectedTokens; // In reality, parse transaction logs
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