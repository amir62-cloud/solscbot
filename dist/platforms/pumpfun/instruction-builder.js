"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PumpFunInstructionBuilder = void 0;
const web3_js_1 = require("@solana/web3.js");
const spl_token_1 = require("@solana/spl-token");
const pubkeys_1 = require("../../core/pubkeys");
const address_provider_1 = require("./address-provider");
/**
 * Instruction builder for Pump.fun protocol operations
 */
class PumpFunInstructionBuilder {
    /**
     * Create a buy instruction for Pump.fun
     * @param params Buy instruction parameters
     * @returns TransactionInstruction for buying tokens
     */
    static createBuyInstruction(params) {
        // Pump.fun buy instruction discriminator
        const discriminator = Buffer.from([102, 6, 61, 18, 1, 218, 235, 234]);
        // Serialize instruction data
        const data = Buffer.concat([
            discriminator,
            params.amount.toArrayLike(Buffer, 'le', 8), // amount (u64)
            params.maxSolCost.toArrayLike(Buffer, 'le', 8) // max_sol_cost (u64)
        ]);
        // Account metas for buy instruction - order is critical!
        const keys = [
            { pubkey: params.buyer, isSigner: true, isWritable: true }, // user
            { pubkey: params.mint, isSigner: false, isWritable: false }, // mint
            { pubkey: params.bondingCurve, isSigner: false, isWritable: true }, // bondingCurve
            { pubkey: params.associatedBondingCurve, isSigner: false, isWritable: true }, // associatedBondingCurve
            { pubkey: params.userTokenAccount, isSigner: false, isWritable: true }, // associatedUser
            { pubkey: params.global, isSigner: false, isWritable: false }, // globalAccount
            { pubkey: web3_js_1.SystemProgram.programId, isSigner: false, isWritable: false }, // systemProgram
            { pubkey: spl_token_1.TOKEN_PROGRAM_ID, isSigner: false, isWritable: false }, // tokenProgram
            { pubkey: web3_js_1.SYSVAR_RENT_PUBKEY, isSigner: false, isWritable: false }, // rent
            { pubkey: address_provider_1.EVENT_AUTHORITY, isSigner: false, isWritable: false }, // eventAuthority
            { pubkey: pubkeys_1.PUMP_FUN_PROGRAM_ID, isSigner: false, isWritable: false } // program
        ];
        return new web3_js_1.TransactionInstruction({
            keys,
            programId: pubkeys_1.PUMP_FUN_PROGRAM_ID,
            data
        });
    }
    /**
     * Create a sell instruction for Pump.fun
     * @param params Sell instruction parameters
     * @returns TransactionInstruction for selling tokens
     */
    static createSellInstruction(params) {
        // Pump.fun sell instruction discriminator
        const discriminator = Buffer.from([51, 230, 133, 164, 1, 127, 131, 173]);
        // Serialize instruction data
        const data = Buffer.concat([
            discriminator,
            params.tokenAmount.toArrayLike(Buffer, 'le', 8), // token_amount (u64)
            params.minSolOutput.toArrayLike(Buffer, 'le', 8) // min_sol_output (u64)
        ]);
        // Account metas for sell instruction - order is critical!
        const keys = [
            { pubkey: params.seller, isSigner: true, isWritable: true }, // user
            { pubkey: params.mint, isSigner: false, isWritable: false }, // mint
            { pubkey: params.bondingCurve, isSigner: false, isWritable: true }, // bondingCurve
            { pubkey: params.associatedBondingCurve, isSigner: false, isWritable: true }, // associatedBondingCurve
            { pubkey: params.userTokenAccount, isSigner: false, isWritable: true }, // associatedUser
            { pubkey: params.global, isSigner: false, isWritable: false }, // globalAccount
            { pubkey: web3_js_1.SystemProgram.programId, isSigner: false, isWritable: false }, // systemProgram
            { pubkey: spl_token_1.TOKEN_PROGRAM_ID, isSigner: false, isWritable: false }, // tokenProgram
            { pubkey: address_provider_1.EVENT_AUTHORITY, isSigner: false, isWritable: false }, // eventAuthority
            { pubkey: pubkeys_1.PUMP_FUN_PROGRAM_ID, isSigner: false, isWritable: false } // program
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
    /**
     * Get sell instruction discriminator
     * @returns Sell instruction discriminator buffer
     */
    static getSellDiscriminator() {
        return Buffer.from([51, 230, 133, 164, 1, 127, 131, 173]);
    }
}
exports.PumpFunInstructionBuilder = PumpFunInstructionBuilder;
//# sourceMappingURL=instruction-builder.js.map