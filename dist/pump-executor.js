"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PumpExecutor = void 0;
const web3_js_1 = require("@solana/web3.js");
const spl_token_1 = require("@solana/spl-token");
const bn_js_1 = __importDefault(require("bn.js"));
const borsh = __importStar(require("@coral-xyz/borsh"));
// Import our new modular architecture
const _1 = require("./");
const config_1 = require("./config"); // از تسک ۱
// Schema برای Create event از ریپو نمونه (دقیق برای pump.fun)
const createEventSchema = borsh.struct([
    borsh.publicKey('mint'),
    borsh.str('name'),
    borsh.str('symbol'),
    borsh.str('uri'),
    borsh.u16('sellFeeBasisPoints'),
    borsh.bool('hasBeenSold'),
    borsh.publicKey('poolAccount'),
]);
// Subscribe function
function subscribeToTokenCreation() {
    const subId = config_1.connection.onLogs(config_1.PUMP_FUN_PROGRAM, async (logs) => {
        if (logs.err)
            return;
        if (logs.logs.some(l => l.includes('Program log: Instruction: Create'))) {
            // پیدا کردن log data
            const dataLog = logs.logs.find(l => l.startsWith('Program data: '));
            if (dataLog) {
                const dataBase64 = dataLog.split('Program data: ')[1];
                const dataBuffer = Buffer.from(dataBase64, 'base64');
                try {
                    const event = createEventSchema.decode(dataBuffer.slice(8)); // skip discriminator اگر نیاز
                    const mint = event.mint; // PublicKey mint جدید
                    const creator = logs.signature ? await cachedGetCreatorFromSig(logs.signature) : null; // اگر نیاز، fallback به تسک ۳
                    if (mint && creator) {
                        console.log(`New token: ${mint.toBase58()}, Creator: ${creator.toBase58()}`);
                        buildAndSendBuyTx(mint, creator); // لینک به pipeline شما
                    }
                }
                catch (e) {
                    console.error('Decode failed:', e);
                }
            }
        }
    }, 'processed');
    return subId;
}
async function getCreatorFromSig(signature) {
    // Placeholder for fallback method
    return null;
}
// Cache و Retry Functions
const txCache = new Map();
const CACHE_TTL = 30000;
async function cachedGetCreatorFromSig(sig) {
    if (txCache.has(sig) && Date.now() - txCache.get(sig).timestamp < CACHE_TTL) {
        return txCache.get(sig).data;
    }
    try {
        const tx = await retryGetTx(() => config_1.connection.getTransaction(sig, { maxSupportedTransactionVersion: 0 }));
        const creator = (tx === null || tx === void 0 ? void 0 : tx.transaction.message.staticAccountKeys[0]) || null;
        txCache.set(sig, { data: creator, timestamp: Date.now() });
        return creator;
    }
    catch (e) {
        return null;
    }
}
async function retryGetTx(fn, retries = 3, delay = 200) {
    for (let i = 0; i < retries; i++) {
        try {
            return await fn();
        }
        catch (e) {
            if (e.status !== 429)
                throw e;
            await new Promise(res => setTimeout(res, delay * (i + 1)));
        }
    }
    throw new Error('Retry failed');
}
async function buildAndSendBuyTx(mint, creator) {
    // Placeholder for buy transaction pipeline
    console.log(`Building buy transaction for mint: ${mint.toBase58()}`);
}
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
            const addresses = await (0, _1.getRequiredAddressesForBuy)(this.connection, params.mint, params.creator, this.wallet.publicKey);
            // 2. Check bonding curve status for migration
            const curveState = await this.curveManager.getBondingCurveState(addresses.bondingCurve);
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
        const addresses = await (0, _1.getRequiredAddressesForBuy)(this.connection, mint, dummyCreator, this.wallet.publicKey);
        return this.curveManager.getBondingCurveState(addresses.bondingCurve);
    }
}
exports.PumpExecutor = PumpExecutor;
//# sourceMappingURL=pump-executor.js.map