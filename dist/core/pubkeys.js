"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PUMP_FUN_EVENT_AUTHORITY = exports.PUMP_FUN_FEE = exports.PUMP_FUN_GLOBAL = exports.PUMP_EVENT_AUTHORITY = exports.PUMP_FEE_ACCOUNT = exports.PUMP_GLOBAL_ACCOUNT = exports.PUMP_GLOBAL_VOLUME_ACCUMULATOR = exports.METADATA_PROGRAM_ID = exports.PUMP_PROGRAM_ID = exports.AMM_PROGRAM_ID = exports.PUMP_FUN_PROGRAM_ID = exports.SYSVAR_RENT_ID = exports.SPL_ASSOCIATED_TOKEN_PROGRAM_ID = exports.SPL_TOKEN_PROGRAM_ID = exports.SYSTEM_PROGRAM_ID = exports.TOKEN_DECIMALS = exports.LAMPORTS_PER_SOL = void 0;
exports.getCreatorFromLog = getCreatorFromLog;
exports.findEventAuthorityPda = findEventAuthorityPda;
exports.findBondingCurvePda = findBondingCurvePda;
exports.getCreatorVaultPdaPump = getCreatorVaultPdaPump;
exports.getCreatorVaultPdaAmm = getCreatorVaultPdaAmm;
exports.getCreatorVaultAuthorityPda = getCreatorVaultAuthorityPda;
exports.getCreatorVaultAta = getCreatorVaultAta;
exports.findCreatorVaultPda = findCreatorVaultPda;
exports.findGlobalVolumeAccumulatorPda = findGlobalVolumeAccumulatorPda;
exports.findUserVolumeAccumulatorPda = findUserVolumeAccumulatorPda;
exports.getAssociatedBondingCurve = getAssociatedBondingCurve;
exports.findMetadataPda = findMetadataPda;
exports.getAta = getAta;
exports.getPumpFunBuyAddresses = getPumpFunBuyAddresses;
exports.getRequiredAddressesForBuy = getRequiredAddressesForBuy;
const web3_js_1 = require("@solana/web3.js");
const spl_token_1 = require("@solana/spl-token");
const idl_1 = require("../idl");
// Constants
exports.LAMPORTS_PER_SOL = 1000000000;
exports.TOKEN_DECIMALS = 6;
// Core programs
exports.SYSTEM_PROGRAM_ID = web3_js_1.SystemProgram.programId;
exports.SPL_TOKEN_PROGRAM_ID = spl_token_1.TOKEN_PROGRAM_ID;
exports.SPL_ASSOCIATED_TOKEN_PROGRAM_ID = spl_token_1.ASSOCIATED_TOKEN_PROGRAM_ID;
exports.SYSVAR_RENT_ID = web3_js_1.SYSVAR_RENT_PUBKEY;
// Pump.fun program
exports.PUMP_FUN_PROGRAM_ID = new web3_js_1.PublicKey(idl_1.PUMP_FUN_PROGRAM_ADDRESS);
// AMM Program ID for migrated tokens
exports.AMM_PROGRAM_ID = new web3_js_1.PublicKey('Amg52Np3QWo74twduwc35ZzQH4XYP3x8qSf1yMLUT9WJ');
exports.PUMP_PROGRAM_ID = new web3_js_1.PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');
// Metaplex metadata program
exports.METADATA_PROGRAM_ID = new web3_js_1.PublicKey('metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s');
// Global Volume Accumulator - ثابت جدید و حیاتی
exports.PUMP_GLOBAL_VOLUME_ACCUMULATOR = new web3_js_1.PublicKey('Hq2wp8uJ9jCPsYgNHex8RtqdvMPfVGoYwjvF1ATiwn2Y');
// Pump.fun Fixed Addresses (Updated based on real transaction analysis)
exports.PUMP_GLOBAL_ACCOUNT = new web3_js_1.PublicKey('4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf'); // 🔥 REAL PUMP-OWNED GLOBAL!
exports.PUMP_FEE_ACCOUNT = new web3_js_1.PublicKey('62qc2CNXwrYqQScmEdiZFFAnJR262PxWEuNQtxfafNgV'); // 🔥 REAL FEE ACCOUNT from successful tx!
exports.PUMP_EVENT_AUTHORITY = new web3_js_1.PublicKey('Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1');
// Legacy aliases for backward compatibility
exports.PUMP_FUN_GLOBAL = exports.PUMP_GLOBAL_ACCOUNT;
exports.PUMP_FUN_FEE = exports.PUMP_FEE_ACCOUNT;
exports.PUMP_FUN_EVENT_AUTHORITY = exports.PUMP_EVENT_AUTHORITY;
/**
 * Extract creator from transaction logs dynamically
 * @param connection Solana connection
 * @param txSignature Transaction signature
 * @returns Creator public key
 */
