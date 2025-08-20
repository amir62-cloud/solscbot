"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PumpExecutor = void 0;
const web3_js_1 = require("@solana/web3.js");
const spl_token_1 = require("@solana/spl-token");
const anchor_1 = require("@coral-xyz/anchor");
const bn_js_1 = __importDefault(require("bn.js"));
const pump_fun_idl_1 = require("./pump-fun-idl");
// Pump.fun constants
const PROGRAM_ID = pump_fun_idl_1.PUMP_FUN_PROGRAM_PUBKEY;
const GLOBAL_ACCOUNT = new web3_js_1.PublicKey("4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5db6L6w1CrQnJAv");
const FEE_RECIPIENT = new web3_js_1.PublicKey("CebN5LaNDWxA1jg7Hwy4W4y8A8w7z1TfmFWEKx2Qr7ZM");
const EVENT_AUTHORITY = new web3_js_1.PublicKey("Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1");
/**
 * 🚀 Pump.fun Buy-Only Trade Executor (No Selling)
 */
class PumpExecutor {
    constructor(wallet, connection) {
        this.connection = connection;
        this.wallet = wallet;
        // Initialize Anchor program correctly
        const provider = new anchor_1.AnchorProvider(this.connection, new anchor_1.Wallet(this.wallet), { commitment: 'confirmed' });
        // Create program with IDL and provider
        this.program = new anchor_1.Program(pump_fun_idl_1.PUMP_FUN_IDL, provider, PROGRAM_ID);
    }
    /**
     * Get wallet (for external access)
     */
    get walletKeypair() {
        return this.wallet;
    }
    /**
     * 💰 Buy tokens from bonding curve (main entry point)
     */
    async buyTokens(params) {
        try {
            console.log(`🟢 Buying ${params.amount.toString()} lamports worth of ${params.mint.toString()}`);
            // انتخاب wallet مناسب - SignatureProvider یا wallet پیش‌فرض
            const currentWallet = params.signatureProvider?.publicKey
                ? new web3_js_1.PublicKey(params.signatureProvider.publicKey)
                : this.wallet.publicKey;
            console.log(`📝 Using wallet: ${currentWallet.toString()}`);
            // Find bonding curve addresses
            const bondingCurve = await this.findBondingCurveAddress(params.mint);
            const associatedBondingCurve = await this.findAssociatedBondingCurveAddress(bondingCurve, params.mint);
            // Get user's associated token account
            const userTokenAccount = await (0, spl_token_1.getAssociatedTokenAddress)(params.mint, currentWallet);
            // Check if user token account exists, create if not
            const userTokenAccountInfo = await this.connection.getAccountInfo(userTokenAccount);
            const instructions = [];
            if (!userTokenAccountInfo) {
                instructions.push((0, spl_token_1.createAssociatedTokenAccountInstruction)(currentWallet, userTokenAccount, currentWallet, params.mint));
            }
            // محاسبه مقدار توکن‌های مورد انتظار قبل از خرید
            const curveState = await this.getBondingCurveState(bondingCurve);
            const tokensOut = this.calculateTokensOut(params.amount, curveState);
            if (tokensOut.isZero()) {
                throw new Error("Calculation resulted in zero tokens. Halting transaction.");
            }
            // Calculate slippage protection
            const maxSolCost = params.amount.mul(new bn_js_1.default(100 + params.slippagePercent)).div(new bn_js_1.default(100));
            // Create buy instruction using Anchor
            const buyIx = await this.program.methods.buy(params.amount, maxSolCost).accounts({
                global: GLOBAL_ACCOUNT,
                feeRecipient: FEE_RECIPIENT,
                mint: params.mint,
                bondingCurve: bondingCurve,
                associatedBondingCurve: associatedBondingCurve,
                associatedUser: userTokenAccount,
                user: currentWallet,
                systemProgram: web3_js_1.SystemProgram.programId,
                tokenProgram: spl_token_1.TOKEN_PROGRAM_ID,
                associatedTokenProgram: spl_token_1.ASSOCIATED_TOKEN_PROGRAM_ID,
                rent: web3_js_1.SYSVAR_RENT_PUBKEY,
                eventAuthority: EVENT_AUTHORITY,
                program: PROGRAM_ID,
            }).instruction();
            instructions.push(buyIx);
            // ساخت و امضای transaction
            const transaction = new web3_js_1.Transaction().add(...instructions);
            const { blockhash } = await this.connection.getLatestBlockhash('confirmed');
            transaction.recentBlockhash = blockhash;
            transaction.feePayer = currentWallet;
            let signature;
            if (params.signatureProvider) {
                // استفاده از SignatureProvider برای امضای transaction
                console.log(`🔐 Signing with SignatureProvider: ${params.signatureProvider.publicKey}`);
                const signedTransaction = await params.signatureProvider.signTransaction(transaction);
                signature = await this.connection.sendRawTransaction(signedTransaction.serialize());
            }
            else {
                // استفاده از wallet پیش‌فرض
                signature = await this.program.provider.sendAndConfirm(transaction);
            }
            console.log(`✅ Buy transaction confirmed: ${signature}`);
            return { signature, tokensReceived: tokensOut };
        }
        catch (error) {
            console.error('❌ Buy failed:', error);
            throw error;
        }
    }
    /**
     * 📊 Get bonding curve state (safe Anchor fetch with fallback)
     */
    async getBondingCurveState(bondingCurve) {
        try {
            const account = await this.program.account.bondingCurve.fetch(bondingCurve);
            return {
                virtualSolReserves: new bn_js_1.default(account.virtualSolReserves),
                virtualTokenReserves: new bn_js_1.default(account.virtualTokenReserves),
                realSolReserves: new bn_js_1.default(account.realSolReserves || 0),
                realTokenReserves: new bn_js_1.default(account.realTokenReserves || 0),
                tokenTotalSupply: new bn_js_1.default(account.tokenTotalSupply || 0),
                complete: !!account.complete
            };
        }
        catch (error) {
            console.error('❌ Failed to get bonding curve state:', error);
            throw error;
        }
    }
    /**
     * 🧮 Calculate tokens out for SOL in (real bonding curve math with BN)
     */
    calculateTokensOut(solIn, curveState) {
        // Real Pump.fun bonding curve formula: x * y = k
        const virtualSolReserves = curveState.virtualSolReserves;
        const virtualTokenReserves = curveState.virtualTokenReserves;
        // Constant product formula using BN math
        const k = virtualSolReserves.mul(virtualTokenReserves);
        const newSolReserves = virtualSolReserves.add(solIn);
        const newTokenReserves = k.div(newSolReserves);
        const tokensOut = virtualTokenReserves.sub(newTokenReserves);
        return tokensOut.gt(new bn_js_1.default(0)) ? tokensOut : new bn_js_1.default(0);
    }
    /**
     *  Find bonding curve address for a mint
     */
    async findBondingCurveAddress(mint) {
        const [bondingCurve] = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("bonding-curve"), mint.toBuffer()], PROGRAM_ID);
        return bondingCurve;
    }
    /**
     * 🔍 Find associated bonding curve address
     */
    async findAssociatedBondingCurveAddress(bondingCurve, mint) {
        return await (0, spl_token_1.getAssociatedTokenAddress)(mint, bondingCurve, true);
    }
}
exports.PumpExecutor = PumpExecutor;
//# sourceMappingURL=pump-executor.js.map