"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SystemAddresses = exports.PUMP_FUN_EVENT_AUTHORITY = exports.PUMP_FUN_FEE = exports.PUMP_FUN_GLOBAL = exports.PUMP_EVENT_AUTHORITY = exports.PUMP_FEE_ACCOUNT = exports.PUMP_GLOBAL_ACCOUNT = exports.PUMP_GLOBAL_VOLUME_ACCUMULATOR = exports.METADATA_PROGRAM_ID = exports.PUMP_FUN_PROGRAM_ID = exports.SYSVAR_RENT_ID = exports.SPL_ASSOCIATED_TOKEN_PROGRAM_ID = exports.SPL_TOKEN_PROGRAM_ID = exports.SYSTEM_PROGRAM_ID = exports.TOKEN_DECIMALS = exports.LAMPORTS_PER_SOL = void 0;
exports.findEventAuthorityPda = findEventAuthorityPda;
exports.findBondingCurvePda = findBondingCurvePda;
exports.findCreatorVaultPda = findCreatorVaultPda;
exports.findAssociatedBondingCurvePda = findAssociatedBondingCurvePda;
exports.findMetadataPda = findMetadataPda;
exports.getAta = getAta;
exports.findUserVolumeAccumulatorPda = findUserVolumeAccumulatorPda;
exports.findUserSpecificAccountPda = findUserSpecificAccountPda;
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
 * Find creator vault PDA (based on Chainstack Labs reference)
 * @param creator Creator public key
 * @returns [PublicKey, bump]
 */
function findCreatorVaultPda(creator) {
    return web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("creator-vault"), creator.toBuffer()], exports.PUMP_FUN_PROGRAM_ID);
}
/**
 * Find Associated Bonding Curve (ATA of bonding curve for the token)
 * This is an Associated Token Account (ATA) calculation, not a PDA
 * @param mint The mint public key
 * @param bondingCurve The bonding curve public key
 * @returns [PublicKey, bump]
 */
function findAssociatedBondingCurvePda(mint, bondingCurve) {
    return web3_js_1.PublicKey.findProgramAddressSync([
        bondingCurve.toBuffer(),
        exports.SPL_TOKEN_PROGRAM_ID.toBuffer(),
        mint.toBuffer(),
    ], exports.SPL_ASSOCIATED_TOKEN_PROGRAM_ID);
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
 * System program addresses for common use
 */
exports.SystemAddresses = {
    SYSTEM_PROGRAM: exports.SYSTEM_PROGRAM_ID,
    TOKEN_PROGRAM: exports.SPL_TOKEN_PROGRAM_ID,
    ASSOCIATED_TOKEN_PROGRAM: exports.SPL_ASSOCIATED_TOKEN_PROGRAM_ID,
    RENT_SYSVAR: exports.SYSVAR_RENT_ID,
    PUMP_FUN_PROGRAM: exports.PUMP_FUN_PROGRAM_ID,
    METADATA_PROGRAM: exports.METADATA_PROGRAM_ID
};
/**
 * Find User Volume Accumulator PDA
 * This appears to be a user-specific account for tracking volume
 */
function findUserVolumeAccumulatorPda(user) {
    return web3_js_1.PublicKey.findProgramAddressSync([
        Buffer.from("volume_accumulator"),
        user.toBuffer()
    ], exports.PUMP_FUN_PROGRAM_ID);
}
/**
 * Find User Specific Account PDA
 * This appears to be a user-specific account for additional user data
 */
function findUserSpecificAccountPda(user) {
    return web3_js_1.PublicKey.findProgramAddressSync([
        Buffer.from("user_stats"),
        user.toBuffer()
    ], exports.PUMP_FUN_PROGRAM_ID);
}
/**
 * Get all required addresses for a Pump.fun buy operation
 * This replaces the functionality of PumpFunAddressProvider
 * @param mint Token mint address
 * @param buyer Buyer's wallet public key
 * @param creator Creator public key (needed for creator vault)
 * @returns Object containing all required addresses
 */
function getRequiredAddressesForBuy(mint, buyer, creator) {
    const [bondingCurve] = findBondingCurvePda(mint);
    const [creatorVault] = findCreatorVaultPda(creator);
    const [associatedBondingCurve] = findAssociatedBondingCurvePda(mint, bondingCurve);
    const [userVolumeAccumulator] = findUserVolumeAccumulatorPda(buyer);
    const [userSpecificAccount] = findUserSpecificAccountPda(buyer);
    const userTokenAccount = getAta(mint, buyer);
    return {
        mint,
        bondingCurve,
        associatedBondingCurve,
        userTokenAccount,
        userVolumeAccumulator, // ✅ اضافه کردن user volume accumulator
        userSpecificAccount, // ✅ اضافه کردن user specific account
        buyer,
        creator, // ✅ اضافه کردن creator به خروجی
        global: exports.PUMP_FUN_GLOBAL,
        creatorVault,
        feeRecipient: exports.PUMP_FUN_FEE,
        systemProgram: exports.SYSTEM_PROGRAM_ID,
        tokenProgram: exports.SPL_TOKEN_PROGRAM_ID,
        associatedTokenProgram: exports.SPL_ASSOCIATED_TOKEN_PROGRAM_ID,
        eventAuthority: exports.PUMP_FUN_EVENT_AUTHORITY,
        program: exports.PUMP_FUN_PROGRAM_ID,
    };
}
//# sourceMappingURL=pubkeys.js.map