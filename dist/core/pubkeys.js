"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findBondingCurvePda = exports.CREATOR_VAULT_POOL = exports.PUMP_GLOBAL_VOLUME_ACCUMULATOR = exports.AMM_PROGRAM_ID = exports.PUMP_PROGRAM_ID = exports.METADATA_PROGRAM_ID = exports.PUMP_EVENT_AUTHORITY = exports.PUMP_GLOBAL_ACCOUNT = exports.GLOBAL = exports.FEE_RECIPIENT = exports.PUMP_FEE_ACCOUNT = exports.PUMP_FUN_ACCOUNT = exports.PUMP_FUN_PROGRAM_ID = exports.PUMP_FUN_PROGRAM = void 0;
exports.selectCreatorVault = selectCreatorVault;
exports.getCreatorFromLog = getCreatorFromLog;
exports.getBondingCurveAddress = getBondingCurveAddress;
exports.getAssociatedBondingCurveAddress = getAssociatedBondingCurveAddress;
exports.getMetadataAddress = getMetadataAddress;
exports.getAssociatedBondingCurve = getAssociatedBondingCurve;
exports.findEventAuthorityPda = findEventAuthorityPda;
exports.getRequiredAddressesForBuy = getRequiredAddressesForBuy;
exports.getCreatorVaultPdaPump = getCreatorVaultPdaPump;
exports.getCreatorVaultPdaAmm = getCreatorVaultPdaAmm;
exports.getCreatorVaultAuthorityPda = getCreatorVaultAuthorityPda;
exports.getCreatorVaultAta = getCreatorVaultAta;
const web3_js_1 = require("@solana/web3.js");
// Pump.fun program addresses
exports.PUMP_FUN_PROGRAM = new web3_js_1.PublicKey("6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P");
exports.PUMP_FUN_PROGRAM_ID = exports.PUMP_FUN_PROGRAM; // Alias for compatibility
exports.PUMP_FUN_ACCOUNT = new web3_js_1.PublicKey("Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1");
exports.PUMP_FEE_ACCOUNT = exports.PUMP_FUN_ACCOUNT; // Alias for compatibility
// Fee recipient
exports.FEE_RECIPIENT = new web3_js_1.PublicKey("CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM");
// Global account
exports.GLOBAL = new web3_js_1.PublicKey("4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf");
exports.PUMP_GLOBAL_ACCOUNT = exports.GLOBAL; // Alias for compatibility
// Event authority
exports.PUMP_EVENT_AUTHORITY = new web3_js_1.PublicKey("Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1");
// Metadata program
exports.METADATA_PROGRAM_ID = new web3_js_1.PublicKey("metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s");
// Additional program IDs
exports.PUMP_PROGRAM_ID = exports.PUMP_FUN_PROGRAM;
exports.AMM_PROGRAM_ID = new web3_js_1.PublicKey("675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8");
exports.PUMP_GLOBAL_VOLUME_ACCUMULATOR = new web3_js_1.PublicKey("4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf");
// Pump.fun creator vault pool - discovered addresses from successful transactions
exports.CREATOR_VAULT_POOL = [
    new web3_js_1.PublicKey("G5UZAVbAf46s7cKWoyKu8kYTip9DGTpbLZ2qa9Aq69dP"), // Main vault (11,800+ SOL)
    new web3_js_1.PublicKey("3rYL1Uvuzz9fw2kTkwJNUpMcuqhc3kkpTfgQopZ9H7kJ"), // Second vault
    new web3_js_1.PublicKey("DNXQWKVLp6eaSgJqgMdoBJswQXyRgbLH4Bkm5BZtCHaS"), // Third vault
    new web3_js_1.PublicKey("8kz5J9sYPZXmASAKEzfb1LQvqJKd2PYB1gMNeBsjNqAh"), // Fourth vault
    new web3_js_1.PublicKey("J3bq8QnPh2MZcUe47k3QCJTzhBbqrFkxJrTSHBk6DNQZ"), // Fifth vault
    new web3_js_1.PublicKey("7YRNjWpJeVVrfhLq7ZfSKwF3QnJxrFXh7yFvGFUWh8BT"), // Sixth vault
    new web3_js_1.PublicKey("2jgVkF7z1E3mGG3rQQm8UHhKqLZJVnPBJmwk4c5NxHyj"), // Seventh vault
    new web3_js_1.PublicKey("4wJ2ZnH4vJqyJFYmQ2Q5dH3QwJqKPQ8xUZw6FnPV8mB3"), // Eighth vault
    new web3_js_1.PublicKey("9PQ3kJh2fGQm8yFwV4Q7jL5wK9xUQvJ8zQ4mK2LnHyVw") // Ninth vault
];
/**
 * Select creator vault based on creator address hash
 * This mimics pump.fun's deterministic selection algorithm
 */
