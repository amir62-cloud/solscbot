"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findBondingCurvePda = exports.CREATOR_VAULT_POOL = exports.AMM_PROGRAM_ID = exports.PUMP_PROGRAM_ID = exports.METADATA_PROGRAM_ID = exports.PUMP_EVENT_AUTHORITY = exports.PUMP_GLOBAL_ACCOUNT = exports.GLOBAL = exports.FEE_RECIPIENT = exports.PUMP_FEE_ACCOUNT = exports.PUMP_FUN_ACCOUNT = exports.PUMP_FUN_PROGRAM_ID = exports.PUMP_FUN_PROGRAM = void 0;
exports.getCreatorVaultPDA = getCreatorVaultPDA;
exports.findCreatorVaultAddress = findCreatorVaultAddress;
exports.getCreatorFromLog = getCreatorFromLog;
exports.getBondingCurveAddress = getBondingCurveAddress;
exports.getGlobalVolumeAccumulatorAddress = getGlobalVolumeAccumulatorAddress;
exports.checkAccountExists = checkAccountExists;
exports.getAssociatedBondingCurveAddress = getAssociatedBondingCurveAddress;
exports.getMetadataAddress = getMetadataAddress;
exports.getAssociatedBondingCurve = getAssociatedBondingCurve;
exports.findEventAuthorityPda = findEventAuthorityPda;
exports.getRequiredAddressesForBuy = getRequiredAddressesForBuy;
exports.getRequiredAddressesForBuyEnhanced = getRequiredAddressesForBuyEnhanced;
exports.getCreatorVaultPdaPump = getCreatorVaultPdaPump;
exports.getCreatorVaultPdaAmm = getCreatorVaultPdaAmm;
exports.getCreatorVaultAuthorityPda = getCreatorVaultAuthorityPda;
exports.getCreatorVaultAta = getCreatorVaultAta;
const web3_js_1 = require("@solana/web3.js");
const config_1 = require("../config");
Object.defineProperty(exports, "PUMP_FUN_PROGRAM_ID", { enumerable: true, get: function () { return config_1.PUMP_FUN_PROGRAM_ID; } });
Object.defineProperty(exports, "METADATA_PROGRAM_ID", { enumerable: true, get: function () { return config_1.METADATA_PROGRAM_ID; } });
exports.PUMP_FUN_PROGRAM = config_1.PUMP_FUN_PROGRAM_ID;
exports.PUMP_FUN_ACCOUNT = new web3_js_1.PublicKey("Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1");
exports.PUMP_FEE_ACCOUNT = exports.PUMP_FUN_ACCOUNT;
exports.FEE_RECIPIENT = new web3_js_1.PublicKey("CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM");
exports.GLOBAL = new web3_js_1.PublicKey("4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf");
exports.PUMP_GLOBAL_ACCOUNT = exports.GLOBAL;
exports.PUMP_EVENT_AUTHORITY = new web3_js_1.PublicKey("Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1");
exports.PUMP_PROGRAM_ID = exports.PUMP_FUN_PROGRAM;
exports.AMM_PROGRAM_ID = new web3_js_1.PublicKey("675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8");
exports.CREATOR_VAULT_POOL = [
    new web3_js_1.PublicKey("G5UZAVbAf46s7cKWoyKu8kYTip9DGTpbLZ2qa9Aq69dP"),
    new web3_js_1.PublicKey("3rYL1Uvuzz9fw2kTkwJNUpMcuqhc3kkpTfgQopZ9H7kJ"),
    new web3_js_1.PublicKey("DNXQWKVLp6eaSgJqgMdoBJswQXyRgbLH4Bkm5BZtCHaS"),
    new web3_js_1.PublicKey("8kz5J9sYPZXmASAKEzfb1LQvqJKd2PYB1gMNeBsjNqAh"),
    new web3_js_1.PublicKey("J3bq8QnPh2MZcUe47k3QCJTzhBbqrFkxJrTSHBk6DNQZ"),
    new web3_js_1.PublicKey("7YRNjWpJeVVrfhLq7ZfSKwF3QnJxrFXh7yFvGFUWh8BT"),
    new web3_js_1.PublicKey("2jgVkF7z1E3mGG3rQQm8UHhKqLZJVnPBJmwk4c5NxHyj"),
    new web3_js_1.PublicKey("4wJ2ZnH4vJqyJFYmQ2Q5dH3QwJqKPQ8xUZw6FnPV8mB3"),
    new web3_js_1.PublicKey("9PQ3kJh2fGQm8yFwV4Q7jL5wK9xUQvJ8zQ4mK2LnHyVw")
];
function getCreatorVaultPDA(mint, creator) {
    const [creatorVault, bump] = web3_js_1.PublicKey.findProgramAddressSync([
        Buffer.from("creator_vault"),
        creator.toBuffer(),
        mint.toBuffer()
    ], config_1.PUMP_FUN_PROGRAM_ID);
    console.log("Creator Vault PDA:");
    console.log("   Calculated:", creatorVault.toBase58());
    console.log("   Seeds:", ["creator_vault", creator.toBase58(), mint.toBase58()]);
    return creatorVault;
}
async function findCreatorVaultAddress(connection, mint, creator, transactionSignature) {
    const standardPDA = getCreatorVaultPDA(mint, creator);
    if (!transactionSignature) {
        return standardPDA;
    }
    try {
        console.log(`🔍 Analyzing transaction for creator vault: ${transactionSignature.slice(0, 8)}...`);
        const tx = await connection.getTransaction(transactionSignature, {
            commitment: 'confirmed',
            maxSupportedTransactionVersion: 0
        });
        if (tx && tx.transaction && tx.transaction.message && tx.transaction.message.accountKeys) {
            const accountKeys = tx.transaction.message.accountKeys;
            for (const account of accountKeys) {
                try {
                    const accountAddress = typeof account === 'string' ? new web3_js_1.PublicKey(account) : account;
                    const accountInfo = await connection.getAccountInfo(accountAddress);
                    if (accountInfo &&
                        accountInfo.lamports > 900000000 &&
                        accountInfo.owner.equals(web3_js_1.PublicKey.default)) {
                        console.log(`🎯 Found creator vault from transaction: ${accountAddress.toString()}`);
                        console.log(`   Balance: ${(accountInfo.lamports / 1e9).toFixed(3)} SOL`);
                        return accountAddress;
                    }
                }
                catch (error) {
                    continue;
                }
            }
        }
    }
    catch (error) {
        console.log(`⚠️ Transaction analysis failed, using standard PDA: ${error}`);
    }
    console.log(`📍 Using standard PDA: ${standardPDA.toString()}`);
    return standardPDA;
}
async function getCreatorFromLog(connection, signature) {
    try {
        const tx = await connection.getParsedTransaction(signature, {
            maxSupportedTransactionVersion: 0,
            commitment: 'confirmed'
        });
        if (!tx || !tx.meta) {
            throw new Error('Transaction not found or no metadata');
        }
        const accountKeys = tx.transaction.message.accountKeys;
        if (!accountKeys || accountKeys.length === 0) {
            throw new Error('No account keys found in transaction');
        }
        let creator = null;
        const firstAccount = accountKeys[0];
        if (typeof firstAccount === 'object' && firstAccount.pubkey) {
            creator = firstAccount.pubkey;
        }
        else if (typeof firstAccount === 'string') {
            creator = firstAccount;
        }
        if (creator && creator !== '11111111111111111111111111111111') {
            console.log(`✅ Creator extracted: ${creator}`);
            return new web3_js_1.PublicKey(creator);
        }
        for (let i = 0; i < accountKeys.length; i++) {
            const account = accountKeys[i];
            let accountAddress = null;
            if (typeof account === 'object' && account.pubkey) {
                accountAddress = account.pubkey;
            }
            else if (typeof account === 'string') {
                accountAddress = account;
            }
            if (accountAddress &&
                accountAddress !== '11111111111111111111111111111111' &&
                accountAddress !== 'ComputeBudget111111111111111111111111111111' &&
                accountAddress !== 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA' &&
                accountAddress !== 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL') {
                const instructions = tx.transaction.message.instructions || [];
                for (const instruction of instructions) {
                    if (instruction.accounts && instruction.accounts.includes(i)) {
                        console.log(`✅ Creator found via instruction analysis: ${accountAddress}`);
                        return new web3_js_1.PublicKey(accountAddress);
                    }
                }
            }
        }
        throw new Error('No valid creator found in transaction');
    }
    catch (error) {
        console.error('Error extracting creator from transaction:', error);
        return new web3_js_1.PublicKey('11111111111111111111111111111111');
    }
}
function getBondingCurveAddress(mint) {
    const [bondingCurve] = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("bonding-curve"), mint.toBuffer()], config_1.PUMP_FUN_PROGRAM_ID);
    return bondingCurve;
}
function getGlobalVolumeAccumulatorAddress() {
    const [globalVolumeAccumulator] = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("global_volume_accumulator")], config_1.PUMP_FUN_PROGRAM_ID);
    console.log(`📊 Global Volume Accumulator PDA:`);
    console.log(`   Calculated Address: ${globalVolumeAccumulator.toString()}`);
    console.log(`   Seeds: ["global_volume_accumulator"]`);
    console.log(`   Program ID: ${config_1.PUMP_FUN_PROGRAM_ID.toString()}`);
    return globalVolumeAccumulator;
}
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
function getAssociatedBondingCurveAddress(mint) {
    const bondingCurve = getBondingCurveAddress(mint);
    const [associatedBondingCurve] = web3_js_1.PublicKey.findProgramAddressSync([
        bondingCurve.toBuffer(),
        config_1.TOKEN_PROGRAM_ID.toBuffer(),
        mint.toBuffer()
    ], config_1.ASSOCIATED_TOKEN_PROGRAM_ID);
    return associatedBondingCurve;
}
function getMetadataAddress(mint) {
    const TOKEN_METADATA_PROGRAM_ID = new web3_js_1.PublicKey("metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s");
    const [metadata] = web3_js_1.PublicKey.findProgramAddressSync([
        Buffer.from("metadata"),
        TOKEN_METADATA_PROGRAM_ID.toBuffer(),
        mint.toBuffer()
    ], TOKEN_METADATA_PROGRAM_ID);
    return metadata;
}
exports.findBondingCurvePda = getBondingCurveAddress;
function getAssociatedBondingCurve(mint, bondingCurve) {
    return getAssociatedBondingCurveAddress(mint);
}
function findEventAuthorityPda() {
    return exports.PUMP_EVENT_AUTHORITY;
}
async function getRequiredAddressesForBuy(connection, mint, creator, buyer) {
    const bondingCurve = getBondingCurveAddress(mint);
    const associatedBondingCurve = getAssociatedBondingCurveAddress(mint);
    const [associatedUser] = web3_js_1.PublicKey.findProgramAddressSync([
        buyer.toBuffer(),
        config_1.TOKEN_PROGRAM_ID.toBuffer(),
        mint.toBuffer()
    ], config_1.ASSOCIATED_TOKEN_PROGRAM_ID);
    const creatorVault = getCreatorVaultPDA(mint, creator);
    return {
        mint,
        bondingCurve,
        associatedBondingCurve,
        global: exports.GLOBAL,
        feeRecipient: exports.FEE_RECIPIENT,
        program: exports.PUMP_FUN_PROGRAM,
        buyer,
        user: buyer,
        creatorVault,
        associatedUser
    };
}
async function getRequiredAddressesForBuyEnhanced(connection, mint, creator, buyer, transactionSignature) {
    console.log(`🔍 Calculating enhanced addresses for mint: ${mint.toString()}`);
    const bondingCurve = getBondingCurveAddress(mint);
    const associatedBondingCurve = getAssociatedBondingCurveAddress(mint);
    const creatorVault = await findCreatorVaultAddress(connection, mint, creator, transactionSignature);
    const [associatedUser] = web3_js_1.PublicKey.findProgramAddressSync([
        buyer.toBuffer(),
        config_1.TOKEN_PROGRAM_ID.toBuffer(),
        mint.toBuffer()
    ], config_1.ASSOCIATED_TOKEN_PROGRAM_ID);
    const globalVolumeAccumulator = getGlobalVolumeAccumulatorAddress();
    return {
        mint,
        bondingCurve,
        associatedBondingCurve,
        global: exports.GLOBAL,
        feeRecipient: exports.FEE_RECIPIENT,
        program: exports.PUMP_FUN_PROGRAM,
        buyer,
        user: buyer,
        creatorVault,
        associatedUser,
        globalVolumeAccumulator
    };
}
function getCreatorVaultPdaPump(creator, mint) {
    return [getCreatorVaultPDA(mint, creator)];
}
function getCreatorVaultPdaAmm(creator, mint) {
    return [getCreatorVaultPDA(mint, creator)];
}
function getCreatorVaultAuthorityPda(creator) {
    return [exports.PUMP_EVENT_AUTHORITY];
}
function getCreatorVaultAta(creatorVault, mint) {
    return creatorVault;
}
//# sourceMappingURL=pubkeys.js.map