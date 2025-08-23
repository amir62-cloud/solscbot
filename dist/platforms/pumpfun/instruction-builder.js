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
        // ✅ EXACT ACCOUNT STRUCTURE from latest successful transaction 
        // Using calculated PDA for our specific wallet
        const keys = [
            { pubkey: pubkeys_1.PUMP_GLOBAL_ACCOUNT, isSigner: false, isWritable: false }, // pos 0
            { pubkey: pubkeys_1.PUMP_FEE_ACCOUNT, isSigner: false, isWritable: true }, // pos 1
            { pubkey: params.mint, isSigner: false, isWritable: false }, // pos 2
            { pubkey: params.bondingCurve, isSigner: false, isWritable: true }, // pos 3 - bonding curve
            { pubkey: params.associatedBondingCurve, isSigner: false, isWritable: true }, // pos 4 - associated bonding curve  
            { pubkey: params.userTokenAccount, isSigner: false, isWritable: true }, // pos 5 - user token
            { pubkey: params.buyer, isSigner: true, isWritable: true }, // pos 6 - BUYER/SIGNER ✅
            { pubkey: web3_js_1.SystemProgram.programId, isSigner: false, isWritable: false }, // pos 7
            { pubkey: spl_token_1.TOKEN_PROGRAM_ID, isSigner: false, isWritable: false }, // pos 8
            { pubkey: new web3_js_1.PublicKey("7vc2rurWWgLjEQahE2Q5VEWrVeCox4nc3LxSyX9bRX5q"), isSigner: false, isWritable: true }, // pos 9 - CALC PDA
            { pubkey: pubkeys_1.PUMP_EVENT_AUTHORITY, isSigner: false, isWritable: false }, // pos 10
            { pubkey: pubkeys_1.PUMP_FUN_PROGRAM_ID, isSigner: false, isWritable: false }, // pos 11
            { pubkey: pubkeys_1.PUMP_GLOBAL_VOLUME_ACCUMULATOR, isSigner: false, isWritable: true }, // pos 12
            { pubkey: new web3_js_1.PublicKey("GpRYhDLHMZSNQDbVv72fFhXPLn6w2YWENtVybct8pnaj"), isSigner: false, isWritable: false }, // pos 13 - from real tx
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