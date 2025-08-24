"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PumpExecutor = void 0;
const web3_js_1 = require("@solana/web3.js");
const spl_token_1 = require("@solana/spl-token");
const bn_js_1 = __importDefault(require("bn.js"));
// Import our new modular architecture
const _1 = require("./");
const curve_manager_1 = require("./platforms/pumpfun/curve-manager");
/**
 * 🚀 Pump.fun Trade Executor - Refactored with Chainstack Architecture
 *
 * This executor now uses a modular, professional architecture:
 * - AddressProvider: Handles all address derivations and PDAs
 * - InstructionBuilder: Creates properly formatted instructions
 * - CurveManager: Manages bonding curve state and calculations
 */
class PumpExecutor {
    constructor(wallet, connection) {
        this.connection = connection;
        this.wallet = wallet;
        this.curveManager = new _1.PumpFunCurveManager(connection);
        console.log('⚡ PumpExecutor initialized with modular Chainstack-style architecture');
    }
    /**
     * Get wallet (for external access)
     */
    get walletKeypair() {
        return this.wallet;
    }
    /**
     * 💰 Buy tokens from bonding curve (main entry point - refactored)
     */
    async buyTokens(params) {
        try {
            console.log(`🟢 Executing REAL BUY: ${params.amount.toString()} lamports worth of ${params.mint.toString()}`);
            console.log(`📝 Using wallet: ${this.wallet.publicKey.toString()}`);
            // Calculate minimum tokens (simple calculation for now)
            const minTokenAmount = new bn_js_1.default(1);
            // 1. Get all required addresses from AddressProvider
            const addresses = (0, _1.getRequiredAddressesForBuy)(params.mint, params.creator, this.wallet.publicKey);
            // 2. Check bonding curve status for migration
            const curveState = await (0, curve_manager_1.getBondingCurveStatus)(this.connection, addresses.bondingCurve);
            const isAmm = curveState ? curveState.complete : false;
            if (curveState) {
                console.log(`📊 Curve progress: ${this.curveManager.getCurveProgress(curveState).toFixed(2)}%`);
                console.log(`💰 Current price: ${this.curveManager.calculatePrice(curveState).toFixed(8)} SOL`);
                console.log(`🔄 Migration status: ${isAmm ? 'Migrated to AMM' : 'Still in pump phase'}`);
            }
            // 3. Build transaction instructions
            const instructions = [];
            // Check if user token account exists, create if not
            const userTokenAccountInfo = await this.connection.getAccountInfo(addresses.associatedUser);
            if (!userTokenAccountInfo) {
                const createAtaIx = (0, spl_token_1.createAssociatedTokenAccountInstruction)(this.wallet.publicKey, // payer
                addresses.associatedUser, // ata
                this.wallet.publicKey, // owner
                addresses.mint // mint
                );
                instructions.push(createAtaIx);
                console.log(`📝 Adding create ATA instruction for: ${addresses.associatedUser.toString()}`);
            }
            // 4. Build buy instruction using new buildBuyInstruction method
            if (params.txSignature) {
                const amountInSol = params.amount.toNumber() / 1000000000; // Convert lamports to SOL
                const buyIx = await _1.PumpFunInstructionBuilder.buildBuyInstruction(this.connection, this.wallet.publicKey, params.mint, amountInSol, params.txSignature, isAmm);
                instructions.push(buyIx);
                console.log(`📝 Using new buildBuyInstruction with ${isAmm ? 'AMM' : 'Pump'} mode`);
            }
            else {
                // Fallback to old method if no txSignature provided
                const maxSolCost = params.amount.mul(new bn_js_1.default(100 + params.slippagePercent)).div(new bn_js_1.default(100));
                const buyIx = _1.PumpFunInstructionBuilder.createBuyInstruction({
                    mint: addresses.mint,
                    bondingCurve: addresses.bondingCurve,
                    associatedBondingCurve: addresses.associatedBondingCurve,
                    userTokenAccount: addresses.associatedUser,
                    creatorVault: addresses.creatorVault,
                    buyer: addresses.user,
                    solAmount: params.amount,
                    minTokenAmount: new bn_js_1.default(0)
                });
                instructions.push(buyIx);
                console.log(`📝 Using legacy createBuyInstruction method`);
            }
            // 5. Create and send transaction (same as before)
            const transaction = new web3_js_1.Transaction().add(...instructions);
            const { blockhash } = await this.connection.getLatestBlockhash('confirmed');
            transaction.recentBlockhash = blockhash;
            transaction.feePayer = this.wallet.publicKey;
            // Sign and send transaction
            transaction.sign(this.wallet);
            const signature = await this.connection.sendRawTransaction(transaction.serialize(), {
                skipPreflight: false,
                preflightCommitment: 'confirmed'
            });
            // Confirm transaction
            const confirmation = await this.connection.confirmTransaction(signature, 'confirmed');
            if (confirmation.value.err) {
                throw new Error(`Transaction failed: ${JSON.stringify(confirmation.value.err)}`);
            }
            console.log(`✅ Modular buy transaction confirmed: ${signature}`);
            // Calculate tokens received using curve manager
            let tokensReceived = params.amount.div(new bn_js_1.default(1000)); // Default estimate
            if (curveState) {
                tokensReceived = this.curveManager.calculateTokensOut(curveState, params.amount);
                console.log(`🧮 Calculated tokens received: ${tokensReceived.toString()}`);
            }
            return { signature, tokensReceived };
        }
        catch (error) {
            console.error('❌ Modular buy failed:', error);
            throw error;
        }
    }
    /**
     * Find bonding curve address for a mint
     */
    async findBondingCurveAddress(mint) {
        return (0, _1.findBondingCurvePda)(mint)[0];
    }
    /**
     * 🔍 Find associated bonding curve address
     */
    async findAssociatedBondingCurveAddress(bondingCurve, mint) {
        return (0, _1.getAssociatedBondingCurve)(mint, bondingCurve);
    }
    /**
     * Get bonding curve state
     */
    async getBondingCurveState(mint) {
        // Simple calculation for this method
        const dummyCreator = new web3_js_1.PublicKey('11111111111111111111111111111111'); // Dummy creator
        const addresses = (0, _1.getRequiredAddressesForBuy)(mint, dummyCreator, this.wallet.publicKey);
        return this.curveManager.getBondingCurveState(addresses.bondingCurve);
    }
}
exports.PumpExecutor = PumpExecutor;
//# sourceMappingURL=pump-executor.js.map