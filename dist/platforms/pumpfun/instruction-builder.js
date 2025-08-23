"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PumpFunInstructionBuilder = void 0;
const web3_js_1 = require("@solana/web3.js");
const spl_token_1 = require("@solana/spl-token");
const pubkeys_1 = require("../../core/pubkeys");
/**
 * Instruction builder for Pump.fun protocol operations
 */
class PumpFunInstructionBuilder {
    /**
     * Builds the buy instruction for the pump.fun program with the correct 14 accounts.
     * This structure is critical and must match the on-chain program's expectations.
     */
    static createBuyInstruction(params) {
        // Pump.fun buy instruction discriminator
        const discriminator = Buffer.from([102, 6, 61, 18, 1, 218, 235, 234]);
        // Serialize instruction data
        const data = Buffer.concat([
            discriminator,
            params.solAmount.toArrayLike(Buffer, 'le', 8), // sol_amount (u64)
            params.minTokenAmount.toArrayLike(Buffer, 'le', 8) // min_token_amount (u64)
        ]);
        // ✅ CORRECTED 14-ACCOUNT BUY INSTRUCTION - Based on successful transaction analysis
        const keys = [
            { pubkey: pubkeys_1.PUMP_GLOBAL_ACCOUNT, isSigner: false, isWritable: false },
            { pubkey: pubkeys_1.PUMP_FEE_ACCOUNT, isSigner: false, isWritable: true },
            { pubkey: params.mint, isSigner: false, isWritable: false },
            { pubkey: params.bondingCurve, isSigner: false, isWritable: true },
            { pubkey: params.associatedBondingCurve, isSigner: false, isWritable: true },
            { pubkey: params.userTokenAccount, isSigner: false, isWritable: true },
            { pubkey: params.buyer, isSigner: true, isWritable: true }, // ✅ USER در جایگاه 7
            { pubkey: web3_js_1.SystemProgram.programId, isSigner: false, isWritable: false },
            { pubkey: spl_token_1.TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
            { pubkey: new web3_js_1.PublicKey("7VGo7bJVeGF1Pn4t7EGLScqjdmBAaHXHVSk4gN8m5N2b"), isSigner: false, isWritable: false }, // Exact unknown account from successful tx
            { pubkey: pubkeys_1.PUMP_EVENT_AUTHORITY, isSigner: false, isWritable: false },
            { pubkey: pubkeys_1.PUMP_FUN_PROGRAM_ID, isSigner: false, isWritable: false },
            { pubkey: pubkeys_1.PUMP_GLOBAL_VOLUME_ACCUMULATOR, isSigner: false, isWritable: true }, // ✅ در جایگاه 13
            { pubkey: new web3_js_1.PublicKey("2HEVHR7sqC4qGGQ6qvruFB8ADMx6jWuh7QfkCsFwDkgw"), isSigner: false, isWritable: false }, // Exact unknown account 2 from successful tx
        ];
        return new web3_js_1.TransactionInstruction({
            keys,
            programId: pubkeys_1.PUMP_FUN_PROGRAM_ID,
            data
        });
    }
    /**
     * Get buy instruction discriminator
     * @returns Buy instruction discriminator buffer
     */
    static getBuyDiscriminator() {
        return Buffer.from([102, 6, 61, 18, 1, 218, 235, 234]);
    }
}
exports.PumpFunInstructionBuilder = PumpFunInstructionBuilder;
//# sourceMappingURL=instruction-builder.js.map