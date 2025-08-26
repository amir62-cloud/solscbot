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
     * Builds the buy instruction for the pump.fun program with the correct 15 accounts.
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
        // Account ordering MUST match pump.fun program expectations (15 accounts total)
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
            // 8. rent: Sysvar rent program
            { pubkey: web3_js_1.SYSVAR_RENT_PUBKEY, isSigner: false, isWritable: false },
            // 9. token_program: SPL Token program  
            { pubkey: spl_token_1.TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
            // 10. creator_vault: Creator vault PDA (writable)
            { pubkey: params.creatorVault, isSigner: false, isWritable: true },
            // 11. event_authority: Event authority PDA 
            { pubkey: pubkeys_1.PUMP_EVENT_AUTHORITY, isSigner: false, isWritable: false },
            // 12. program: The pump.fun program itself  
            { pubkey: pubkeys_1.PUMP_FUN_PROGRAM_ID, isSigner: false, isWritable: false },
            // 13. global_volume_accumulator: Global volume tracking PDA (writable)
            { pubkey: (0, pubkeys_1.getGlobalVolumeAccumulatorAddress)(), isSigner: false, isWritable: true },
            // 14. user_volume_accumulator: User volume tracking PDA (writable)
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
     * Build buy instruction with dynamic creator and AMM support
     * @param connection Solana connection
     * @param buyer Buyer public key
     * @param mint Token mint public key
     * @param amount SOL amount to spend
     * @param creator Creator public key (from token info or transaction)
     * @param isAmm Whether token has migrated to AMM
     * @param transactionSignature Optional transaction signature for enhanced creator vault finding
     * @returns Buy transaction instruction
     */
    static async buildBuyInstructionWithCreator(connection, buyer, mint, amount, creator, isAmm = false, transactionSignature) {
        try {
            let creatorVault;
            let additionalAccounts = [];
            let programId = pubkeys_1.PUMP_PROGRAM_ID;
            if (isAmm) {
                // Token has migrated to AMM - use standard PDA
                programId = pubkeys_1.AMM_PROGRAM_ID;
                [creatorVault] = (0, pubkeys_1.getCreatorVaultPdaAmm)(creator, mint);
                const [authority] = (0, pubkeys_1.getCreatorVaultAuthorityPda)(creator);
                const ata = (0, pubkeys_1.getCreatorVaultAta)(creatorVault, mint);
                additionalAccounts = [
                    { pubkey: authority, isSigner: false, isWritable: true },
                    { pubkey: ata, isSigner: false, isWritable: true }
                ];
            }
            else {
                // Token still in pump phase - use enhanced finding
                creatorVault = await (0, pubkeys_1.findCreatorVaultAddress)(connection, mint, creator, transactionSignature);
            }
            // Convert amount to BN
            const solAmount = new bn_js_1.default(amount * 1000000000); // Convert SOL to lamports
            const estimatedTokenAmount = solAmount.mul(new bn_js_1.default(1000000)); // Estimate tokens
            const maxSolCost = solAmount.mul(new bn_js_1.default(105)).div(new bn_js_1.default(100)); // 5% slippage
            // Create instruction data
            const discriminatorValue = BigInt('16927863322537952870');
            const discriminator = Buffer.alloc(8);
            discriminator.writeBigUInt64LE(discriminatorValue, 0);
            const data = Buffer.concat([
                discriminator,
                estimatedTokenAmount.toArrayLike(Buffer, 'le', 8),
                maxSolCost.toArrayLike(Buffer, 'le', 8)
            ]);
            // Create base accounts
            const keys = [
                { pubkey: pubkeys_1.PUMP_GLOBAL_ACCOUNT, isSigner: false, isWritable: false },
                { pubkey: pubkeys_1.PUMP_FEE_ACCOUNT, isSigner: false, isWritable: true },
                { pubkey: mint, isSigner: false, isWritable: false },
                // Additional accounts will be added based on pump/AMM mode
                { pubkey: buyer, isSigner: true, isWritable: true },
                { pubkey: web3_js_1.SystemProgram.programId, isSigner: false, isWritable: false },
                { pubkey: spl_token_1.TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
                { pubkey: creatorVault, isSigner: false, isWritable: true },
                ...additionalAccounts
            ];
            return new web3_js_1.TransactionInstruction({
                keys,
                programId,
                data
            });
        }
        catch (error) {
            console.error('Error building buy instruction with creator:', error);
            throw error;
        }
    }
    /**
     * Build buy instruction with dynamic creator extraction and AMM support
     * @param connection Solana connection
     * @param buyer Buyer public key
     * @param mint Token mint public key
     * @param amount SOL amount to spend
     * @param txSignature Transaction signature to extract creator from
     * @param isAmm Whether token has migrated to AMM
     * @returns Buy transaction instruction
     */
    static async buildBuyInstruction(connection, buyer, mint, amount, txSignature, isAmm = false) {
        try {
            // Extract creator dynamically from transaction logs
            const creator = await (0, pubkeys_1.getCreatorFromLog)(connection, txSignature);
            return await this.buildBuyInstructionWithCreator(connection, buyer, mint, amount, creator, isAmm);
        }
        catch (error) {
            console.error('Error building buy instruction:', error);
            throw error;
        }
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