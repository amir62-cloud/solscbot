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
            buyAmountSol: 0.01,
            maxSlippage: 0.1,
            maxRetries: 3,
            stabilizationDelay: 2000,
            usePriorityFee: true
        };
    }
    // متد ساده executeBuy - فرض: تمام اطلاعات ورودی ۱۰۰٪ معتبر است
    async executeBuy(tokenInfo) {
        const startTime = Date.now();
        console.log(`🎯 شروع خرید token: ${tokenInfo.mint.toString()}`);
        try {
            // دریافت آدرس‌های مورد نیاز با enhanced version
            const addresses = tokenInfo.signature && tokenInfo.creator
                ? await (0, pubkeys_1.getRequiredAddressesForBuyEnhanced)(this.connection, tokenInfo.mint, tokenInfo.creator, this.wallet.publicKey, tokenInfo.signature)
                : await (0, pubkeys_1.getRequiredAddressesForBuy)(this.connection, tokenInfo.mint, tokenInfo.creator || new web3_js_1.PublicKey('11111111111111111111111111111111'), this.wallet.publicKey);
            // محاسبه مقدار tokens
            const solAmountLamports = new bn_js_1.default(this.config.buyAmountSol * 1e9);
            const curveData = await (0, curve_manager_1.getBondingCurveStatus)(this.connection, addresses.bondingCurve);
            if (!curveData) {
                return {
                    success: false,
                    error: 'خطا در دریافت curve data',
                    timestamp: Date.now(),
                    tokenAddress: tokenInfo.mint.toString()
                };
            }
            // محاسبه tokens با استفاده از curve data
            const virtualSolReserves = curveData.virtualSolReserves;
            const virtualTokenReserves = curveData.virtualTokenReserves;
            const expectedTokens = solAmountLamports
                .mul(virtualTokenReserves)
                .div(virtualSolReserves.add(solAmountLamports));
            // ساخت instruction خرید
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
            const instructions = [
                web3_js_1.ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 100000 }),
                web3_js_1.ComputeBudgetProgram.setComputeUnitLimit({ units: 200000 })
            ];
            // بررسی وجود ATA و ایجاد در صورت نیاز
            const ataInfo = await this.connection.getAccountInfo(addresses.associatedUser);
            if (!ataInfo) {
                instructions.push((0, spl_token_1.createAssociatedTokenAccountInstruction)(this.wallet.publicKey, addresses.associatedUser, this.wallet.publicKey, tokenInfo.mint));
            }
            instructions.push(buyIx);
            // ساخت و ارسال تراکنش
            const { blockhash } = await this.connection.getLatestBlockhash();
            const messageV0 = new web3_js_1.TransactionMessage({
                payerKey: this.wallet.publicKey,
                recentBlockhash: blockhash,
                instructions,
            }).compileToV0Message();
            const transaction = new web3_js_1.VersionedTransaction(messageV0);
            transaction.sign([this.wallet]);
            // ارسال تراکنش
            const signature = await this.connection.sendTransaction(transaction);
            console.log(`📋 Signature: ${signature}`);
            // تأیید تراکنش
            const confirmation = await this.connection.confirmTransaction(signature, 'confirmed');
            if (confirmation.value.err) {
                console.error(`❌ تراکنش رد شد:`, confirmation.value.err);
                return {
                    success: false,
                    error: `تراکنش رد شد: ${JSON.stringify(confirmation.value.err)}`,
                    timestamp: Date.now(),
                    tokenAddress: tokenInfo.mint.toString()
                };
            }
            console.log(`✅ تراکنش تأیید شد!`);
            return {
                success: true,
                signature,
                timestamp: Date.now(),
                tokenAddress: tokenInfo.mint.toString(),
                solSpent: this.config.buyAmountSol,
                executionTimeMs: Date.now() - startTime
            };
        }
        catch (error) {
            console.error(`❌ خطا در executeBuy:`, error);
            return {
                success: false,
                error: error instanceof Error ? error.message : String(error),
                timestamp: Date.now(),
                tokenAddress: tokenInfo.mint.toString()
            };
        }
    }
}
exports.AutoBuyer = AutoBuyer;
//# sourceMappingURL=auto-buyer.js.map