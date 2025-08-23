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
 * Find creator vault PDA
 */
function findCreatorVaultPda(creator) {
    return web3_js_1.PublicKey.findProgramAddressSync([Buffer.from('creator-vault'), creator.toBuffer()], exports.PUMP_FUN_PROGRAM_ID);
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