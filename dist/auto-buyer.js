"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AutoBuyer = void 0;
const web3_js_1 = require("@solana/web3.js");
const spl_token_1 = require("@solana/spl-token");
const bn_js_1 = __importDefault(require("bn.js"));
const pubkeys_1 = require("./core/pubkeys");
const instruction_builder_1 = require("./platforms/pumpfun/instruction-builder");
const curve_manager_1 = require("./platforms/pumpfun/curve-manager");
const config_1 = require("./config");
class AutoBuyer {
    constructor(connection, wallet, config, priorityFeeManager, tradeLogger) {
        this.connection = connection;
        this.wallet = wallet;
        this.config = config;
        this.priorityFeeManager = priorityFeeManager;
        this.tradeLogger = tradeLogger;
    }
    static getDefaultConfig() {
        return {
            buyAmountSol: 0.0006, // مطابق با TRADE_AMOUNT در .env
            maxSlippage: 0.1,
            maxRetries: 3,
            stabilizationDelay: 2000,
            usePriorityFee: true
        };
    }
    // متد ساده executeBuy - فرض: تمام اطلاعات ورودی ۱۰۰٪ معتبر است
    async executeBuy(tokenInfo) {
        var _a, _b;
        const startTime = Date.now();
        console.log(`🎯 شروع خرید token: ${tokenInfo.mint.toString()}`);
        try {
            // دریافت آدرس‌های مورد نیاز با enhanced version
            const addresses = tokenInfo.signature && tokenInfo.creator
                ? await (0, pubkeys_1.getRequiredAddressesForBuyEnhanced)(this.connection, tokenInfo.mint, tokenInfo.creator, this.wallet.publicKey, tokenInfo.signature)
                : await (0, pubkeys_1.getRequiredAddressesForBuy)(this.connection, tokenInfo.mint, tokenInfo.creator || new web3_js_1.PublicKey('11111111111111111111111111111111'), this.wallet.publicKey);
            const { associatedUser } = addresses;
            // 1) Fetch bonding curve data FIRST
            const curveData = await (0, curve_manager_1.getBondingCurveStatus)(this.connection, addresses.bondingCurve);
            if (!curveData) {
                console.log(`⚠️ Bonding curve not found for ${tokenInfo.mint.toString()} — skipping buy and ATA creation.`);
                return {
                    success: false,
                    error: 'خطا در دریافت curve data',
                    timestamp: Date.now(),
                    tokenAddress: tokenInfo.mint.toString(),
                    ataMetrics: {
                        creationCost: 0,
                        validationTime: Date.now() - startTime,
                        preventedCreations: 1, // We prevented ATA creation due to invalid curve
                        totalSaved: 0.00204
                    }
                };
            }
            // 2) Business rule checks (could be extended with custom liquidity calculation)
            // Note: Removed liquidity check as BondingCurveState may not have liquidity field
            // TODO: Add custom liquidity calculation if needed based on virtualSolReserves
            // 3) Prepare expected token calc
            const solAmountLamports = new bn_js_1.default(this.config.buyAmountSol * 1e9);
            const virtualSolReserves = curveData.virtualSolReserves;
            const virtualTokenReserves = curveData.virtualTokenReserves;
            const expectedTokens = solAmountLamports
                .mul(virtualTokenReserves)
                .div(virtualSolReserves.add(solAmountLamports));
            console.log(`💰 Buying ${this.config.buyAmountSol} SOL of ${tokenInfo.mint.toString()}, expect ~${expectedTokens.toString()} tokens.`);
            // 4) Decide about ATA creation (now that token is considered purchaseable)
            const ataMetrics = {
                creationCost: 0,
                validationTime: Date.now() - startTime,
                preventedCreations: 0,
                totalSaved: 0
            };
            const extraPreIxs = [];
            if (config_1.CONFIG.AUTO_CREATE_ASSOCIATED_TOKEN_ACCOUNT) {
                const ataInfo = await this.connection.getAccountInfo(associatedUser);
                if (!ataInfo) {
                    console.log(`[ATA] ✅ Creating ATA for valid token: ${tokenInfo.mint.toBase58()} (post-validation)`);
                    const createAtaIx = (0, spl_token_1.createAssociatedTokenAccountInstruction)(this.wallet.publicKey, // payer
                    associatedUser, this.wallet.publicKey, // owner
                    tokenInfo.mint);
                    extraPreIxs.push(createAtaIx);
                    ataMetrics.creationCost = 0.00204; // SOL cost for ATA creation
                }
                else {
                    console.log(`[ATA] ATA already exists for mint: ${tokenInfo.mint.toBase58()}`);
                }
            }
            else {
                console.log(`[ATA] ⚠️ AUTO_CREATE_ATA disabled - ATA creation prevented`);
                ataMetrics.preventedCreations = 1;
                ataMetrics.totalSaved = 0.00204;
            }
            // 5) Build buy instruction as before (ensure builder accepts passed accounts)
            const buyIx = instruction_builder_1.PumpFunInstructionBuilder.createBuyInstruction({
                mint: addresses.mint,
                bondingCurve: addresses.bondingCurve,
                associatedBondingCurve: addresses.associatedBondingCurve,
                userTokenAccount: addresses.associatedUser,
                creatorVault: addresses.creatorVault,
                buyer: addresses.user,
                solAmount: solAmountLamports,
                minTokenAmount: expectedTokens
            });
            // 6) Combine instructions and simulate before sending
            const instructions = [
                web3_js_1.ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 100000 }),
                web3_js_1.ComputeBudgetProgram.setComputeUnitLimit({ units: 200000 }),
                ...extraPreIxs,
                buyIx
            ];
            const { blockhash } = await this.connection.getLatestBlockhash();
            const messageV0 = new web3_js_1.TransactionMessage({
                payerKey: this.wallet.publicKey,
                recentBlockhash: blockhash,
                instructions,
            }).compileToV0Message();
            const tx = new web3_js_1.VersionedTransaction(messageV0);
            tx.sign([this.wallet]);
            // 7) Simulate transaction first
            try {
                const sim = await this.connection.simulateTransaction(tx);
                if ((_a = sim.value) === null || _a === void 0 ? void 0 : _a.err) {
                    // Enhanced debug logging for Custom:3007 and other simulation errors
                    console.error("[SIMULATION FAILED] ======================================");
                    console.error("[SIMULATION FAILED] Error:", JSON.stringify(sim.value.err, null, 2));
                    console.error("[SIMULATION FAILED] Token:", tokenInfo.mint.toString());
                    console.error("[SIMULATION FAILED] Transaction accounts:");
                    // Log all accounts in the transaction for debugging
                    console.error("[SIMULATION FAILED] Transaction accounts:");
                    const message = tx.message;
                    message.staticAccountKeys.forEach((key, index) => {
                        console.error(`  [${index}] ${key.toString()}`);
                    });
                    // Log instruction details
                    console.error("[SIMULATION FAILED] Instructions:");
                    message.compiledInstructions.forEach((ix, ixIndex) => {
                        console.error(`  Instruction ${ixIndex}: Program Index ${ix.programIdIndex}`);
                        console.error(`    Account Indexes: [${ix.accountKeyIndexes.join(', ')}]`);
                    });
                    // Log simulation logs if available
                    if (sim.value.logs) {
                        console.error("[SIMULATION FAILED] Logs:");
                        sim.value.logs.forEach((log, i) => console.error(`  [${i}] ${log}`));
                    }
                    console.error("[SIMULATION FAILED] ======================================");
                    return {
                        success: false,
                        error: `Simulation failed: ${JSON.stringify(sim.value.err)}`,
                        timestamp: Date.now(),
                        tokenAddress: tokenInfo.mint.toString()
                    };
                }
            }
            catch (simErr) {
                console.warn("[SIMULATION] simulateTransaction failed:", simErr);
                // We choose to not proceed if simulation API fails
                return {
                    success: false,
                    error: `Simulation call failed: ${String(simErr)}`,
                    timestamp: Date.now(),
                    tokenAddress: tokenInfo.mint.toString()
                };
            }
            // 8) If simulation OK -> send transaction
            console.log("🚀 Sending buy transaction (includes ATA if needed)...");
            const signature = await this.connection.sendTransaction(tx);
            console.log(`📋 Buy Transaction Signature: ${signature}`);
            // confirm
            const confirmation = await this.connection.confirmTransaction(signature, 'confirmed');
            if ((_b = confirmation.value) === null || _b === void 0 ? void 0 : _b.err) {
                console.error(`❌ Buy transaction failed:`, confirmation.value.err);
                return {
                    success: false,
                    error: `تراکنش خرید رد شد: ${JSON.stringify(confirmation.value.err)}`,
                    timestamp: Date.now(),
                    tokenAddress: tokenInfo.mint.toString()
                };
            }
            console.log(`✅ Buy success: ${signature}`);
            return {
                success: true,
                signature,
                timestamp: Date.now(),
                tokenAddress: tokenInfo.mint.toString(),
                solSpent: this.config.buyAmountSol,
                executionTimeMs: Date.now() - startTime,
                ataMetrics
            };
        }
        catch (error) {
            console.error(`❌ خطا در executeBuy:`, error);
            return {
                success: false,
                error: error instanceof Error ? error.message : String(error),
                timestamp: Date.now(),
                tokenAddress: tokenInfo.mint.toString(),
                ataMetrics: {
                    creationCost: 0,
                    validationTime: Date.now() - startTime,
                    preventedCreations: 1, // We prevented ATA creation due to error
                    totalSaved: 0.00204
                }
            };
        }
    }
}
exports.AutoBuyer = AutoBuyer;
//# sourceMappingURL=auto-buyer.js.map