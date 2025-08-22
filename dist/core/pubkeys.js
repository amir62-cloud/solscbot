"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SystemAddresses = exports.PUMP_FUN_EVENT_AUTHORITY = exports.PUMP_FUN_FEE = exports.PUMP_FUN_GLOBAL = exports.METADATA_PROGRAM_ID = exports.PUMP_FUN_PROGRAM_ID = exports.SYSVAR_RENT_ID = exports.SPL_ASSOCIATED_TOKEN_PROGRAM_ID = exports.SPL_TOKEN_PROGRAM_ID = exports.SYSTEM_PROGRAM_ID = exports.TOKEN_DECIMALS = exports.LAMPORTS_PER_SOL = void 0;
exports.findEventAuthorityPda = findEventAuthorityPda;
exports.findBondingCurvePda = findBondingCurvePda;
exports.findAssociatedBondingCurvePda = findAssociatedBondingCurvePda;
exports.findMetadataPda = findMetadataPda;
exports.getAta = getAta;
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
// Pump.fun Fixed Addresses (from Chainstack reference)
exports.PUMP_FUN_GLOBAL = new web3_js_1.PublicKey('4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf');
exports.PUMP_FUN_FEE = new web3_js_1.PublicKey('CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM');
exports.PUMP_FUN_EVENT_AUTHORITY = new web3_js_1.PublicKey('Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1');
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
//# sourceMappingURL=pubkeys.js.map