async function getCreatorFromLog(connection, txSignature) {
    var _a, _b, _c, _d;
    try {
        const tx = await connection.getParsedTransaction(txSignature, {
            commitment: 'confirmed',
            maxSupportedTransactionVersion: 0
        });
        if (!tx || !tx.meta || !tx.meta.logMessages) {
            throw new Error('Transaction not found or no logs available');
        }
        // Look for creator in transaction logs
        const logLine = tx.meta.logMessages.find(log => log.includes('Creator:') ||
            log.includes('user:') ||
            log.includes('initializer:') ||
            log.includes('authority:'));
        if (!logLine) {
            throw new Error('Creator not found in transaction logs');
        }
        // Extract creator address from log
        let creatorStr = '';
        if (logLine.includes('Creator:')) {
            creatorStr = (_a = logLine.split('Creator:')[1]) === null || _a === void 0 ? void 0 : _a.trim().split(' ')[0];
        }
        else if (logLine.includes('user:')) {
            creatorStr = (_b = logLine.split('user:')[1]) === null || _b === void 0 ? void 0 : _b.trim().split(' ')[0];
        }
        else if (logLine.includes('initializer:')) {
            creatorStr = (_c = logLine.split('initializer:')[1]) === null || _c === void 0 ? void 0 : _c.trim().split(' ')[0];
        }
        else if (logLine.includes('authority:')) {
            creatorStr = (_d = logLine.split('authority:')[1]) === null || _d === void 0 ? void 0 : _d.trim().split(' ')[0];
        }
        if (!creatorStr || creatorStr.length < 32) {
            throw new Error('Invalid creator address in logs');
        }
        return new web3_js_1.PublicKey(creatorStr);
    }
    catch (error) {
        console.error('Error extracting creator from logs:', error);
        throw error;
    }
}
/**
 * Find Event Authority PDA for Pump.fun program (backup method)
 * @returns [PublicKey, bump]
 */
function findEventAuthorityPda() {
    return web3_js_1.PublicKey.findProgramAddressSync([Buffer.from('__event_authority')], exports.PUMP_FUN_PROGRAM_ID);
}
/**
 * Find Bonding Curve PDA for a mint
 * @param mint The mint public key
 * @returns [PublicKey, bump]
 */
function findBondingCurvePda(mint) {
    return web3_js_1.PublicKey.findProgramAddressSync([Buffer.from('bonding-curve'), mint.toBuffer()], exports.PUMP_FUN_PROGRAM_ID);
}
/**
 * Find creator vault PDA for Pump program
 * @param creator Creator public key
 * @returns [PublicKey, bump]
 */
function getCreatorVaultPdaPump(creator) {
    return web3_js_1.PublicKey.findProgramAddressSync([Buffer.from('creator-vault'), creator.toBuffer()], exports.PUMP_PROGRAM_ID);
}
/**
 * Find creator vault PDA for AMM program (migrated tokens)
 * @param creator Creator public key
 * @returns [PublicKey, bump]
 */
function getCreatorVaultPdaAmm(creator) {
    return web3_js_1.PublicKey.findProgramAddressSync([Buffer.from('creator_vault'), creator.toBuffer()], exports.AMM_PROGRAM_ID);
}
/**
 * Find creator vault authority PDA for AMM program
 * @param creator Creator public key
 * @returns [PublicKey, bump]
 */
function getCreatorVaultAuthorityPda(creator) {
    return web3_js_1.PublicKey.findProgramAddressSync([Buffer.from('creator_vault_authority'), creator.toBuffer()], exports.AMM_PROGRAM_ID);
}
/**
 * Get creator vault ATA (Associated Token Account)
 * @param creatorVault Creator vault public key
 * @param mint Token mint public key
 * @returns ATA public key
 */
function getCreatorVaultAta(creatorVault, mint) {
    return (0, spl_token_1.getAssociatedTokenAddressSync)(mint, creatorVault, true);
}
/**
 * Find creator vault PDA (legacy - for backward compatibility)
 */
function findCreatorVaultPda(creator) {
    return getCreatorVaultPdaPump(creator);
}
/**
 * Find global volume accumulator PDA based on official pump.fun documentation
 * From: https://github.com/chainstacklabs/pumpfun-bonkfun-bot/blob/main/learning-examples/manual_buy.py
 * def _find_global_volume_accumulator() -> Pubkey:
 *     derived_address, _ = Pubkey.find_program_address(
 *         [b"global_volume_accumulator"],
 *         PUMP_PROGRAM,
 *     )
 */
