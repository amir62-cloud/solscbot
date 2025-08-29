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
class PumpFunInstructionBuilder {
    static createBuyInstruction(params) {
        const discriminator = Buffer.alloc(8);
        discriminator.writeBigUInt64LE(BigInt("4631303335463105766"), 0);
        const estimatedTokenAmount = params.solAmount.mul(new bn_js_1.default(1000000));
        const maxSolCost = params.solAmount.mul(new bn_js_1.default(105)).div(new bn_js_1.default(100));
        console.log(`[INSTRUCTION-BUILDER] Building instruction data:`);
        console.log(`[INSTRUCTION-BUILDER] - Discriminator: 4631303335463105766 (0x${discriminator.toString('hex')})`);
        console.log(`[INSTRUCTION-BUILDER] - Estimated token amount: ${estimatedTokenAmount.toString()}`);
        console.log(`[INSTRUCTION-BUILDER] - Max SOL cost: ${maxSolCost.toString()}`);
        const data = Buffer.concat([
            discriminator,
            estimatedTokenAmount.toArrayLike(Buffer, 'le', 8),
            maxSolCost.toArrayLike(Buffer, 'le', 8)
        ]);
        console.log(`[INSTRUCTION-BUILDER] Final instruction data (hex): ${data.toString('hex')}`);
        const PUMP_PROGRAM_ID = new web3_js_1.PublicKey(process.env.PUMP_PROGRAM_ID || '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');
        const expectedProgramId = new web3_js_1.PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');
        console.log(`[INSTRUCTION-BUILDER] Using program ID: ${PUMP_PROGRAM_ID.toString()}`);
        if (!PUMP_PROGRAM_ID.equals(expectedProgramId)) {
            console.error('[INSTRUCTION-BUILDER] ERROR: Wrong pump.fun program ID!');
            console.error(`[INSTRUCTION-BUILDER] Expected: ${expectedProgramId.toString()}`);
            console.error(`[INSTRUCTION-BUILDER] Got: ${PUMP_PROGRAM_ID.toString()}`);
            throw new Error('Invalid pump.fun program ID - must be 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');
        }
        const orderedPubkeys = params.orderedAccounts ?? [
            pubkeys_1.PUMP_GLOBAL_ACCOUNT,
            pubkeys_1.PUMP_FEE_ACCOUNT,
            params.mint,
            params.bondingCurve,
            params.associatedBondingCurve,
            params.userTokenAccount,
            params.buyer,
            web3_js_1.SystemProgram.programId,
            new web3_js_1.PublicKey('GPCSMjf1UEz7rojEGnYwti5a2uPhxN7og16Zfa459v1p'),
            spl_token_1.TOKEN_PROGRAM_ID,
            pubkeys_1.PUMP_EVENT_AUTHORITY,
            PUMP_PROGRAM_ID
        ];
        const keys = orderedPubkeys.map((pk, index) => {
            let account;
            if (index === 0)
                account = { pubkey: pk, isSigner: false, isWritable: false };
            else if (index === 1)
                account = { pubkey: pk, isSigner: false, isWritable: true };
            else if (index === 2)
                account = { pubkey: pk, isSigner: false, isWritable: false };
            else if (index === 3)
                account = { pubkey: pk, isSigner: false, isWritable: true };
            else if (index === 4)
                account = { pubkey: pk, isSigner: false, isWritable: true };
            else if (index === 5)
                account = { pubkey: pk, isSigner: false, isWritable: true };
            else if (index === 6)
                account = { pubkey: pk, isSigner: true, isWritable: true };
            else if (index === 7)
                account = { pubkey: pk, isSigner: false, isWritable: false };
            else if (index === 8)
                account = { pubkey: pk, isSigner: false, isWritable: false };
            else if (index === 9)
                account = { pubkey: pk, isSigner: false, isWritable: false };
            else if (index === 10)
                account = { pubkey: pk, isSigner: false, isWritable: false };
            else if (index === 11)
                account = { pubkey: pk, isSigner: false, isWritable: false };
            else
                account = { pubkey: pk, isSigner: false, isWritable: false };
            console.log(`[INSTRUCTION-BUILDER] Account[${index}]: ${pk.toString().slice(0, 8)}... (signer: ${account.isSigner}, writable: ${account.isWritable})`);
            return account;
        });
        return new web3_js_1.TransactionInstruction({
            keys,
            programId: PUMP_PROGRAM_ID,
            data
        });
    }
    static async buildBuyInstructionWithCreator(connection, buyer, mint, amount, creator, isAmm = false, transactionSignature) {
        try {
            let creatorVault;
            let additionalAccounts = [];
            let programId = pubkeys_1.PUMP_PROGRAM_ID;
            if (isAmm) {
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
                creatorVault = await (0, pubkeys_1.findCreatorVaultAddress)(connection, mint, creator, transactionSignature);
            }
            const solAmount = new bn_js_1.default(amount * 1000000000);
            const estimatedTokenAmount = solAmount.mul(new bn_js_1.default(1000000));
            const maxSolCost = solAmount.mul(new bn_js_1.default(105)).div(new bn_js_1.default(100));
            const discriminatorValue = BigInt('12502976635542562355');
            const discriminator = Buffer.alloc(8);
            discriminator.writeBigUInt64LE(discriminatorValue, 0);
            const data = Buffer.concat([
                discriminator,
                estimatedTokenAmount.toArrayLike(Buffer, 'le', 8),
                maxSolCost.toArrayLike(Buffer, 'le', 8)
            ]);
            const keys = [
                { pubkey: pubkeys_1.PUMP_GLOBAL_ACCOUNT, isSigner: false, isWritable: false },
                { pubkey: pubkeys_1.PUMP_FEE_ACCOUNT, isSigner: false, isWritable: true },
                { pubkey: mint, isSigner: false, isWritable: false },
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
    static async buildBuyInstruction(connection, buyer, mint, amount, txSignature, isAmm = false) {
        try {
            const creator = await (0, pubkeys_1.getCreatorFromLog)(connection, txSignature);
            return await this.buildBuyInstructionWithCreator(connection, buyer, mint, amount, creator, isAmm);
        }
        catch (error) {
            console.error('Error building buy instruction:', error);
            throw error;
        }
    }
    static getBuyDiscriminator() {
        return Buffer.from([102, 6, 61, 18, 1, 218, 235, 234]);
    }
}
exports.PumpFunInstructionBuilder = PumpFunInstructionBuilder;
//# sourceMappingURL=instruction-builder.js.map