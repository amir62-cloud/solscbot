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
        var _a;
        // Pump.fun buy instruction discriminator (CORRECT from manual_buy.py)
        const discriminatorValue = BigInt('16927863322537952870');
        const discriminator = Buffer.alloc(8);
        discriminator.writeBigUInt64LE(discriminatorValue, 0);
        // Calculate token amount from SOL amount (estimate: 1 SOL = 1M tokens for simplicity)
        const estimatedTokenAmount = params.solAmount.mul(new bn_js_1.default(1000000)); // Rough estimate
        // Calculate max SOL cost with slippage (5% default)
        const maxSolCost = params.solAmount.mul(new bn_js_1.default(105)).div(new bn_js_1.default(100));
        // TASK 6: Verify instruction data format matches chain reference
        console.log(`[INSTRUCTION-BUILDER] Building instruction data:`);
        console.log(`[INSTRUCTION-BUILDER] - Discriminator: ${discriminatorValue} (0x${discriminator.toString('hex')})`);
        console.log(`[INSTRUCTION-BUILDER] - Estimated token amount: ${estimatedTokenAmount.toString()}`);
        console.log(`[INSTRUCTION-BUILDER] - Max SOL cost: ${maxSolCost.toString()}`);
        // Serialize instruction data (CORRECT format from manual_buy.py)
        const data = Buffer.concat([
            discriminator,
            estimatedTokenAmount.toArrayLike(Buffer, 'le', 8), // token_amount (u64) - NOT sol_amount!
            maxSolCost.toArrayLike(Buffer, 'le', 8) // max_sol_cost (u64) - NOT min_token_amount!
        ]);
        console.log(`[INSTRUCTION-BUILDER] Final instruction data (hex): ${data.toString('hex')}`);
        // Program ID - استفاده از environment variable یا default
        const PUMP_PROGRAM_ID = new web3_js_1.PublicKey(process.env.PUMP_PROGRAM_ID || '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');
        // TASK 5: Verify correct pump.fun program ID 
        const expectedProgramId = new web3_js_1.PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');
        console.log(`[INSTRUCTION-BUILDER] Using program ID: ${PUMP_PROGRAM_ID.toString()}`);
        if (!PUMP_PROGRAM_ID.equals(expectedProgramId)) {
            console.error('[INSTRUCTION-BUILDER] ERROR: Wrong pump.fun program ID!');
            console.error(`[INSTRUCTION-BUILDER] Expected: ${expectedProgramId.toString()}`);
            console.error(`[INSTRUCTION-BUILDER] Got: ${PUMP_PROGRAM_ID.toString()}`);
            throw new Error('Invalid pump.fun program ID - must be 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');
        }
        // CRITICAL FIX: Match exact account ordering from successful transaction
        // Reference: 4Y8jsjZK1aicTWbok5RfYrpoWxzUdiHnPf1NGguZFCxs9WhWkMwQQbrQKjY8zGtoXWWskQSHQRxf244ADwzgeZUC
        const orderedPubkeys = (_a = params.orderedAccounts) !== null && _a !== void 0 ? _a : [
            params.buyer, // 0. fee payer/user (5JzRjmLSy5YR4ReFRpCK9k3WuToUpc7vkBhWPyy89kQ4)
            params.mint, // 1. mint (A6qU9uDzLasLrfagw6UbpcSZJA1KvQXkF1Hcj8gtd4tX) 
            new web3_js_1.PublicKey('ADuUkR4vqLUMWXxW9gh6D6L8pMSawimctcNZ5pGwDcEt'), // 2. system receiver (from chain)
            params.bondingCurve, // 3. bonding curve (6NMajmB8Qd62fcefXLdVNa9pyrPAjRGpw6H7PVY7ax1G)
            params.associatedBondingCurve, // 4. associated bonding curve (HRc2goq9gvZzAeH8DbsD22WNRocKA7euzW2r4rn2JeUw)
            new web3_js_1.PublicKey('ComputeBudget111111111111111111111111111111'), // 5. compute budget program
            web3_js_1.SystemProgram.programId, // 6. system program (11111111111111111111111111111111)
            PUMP_PROGRAM_ID, // 7. pump program (6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P)
            params.userTokenAccount, // 8. user token account ATA (TSLvdd1pWpHVjahSpsvCXUbgwsL3JAcvokwaKt1eokM)
            new web3_js_1.PublicKey('4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf'), // 9. fee recipient
            pubkeys_1.METADATA_PROGRAM_ID, // 10. metadata program (metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s)
            spl_token_1.TOKEN_PROGRAM_ID, // 11. token program (TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA)
            new web3_js_1.PublicKey('ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL'), // 12. associated token program
            web3_js_1.SYSVAR_RENT_PUBKEY, // 13. rent sysvar
            (0, pubkeys_1.getGlobalVolumeAccumulatorAddress)() // 14. global volume accumulator (Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1)
        ];
        const keys = orderedPubkeys.map((pk, index) => {
            // CRITICAL FIX: Match exact flags from successful transaction 4Y8jsjZK1aic...
            let account;
            if (index === 0)
                account = { pubkey: pk, isSigner: true, isWritable: true }; // 0. fee payer/user (signer, writable)
            else if (index === 1)
                account = { pubkey: pk, isSigner: false, isWritable: true }; // 1. mint (writable for create)
            else if (index === 2)
                account = { pubkey: pk, isSigner: false, isWritable: true }; // 2. system receiver (writable)
            else if (index === 3)
                account = { pubkey: pk, isSigner: false, isWritable: true }; // 3. bonding_curve (writable)
            else if (index === 4)
                account = { pubkey: pk, isSigner: false, isWritable: true }; // 4. associated_bonding_curve (writable)
            else if (index === 5)
                account = { pubkey: pk, isSigner: false, isWritable: false }; // 5. compute budget program
            else if (index === 6)
                account = { pubkey: pk, isSigner: false, isWritable: false }; // 6. system_program
            else if (index === 7)
                account = { pubkey: pk, isSigner: false, isWritable: false }; // 7. pump_program  
            else if (index === 8)
                account = { pubkey: pk, isSigner: false, isWritable: true }; // 8. user_token_account (writable)
            else if (index === 9)
                account = { pubkey: pk, isSigner: false, isWritable: true }; // 9. fee_recipient (writable)
            else if (index === 10)
                account = { pubkey: pk, isSigner: false, isWritable: false }; // 10. metadata_program
            else if (index === 11)
                account = { pubkey: pk, isSigner: false, isWritable: false }; // 11. token_program
            else if (index === 12)
                account = { pubkey: pk, isSigner: false, isWritable: false }; // 12. associated_token_program
            else if (index === 13)
                account = { pubkey: pk, isSigner: false, isWritable: false }; // 13. rent_sysvar
            else if (index === 14)
                account = { pubkey: pk, isSigner: false, isWritable: true }; // 14. global_volume_accumulator (writable)
            else
                account = { pubkey: pk, isSigner: false, isWritable: false }; // default readonly
            // Log account flags for debugging
            console.log(`[INSTRUCTION-BUILDER] Account[${index}]: ${pk.toString().slice(0, 8)}... (signer: ${account.isSigner}, writable: ${account.isWritable})`);
            return account;
        });
        return new web3_js_1.TransactionInstruction({
            keys,
            programId: PUMP_PROGRAM_ID,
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