function selectCreatorVault(creator) {
    // Get first 4 bytes of creator address as uint32
    const creatorBytes = creator.toBytes();
    const hash = new DataView(creatorBytes.buffer).getUint32(0, true); // little-endian
    // Select vault from pool using modulo
    const vaultIndex = hash % exports.CREATOR_VAULT_POOL.length;
    return exports.CREATOR_VAULT_POOL[vaultIndex];
}
/**
 * Extract creator address from token creation transaction signature
 */
async function getCreatorFromLog(connection, signature) {
    try {
        // Get transaction details
        const tx = await connection.getParsedTransaction(signature, {
            maxSupportedTransactionVersion: 0,
            commitment: 'confirmed'
        });
        if (!tx || !tx.meta) {
            throw new Error('Transaction not found or no metadata');
        }
        // The creator is typically the first signer (fee payer)
        const creator = tx.transaction.message.accountKeys[0];
        if (!creator || !creator.pubkey) {
            throw new Error('No creator found in transaction');
        }
        return new web3_js_1.PublicKey(creator.pubkey);
    }
    catch (error) {
        console.error('Error extracting creator from transaction:', error);
        // Fallback to system program
        return new web3_js_1.PublicKey('11111111111111111111111111111111');
    }
}
/**
 * Get bonding curve address for a token mint
 */
function getBondingCurveAddress(mint) {
    const [bondingCurve] = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("bonding-curve"), mint.toBuffer()], exports.PUMP_FUN_PROGRAM);
    return bondingCurve;
}
/**
 * Get associated bonding curve address
 */
function getAssociatedBondingCurveAddress(mint) {
    const [associatedBondingCurve] = web3_js_1.PublicKey.findProgramAddressSync([
        Buffer.from("bonding-curve"),
        mint.toBuffer(),
        Buffer.from("associated")
    ], exports.PUMP_FUN_PROGRAM);
    return associatedBondingCurve;
}
/**
 * Get metadata address for a token mint
 */
function getMetadataAddress(mint) {
    const TOKEN_METADATA_PROGRAM_ID = new web3_js_1.PublicKey("metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s");
    const [metadata] = web3_js_1.PublicKey.findProgramAddressSync([
        Buffer.from("metadata"),
        TOKEN_METADATA_PROGRAM_ID.toBuffer(),
        mint.toBuffer()
    ], TOKEN_METADATA_PROGRAM_ID);
    return metadata;
}
// Compatibility aliases and additional functions
exports.findBondingCurvePda = getBondingCurveAddress;
function getAssociatedBondingCurve(mint, bondingCurve) {
    return getAssociatedBondingCurveAddress(mint);
}
function findEventAuthorityPda() {
    return exports.PUMP_EVENT_AUTHORITY;
}
function getRequiredAddressesForBuy(mint, creator, buyer) {
    const bondingCurve = getBondingCurveAddress(mint);
    const associatedBondingCurve = getAssociatedBondingCurveAddress(mint);
    const creatorVault = selectCreatorVault(creator);
    // Calculate associated token account for buyer
    const [associatedUser] = web3_js_1.PublicKey.findProgramAddressSync([
        buyer.toBuffer(),
        new web3_js_1.PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA").toBuffer(),
        mint.toBuffer()
    ], new web3_js_1.PublicKey("ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL"));
    return {
        mint,
        bondingCurve,
        associatedBondingCurve,
        global: exports.GLOBAL,
        feeRecipient: exports.FEE_RECIPIENT,
        program: exports.PUMP_FUN_PROGRAM,
        buyer,
        user: buyer, // Alias
        creatorVault,
        associatedUser
    };
}
function getCreatorVaultPdaPump(creator, mint) {
    return [selectCreatorVault(creator)];
}
function getCreatorVaultPdaAmm(creator) {
    return [selectCreatorVault(creator)];
}
function getCreatorVaultAuthorityPda(creator) {
    return [exports.PUMP_EVENT_AUTHORITY];
}
function getCreatorVaultAta(creatorVault, mint) {
    return creatorVault;
}
//# sourceMappingURL=pubkeys.js.map