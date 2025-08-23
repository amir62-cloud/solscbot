"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PUMP_FUN_EVENT_AUTHORITY = exports.PUMP_FUN_FEE = exports.PUMP_FUN_GLOBAL = exports.PUMP_EVENT_AUTHORITY = exports.PUMP_FEE_ACCOUNT = exports.PUMP_GLOBAL_ACCOUNT = exports.PUMP_GLOBAL_VOLUME_ACCUMULATOR = exports.METADATA_PROGRAM_ID = exports.PUMP_FUN_PROGRAM_ID = exports.SYSVAR_RENT_ID = exports.SPL_ASSOCIATED_TOKEN_PROGRAM_ID = exports.SPL_TOKEN_PROGRAM_ID = exports.SYSTEM_PROGRAM_ID = exports.TOKEN_DECIMALS = exports.LAMPORTS_PER_SOL = void 0;
exports.findEventAuthorityPda = findEventAuthorityPda;
exports.findBondingCurvePda = findBondingCurvePda;
exports.findCreatorVaultPda = findCreatorVaultPda;
exports.findGlobalVolumeAccumulatorPda = findGlobalVolumeAccumulatorPda;
exports.findUserVolumeAccumulatorPda = findUserVolumeAccumulatorPda;
exports.getAssociatedBondingCurve = getAssociatedBondingCurve;
exports.findMetadataPda = findMetadataPda;
exports.getAta = getAta;
exports.getCreatorFromBondingCurve = getCreatorFromBondingCurve;
exports.calculateBuyAddresses = calculateBuyAddresses;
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
 * Find creator vault PDA based on official pump.fun documentation
 * From: https://github.com/chainstacklabs/pumpfun-bonkfun-bot/blob/main/learning-examples/manual_buy.py
 * def _find_creator_vault(creator: Pubkey) -> Pubkey:
 *     derived_address, _ = Pubkey.find_program_address(
 *         [b"creator-vault", bytes(creator)],
 *         PUMP_PROGRAM,
 *     )
 */
function findCreatorVaultPda(creator) {
    return web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("creator-vault"), creator.toBuffer()], exports.PUMP_FUN_PROGRAM_ID);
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
 * Get creator address from bonding curve account data
 */
async function getCreatorFromBondingCurve(connection, bondingCurve) {
    try {
        const accountInfo = await connection.getAccountInfo(bondingCurve);
        if (!accountInfo || !accountInfo.data) {
            throw new Error('Bonding curve account not found');
        }
        // Skip discriminator (8 bytes) and other fields to get to creator field
        // Based on the bonding curve structure:
        // virtual_token_reserves (8) + virtual_sol_reserves (8) + real_token_reserves (8) 
        // + real_sol_reserves (8) + token_total_supply (8) + complete (1) = 41 bytes
        // Creator field starts at offset 8 + 41 = 49 bytes
        const creatorOffset = 8 + 40 + 8 + 1; // 8 discriminator + 5*8 fields + 1 bool = 57
        if (accountInfo.data.length < creatorOffset + 32) {
            throw new Error('Invalid bonding curve data length');
        }
        const creatorBytes = accountInfo.data.slice(creatorOffset, creatorOffset + 32);
        return new web3_js_1.PublicKey(creatorBytes);
    }
    catch (error) {
        console.error('Error getting creator from bonding curve:', error);
        throw error;
    }
}
/**
 * Calculate all pump.fun addresses needed for a buy instruction
 * @param mint The token mint address
 * @param buyer The buyer's public key
 */
async function calculateBuyAddresses(mint, buyer, connection) {
    // 1. Global volume accumulator (calculated PDA)
    const globalVolumeAccumulator = findGlobalVolumeAccumulatorPda();
    // 2. User volume accumulator (calculated PDA)
    const userVolumeAccumulator = findUserVolumeAccumulatorPda(buyer);
    // 3. Bonding curve for the mint
    const [bondingCurve] = findBondingCurvePda(mint);
    // 4. Get creator from bonding curve state
    const creator = await getCreatorFromBondingCurve(connection, bondingCurve);
    // 5. Associated bonding curve (token account)
    const associatedBondingCurve = getAssociatedBondingCurve(mint, bondingCurve);
    // 6. Associated user (buyer's token account)
    const associatedUser = getAta(mint, buyer);
    // 7. Metadata PDA
    const [metadata] = findMetadataPda(mint);
    // 8. Creator vault PDA
    const [creatorVault] = findCreatorVaultPda(creator);
    return {
        // Fixed addresses
        global: exports.PUMP_GLOBAL_ACCOUNT,
        feeRecipient: exports.PUMP_FEE_ACCOUNT,
        eventAuthority: exports.PUMP_EVENT_AUTHORITY,
        // Calculated PDAs
        globalVolumeAccumulator,
        userVolumeAccumulator,
        bondingCurve,
        associatedBondingCurve,
        associatedUser,
        metadata,
        creatorVault,
        // Direct references
        mint,
        user: buyer,
        // Programs
        systemProgram: exports.SYSTEM_PROGRAM_ID,
        tokenProgram: exports.SPL_TOKEN_PROGRAM_ID,
        associatedTokenProgram: exports.SPL_ASSOCIATED_TOKEN_PROGRAM_ID,
        rent: exports.SYSVAR_RENT_ID,
        pumpProgram: exports.PUMP_FUN_PROGRAM_ID,
    };
}
/**
 * Get all required addresses for a buy instruction (compatibility wrapper)
 * @deprecated Use calculateBuyAddresses instead
 */
function getRequiredAddressesForBuy(mint, buyer, creator) {
    // For now, use a synchronous version that doesn't fetch creator from bonding curve
    // This is a temporary solution until we can update all callers to use async version
    // 1. Global volume accumulator (calculated PDA)
    const globalVolumeAccumulator = findGlobalVolumeAccumulatorPda();
    // 2. User volume accumulator (calculated PDA)
    const userVolumeAccumulator = findUserVolumeAccumulatorPda(buyer);
    // 3. Bonding curve for the mint
    const [bondingCurve] = findBondingCurvePda(mint);
    // 4. Associated bonding curve (token account)
    const associatedBondingCurve = getAssociatedBondingCurve(mint, bondingCurve);
    // 5. Associated user (buyer's token account)
    const associatedUser = getAta(mint, buyer);
    // 6. Metadata PDA
    const [metadata] = findMetadataPda(mint);
    // 7. Creator vault PDA
    const [creatorVault] = findCreatorVaultPda(creator);
    return {
        // Fixed addresses
        global: exports.PUMP_GLOBAL_ACCOUNT,
        feeRecipient: exports.PUMP_FEE_ACCOUNT,
        eventAuthority: exports.PUMP_EVENT_AUTHORITY,
        // Calculated PDAs
        globalVolumeAccumulator,
        userVolumeAccumulator,
        bondingCurve,
        associatedBondingCurve,
        associatedUser,
        metadata,
        creatorVault,
        // Direct references
        mint,
        user: buyer,
        // Programs
        systemProgram: exports.SYSTEM_PROGRAM_ID,
        tokenProgram: exports.SPL_TOKEN_PROGRAM_ID,
        associatedTokenProgram: exports.SPL_ASSOCIATED_TOKEN_PROGRAM_ID,
        rent: exports.SYSVAR_RENT_ID,
        pumpProgram: exports.PUMP_FUN_PROGRAM_ID,
    };
}
//# sourceMappingURL=pubkeys.js.map