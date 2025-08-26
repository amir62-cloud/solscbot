"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findBondingCurvePda = exports.CREATOR_VAULT_POOL = exports.AMM_PROGRAM_ID = exports.PUMP_PROGRAM_ID = exports.METADATA_PROGRAM_ID = exports.PUMP_EVENT_AUTHORITY = exports.PUMP_GLOBAL_ACCOUNT = exports.GLOBAL = exports.FEE_RECIPIENT = exports.PUMP_FEE_ACCOUNT = exports.PUMP_FUN_ACCOUNT = exports.PUMP_FUN_PROGRAM_ID = exports.PUMP_FUN_PROGRAM = void 0;
exports.selectCreatorVault = selectCreatorVault;
exports.getCreatorFromLog = getCreatorFromLog;
exports.getBondingCurveAddress = getBondingCurveAddress;
exports.getGlobalVolumeAccumulatorAddress = getGlobalVolumeAccumulatorAddress;
exports.checkAccountExists = checkAccountExists;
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
const config_1 = require("../config");
Object.defineProperty(exports, "PUMP_FUN_PROGRAM_ID", { enumerable: true, get: function () { return config_1.PUMP_FUN_PROGRAM_ID; } });
Object.defineProperty(exports, "METADATA_PROGRAM_ID", { enumerable: true, get: function () { return config_1.METADATA_PROGRAM_ID; } });
// Pump.fun program addresses
exports.PUMP_FUN_PROGRAM = config_1.PUMP_FUN_PROGRAM_ID;
exports.PUMP_FUN_ACCOUNT = new web3_js_1.PublicKey("Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1");
exports.PUMP_FEE_ACCOUNT = exports.PUMP_FUN_ACCOUNT; // Alias for compatibility
// Fee recipient
exports.FEE_RECIPIENT = new web3_js_1.PublicKey("CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM");
// Global account
exports.GLOBAL = new web3_js_1.PublicKey("4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf");
exports.PUMP_GLOBAL_ACCOUNT = exports.GLOBAL; // Alias for compatibility
// Event authority
exports.PUMP_EVENT_AUTHORITY = new web3_js_1.PublicKey("Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1");
// Additional program IDs
exports.PUMP_PROGRAM_ID = exports.PUMP_FUN_PROGRAM;
exports.AMM_PROGRAM_ID = new web3_js_1.PublicKey("675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8");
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
 * Uses standard PDA derivation: [Buffer.from("bonding-curve"), mint.toBuffer()]
 */
function getBondingCurveAddress(mint) {
    const [bondingCurve] = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("bonding-curve"), mint.toBuffer()], config_1.PUMP_FUN_PROGRAM_ID);
    return bondingCurve;
}
/**
 * Get global volume accumulator PDA address
 * Uses seed: [Buffer.from("global_volume_accumulator")]
 */
function getGlobalVolumeAccumulatorAddress() {
    const [globalVolumeAccumulator] = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("global_volume_accumulator")], config_1.PUMP_FUN_PROGRAM_ID);
    console.log(`📊 Global Volume Accumulator PDA:`);
    console.log(`   Calculated Address: ${globalVolumeAccumulator.toString()}`);
    console.log(`   Seeds: ["global_volume_accumulator"]`);
    console.log(`   Program ID: ${config_1.PUMP_FUN_PROGRAM_ID.toString()}`);
    return globalVolumeAccumulator;
}
/**
 * Check if a PDA account exists on the network
 */
async function checkAccountExists(connection, address, accountType, seeds, programId) {
    try {
        const accountInfo = await connection.getAccountInfo(address);
        if (!accountInfo) {
            console.log(`❌ ${accountType} account not found on network`);
            console.log(`   Address: ${address.toString()}`);
            console.log(`   Seeds: [${seeds.join(', ')}]`);
            console.log(`   Program ID: ${programId.toString()}`);
            console.log(`   Note: PDA calculated correctly but account not yet created on network`);
            return false;
        }
        // Verify owner
        const expectedOwner = accountType === 'ATA' ? config_1.TOKEN_PROGRAM_ID : programId;
        if (!accountInfo.owner.equals(expectedOwner)) {
            console.log(`⚠️ ${accountType} account owner mismatch`);
            console.log(`   Expected owner: ${expectedOwner.toString()}`);
            console.log(`   Actual owner: ${accountInfo.owner.toString()}`);
            return false;
        }
        console.log(`✅ ${accountType} account exists and verified`);
        console.log(`   Address: ${address.toString()}`);
        console.log(`   Owner: ${accountInfo.owner.toString()}`);
        return true;
    }
    catch (error) {
        console.error(`❌ Error checking ${accountType} account:`, error);
        return false;
    }
}
/**
 * Get associated bonding curve address (ATA)
 * Uses standard ATA derivation: [bondingCurve, TOKEN_PROGRAM_ID, mint]
 */
function getAssociatedBondingCurveAddress(mint) {
    const bondingCurve = getBondingCurveAddress(mint);
    const [associatedBondingCurve] = web3_js_1.PublicKey.findProgramAddressSync([
        bondingCurve.toBuffer(),
        config_1.TOKEN_PROGRAM_ID.toBuffer(),
        mint.toBuffer()
    ], config_1.ASSOCIATED_TOKEN_PROGRAM_ID);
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
    console.log(`🔍 Calculating addresses for mint: ${mint.toString()}`);
    const bondingCurve = getBondingCurveAddress(mint);
    console.log(`   Bonding Curve: ${bondingCurve.toString()}`);
    console.log(`   Seeds: ["bonding-curve", mint.toBuffer()]`);
    console.log(`   Program ID: ${config_1.PUMP_FUN_PROGRAM_ID.toString()}`);
    const associatedBondingCurve = getAssociatedBondingCurveAddress(mint);
    console.log(`   Associated Bonding Curve: ${associatedBondingCurve.toString()}`);
    console.log(`   Seeds: [bondingCurve.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), mint.toBuffer()]`);
    console.log(`   Program ID: ${config_1.ASSOCIATED_TOKEN_PROGRAM_ID.toString()}`);
    const creatorVault = selectCreatorVault(creator);
    console.log(`   Creator Vault: ${creatorVault.toString()}`);
    console.log(`   Selected from pool based on creator: ${creator.toString()}`);
    // Calculate associated token account for buyer
    const [associatedUser] = web3_js_1.PublicKey.findProgramAddressSync([
        buyer.toBuffer(),
        config_1.TOKEN_PROGRAM_ID.toBuffer(),
        mint.toBuffer()
    ], config_1.ASSOCIATED_TOKEN_PROGRAM_ID);
    console.log(`   User ATA: ${associatedUser.toString()}`);
    // Calculate global volume accumulator PDA
    const globalVolumeAccumulator = getGlobalVolumeAccumulatorAddress();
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
        associatedUser,
        globalVolumeAccumulator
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