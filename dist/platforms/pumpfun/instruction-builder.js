"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PumpFunInstructionBuilder = void 0;
const web3_js_1 = require("@solana/web3.js");
const spl_token_1 = require("@solana/spl-token");
const bn_js_1 = __importDefault(require("bn.js"));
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
        // Pump.fun buy instruction discriminator (CORRECT from manual_buy.py)
        const discriminatorValue = BigInt('16927863322537952870');
        const discriminator = Buffer.alloc(8);
        discriminator.writeBigUInt64LE(discriminatorValue, 0);
        // Calculate token amount from SOL amount (estimate: 1 SOL = 1M tokens for simplicity)
        const estimatedTokenAmount = params.solAmount.mul(new bn_js_1.default(1000000)); // Rough estimate
        // Calculate max SOL cost with slippage (5% default)
        const maxSolCost = params.solAmount.mul(new bn_js_1.default(105)).div(new bn_js_1.default(100));
        // Serialize instruction data (CORRECT format from manual_buy.py)
        const data = Buffer.concat([
            discriminator,
            estimatedTokenAmount.toArrayLike(Buffer, 'le', 8), // token_amount (u64) - NOT sol_amount!
            maxSolCost.toArrayLike(Buffer, 'le', 8) // max_sol_cost (u64) - NOT min_token_amount!
        ]);
        // ✅ EXACT ACCOUNT ORDER FROM learning-examples/manual_buy.py 
        // Account ordering MUST match pump.fun program expectations (14 accounts total)
        const keys = [
            // 0. global: Global PDA (seed: "global")
            { pubkey: pubkeys_1.PUMP_GLOBAL_ACCOUNT, isSigner: false, isWritable: false },
            // 1. fee_recipient: Fee collection account (writable)
            { pubkey: pubkeys_1.PUMP_FEE_ACCOUNT, isSigner: false, isWritable: true },
            // 2. mint: Token mint account
            { pubkey: params.mint, isSigner: false, isWritable: false },
            // 3. bonding_curve: Bonding curve PDA (writable)
            { pubkey: params.bondingCurve, isSigner: false, isWritable: true },
            // 4. associated_bonding_curve: ATA for bonding curve (writable)
            { pubkey: params.associatedBondingCurve, isSigner: false, isWritable: true },
            // 5. associated_user: User's ATA for the token (writable) 
            { pubkey: params.userTokenAccount, isSigner: false, isWritable: true },
            // 6. user: Buyer account (writable, signer)
            { pubkey: params.buyer, isSigner: true, isWritable: true },
            // 7. system_program: System program
            { pubkey: web3_js_1.SystemProgram.programId, isSigner: false, isWritable: false },
            // 8. token_program: SPL Token program  
            { pubkey: spl_token_1.TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
            // 9. creator_vault: Creator vault PDA (writable)
            { pubkey: params.creatorVault, isSigner: false, isWritable: true },
            // 10. event_authority: Event authority PDA 
            { pubkey: pubkeys_1.PUMP_EVENT_AUTHORITY, isSigner: false, isWritable: false },
            // 11. program: The pump.fun program itself  
            { pubkey: pubkeys_1.PUMP_FUN_PROGRAM_ID, isSigner: false, isWritable: false },
            // 12. global_volume_accumulator: Global volume tracking PDA (writable)
            { pubkey: pubkeys_1.PUMP_GLOBAL_VOLUME_ACCUMULATOR, isSigner: false, isWritable: true },
            // 13. user_volume_accumulator: User volume tracking PDA (writable)
            { pubkey: (() => {
                    const [pda] = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("user_volume_accumulator"), params.buyer.toBuffer()], pubkeys_1.PUMP_FUN_PROGRAM_ID);
                    return pda;
                })(), isSigner: false, isWritable: true },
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