function findGlobalVolumeAccumulatorPda() {
    const [address] = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from('global_volume_accumulator')], exports.PUMP_FUN_PROGRAM_ID);
    return address;
}
/**
 * Find user volume accumulator PDA based on official pump.fun documentation
 * From: https://github.com/chainstacklabs/pumpfun-bonkfun-bot/blob/main/learning-examples/manual_buy.py
 * def _find_user_volume_accumulator(user: Pubkey) -> Pubkey:
 *     derived_address, _ = Pubkey.find_program_address(
 *         [b"user_volume_accumulator", bytes(user)],
 *         PUMP_PROGRAM,
 *     )
 */
function findUserVolumeAccumulatorPda(user) {
    const [address] = web3_js_1.PublicKey.findProgramAddressSync([
        Buffer.from('user_volume_accumulator'),
        user.toBuffer()
    ], exports.PUMP_FUN_PROGRAM_ID);
    return address;
}
/**
 * Get Associated Bonding Curve (ATA of bonding curve for the token)
 * This is an Associated Token Account (ATA) calculation, not a PDA
 * @param mint The mint public key
 * @param bondingCurve The bonding curve public key
 * @returns The public key of the associated token account
 */
function getAssociatedBondingCurve(mint, bondingCurve) {
    // This is the CORRECT way to get an ATA. The previous implementation was wrong.
    return (0, spl_token_1.getAssociatedTokenAddressSync)(mint, bondingCurve, true);
}
/**
 * Find Metadata PDA for a mint (Metaplex standard)
 * @param mint The mint public key
 * @returns [PublicKey, bump]
 */
function findMetadataPda(mint) {
    return web3_js_1.PublicKey.findProgramAddressSync([
        Buffer.from('metadata'),
        exports.METADATA_PROGRAM_ID.toBuffer(),
        mint.toBuffer()
    ], exports.METADATA_PROGRAM_ID);
}
/**
 * Get Associated Token Address for mint and owner
 * @param mint The mint public key
 * @param owner The owner public key
 * @returns Associated Token Address
 */
function getAta(mint, owner) {
    return (0, spl_token_1.getAssociatedTokenAddressSync)(mint, owner, false, exports.SPL_TOKEN_PROGRAM_ID, exports.SPL_ASSOCIATED_TOKEN_PROGRAM_ID);
}
/**
 * Gets all required addresses for a pump.fun buy instruction based on official documentation.
 * This is the single source of truth for buy-side addresses.
 *
 * @param mint The token mint address.
 * @param creator The creator's public key (from token info).
 * @param buyer The buyer's public key.
 * @returns An object containing all necessary public keys for the transaction.
 */
function getPumpFunBuyAddresses(mint, creator, buyer) {
    const [bondingCurve] = findBondingCurvePda(mint);
    const associatedBondingCurve = getAssociatedBondingCurve(mint, bondingCurve);
    const associatedUser = getAta(mint, buyer);
    const [creatorVault] = findCreatorVaultPda(creator);
    const userVolumeAccumulator = findUserVolumeAccumulatorPda(buyer);
    const globalVolumeAccumulator = findGlobalVolumeAccumulatorPda();
    return {
        // Fixed addresses from constants
        global: exports.PUMP_GLOBAL_ACCOUNT,
        feeRecipient: exports.PUMP_FEE_ACCOUNT,
        eventAuthority: exports.PUMP_EVENT_AUTHORITY,
        // Calculated PDAs and ATAs
        bondingCurve,
        associatedBondingCurve,
        associatedUser,
        creatorVault,
        userVolumeAccumulator,
        globalVolumeAccumulator,
        // Direct references
        mint,
        user: buyer,
        // Programs
        systemProgram: exports.SYSTEM_PROGRAM_ID,
        tokenProgram: exports.SPL_TOKEN_PROGRAM_ID,
        rent: exports.SYSVAR_RENT_ID,
        pumpProgram: exports.PUMP_FUN_PROGRAM_ID,
    };
}
/**
 * Get all required addresses for a buy instruction (compatibility wrapper)
 * @deprecated Use getPumpFunBuyAddresses instead
 */
function getRequiredAddressesForBuy(mint, creator, buyer) {
    return getPumpFunBuyAddresses(mint, creator, buyer);
}
//# sourceMappingURL=pubkeys.js.map