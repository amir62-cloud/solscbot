"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PumpExecutor = exports.PumpFunTradeExecutor = void 0;
const web3_js_1 = require("@solana/web3.js");
const spl_token_1 = require("@solana/spl-token");
const anchor_1 = require("@coral-xyz/anchor");
const pump_fun_idl_1 = require("./pump-fun-idl");
// Pump.fun constants
const PROGRAM_ID = new web3_js_1.PublicKey(pump_fun_idl_1.PUMP_FUN_PROGRAM_ID);
const GLOBAL_ACCOUNT = new web3_js_1.PublicKey("4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5db6L6w1CrQnJAv");
const FEE_RECIPIENT = new web3_js_1.PublicKey("CebN5LaNDWxA1jg7Hwy4W4y8A8w7z1TfmFWEKx2Qr7ZM");
const EVENT_AUTHORITY = new web3_js_1.PublicKey("Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1");
/**
 * 🚀 Pump.fun Buy-Only Trade Executor (No Selling)
 */
class PumpFunTradeExecutor {
    constructor(wallet, connection) {
        this.connection = connection;
        this.wallet = wallet;
        // Initialize Anchor program directly
        const provider = new anchor_1.AnchorProvider(this.connection, new anchor_1.Wallet(this.wallet), { commitment: 'confirmed' });
        this.program = new anchor_1.Program(pump_fun_idl_1.PUMP_FUN_IDL, provider);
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
            // Calculate slippage protection
            const curveState = await this.getBondingCurveState(bondingCurve);
            const expectedTokens = this.calculateTokensOut(params.amount, curveState);
            const minTokensOut = expectedTokens.mul(new anchor_1.BN(100 - params.slippagePercent)).div(new anchor_1.BN(100));
            // Create buy instruction using Anchor
            const buyIx = await this.program.methods.buy(params.amount, minTokensOut).accounts({
                global: GLOBAL_ACCOUNT,
                feeRecipient: FEE_RECIPIENT,
                mint: params.mint,
                bondingCurve: bondingCurve,
                associatedBondingCurve: associatedBondingCurve,
                associatedUser: userTokenAccount,
                user: currentWallet,
                systemProgram: web3_js_1.SystemProgram.programId,
                tokenProgram: spl_token_1.TOKEN_PROGRAM_ID,
                rent: web3_js_1.SYSVAR_RENT_PUBKEY,
                eventAuthority: EVENT_AUTHORITY,
                program: PROGRAM_ID,
            }).instruction();
            instructions.push(buyIx);
            // ساخت و امضای transaction
            const transaction = new web3_js_1.Transaction().add(...instructions);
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
            return { signature, tokensReceived: expectedTokens };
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
            // ✅ استفاده از Anchor با fallback امن
            try {
                const account = await this.program.account.bondingCurve.fetch(bondingCurve);
                return {
                    virtualSolReserves: new anchor_1.BN(account.virtualSolReserves),
                    virtualTokenReserves: new anchor_1.BN(account.virtualTokenReserves),
                    realSolReserves: new anchor_1.BN(account.realSolReserves || 0),
                    realTokenReserves: new anchor_1.BN(account.realTokenReserves || 0),
                    tokenTotalSupply: new anchor_1.BN(account.tokenTotalSupply || 0),
                    complete: !!account.complete
                };
            }
            catch {
                // Fallback به روش مستقیم اگر IDL مشکل داشت
                const accountInfo = await this.connection.getAccountInfo(bondingCurve);
                if (!accountInfo?.data) {
                    throw new Error('Bonding curve account not found');
                }
                const data = accountInfo.data;
                return {
                    virtualSolReserves: new anchor_1.BN(data.readBigUInt64LE(8).toString()),
                    virtualTokenReserves: new anchor_1.BN(data.readBigUInt64LE(16).toString()),
                    realSolReserves: new anchor_1.BN(data.readBigUInt64LE(24).toString()),
                    realTokenReserves: new anchor_1.BN(data.readBigUInt64LE(32).toString()),
                    tokenTotalSupply: new anchor_1.BN(data.readBigUInt64LE(40).toString()),
                    complete: data.readUInt8(48) === 1
                };
            }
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
        return tokensOut.gt(new anchor_1.BN(0)) ? tokensOut : new anchor_1.BN(0);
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
exports.PumpFunTradeExecutor = PumpFunTradeExecutor;
exports.PumpExecutor = PumpFunTradeExecutor;
//# sourceMappingURL=pump-executor.js.map