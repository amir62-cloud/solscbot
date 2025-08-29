"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AutoBuyer = exports.EXPECTED_DISCRIMINATOR = exports.TOKEN_DECIMALS = exports.LAMPORTS_PER_SOL = exports.SOL_MINT = exports.SYSTEM_TOKEN_PROGRAM = exports.SYSTEM_PROGRAM = exports.PUMP_FEE = exports.PUMP_EVENT_AUTHORITY = exports.PUMP_GLOBAL = exports.PUMP_PROGRAM = void 0;
exports.parseBondingCurveState = parseBondingCurveState;
exports.calculatePumpCurvePrice = calculatePumpCurvePrice;
exports.getEnhancedPumpCurveState = getEnhancedPumpCurveState;
exports.findCreatorVault = findCreatorVault;
exports.findGlobalVolumeAccumulator = findGlobalVolumeAccumulator;
exports.findUserVolumeAccumulator = findUserVolumeAccumulator;
const web3_js_1 = require("@solana/web3.js");
const spl_token_1 = require("@solana/spl-token");
const bn_js_1 = __importDefault(require("bn.js"));
const pubkeys_1 = require("./core/pubkeys");
exports.PUMP_PROGRAM = new web3_js_1.PublicKey("6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P");
exports.PUMP_GLOBAL = new web3_js_1.PublicKey("4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf");
exports.PUMP_EVENT_AUTHORITY = new web3_js_1.PublicKey("Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1");
exports.PUMP_FEE = new web3_js_1.PublicKey("CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM");
exports.SYSTEM_PROGRAM = web3_js_1.SystemProgram.programId;
exports.SYSTEM_TOKEN_PROGRAM = spl_token_1.TOKEN_PROGRAM_ID;
exports.SOL_MINT = new web3_js_1.PublicKey("So11111111111111111111111111111111111111112");
exports.LAMPORTS_PER_SOL = 1000000000;
exports.TOKEN_DECIMALS = 6;
exports.EXPECTED_DISCRIMINATOR = Buffer.alloc(8);
exports.EXPECTED_DISCRIMINATOR.writeBigUInt64LE(BigInt("6966180631402821399"), 0);
function parseBondingCurveState(data) {
    if (data.length < 8) {
        throw new Error("Invalid curve state: insufficient data");
    }
    const discriminator = data.subarray(0, 8);
    if (!discriminator.equals(exports.EXPECTED_DISCRIMINATOR)) {
        throw new Error("Invalid curve state discriminator");
    }
    let offset = 8;
    const virtualTokenReserves = new bn_js_1.default(data.subarray(offset, offset + 8), 'le');
    offset += 8;
    const virtualSolReserves = new bn_js_1.default(data.subarray(offset, offset + 8), 'le');
    offset += 8;
    const realTokenReserves = new bn_js_1.default(data.subarray(offset, offset + 8), 'le');
    offset += 8;
    const realSolReserves = new bn_js_1.default(data.subarray(offset, offset + 8), 'le');
    offset += 8;
    const tokenTotalSupply = new bn_js_1.default(data.subarray(offset, offset + 8), 'le');
    offset += 8;
    const complete = data[offset] !== 0;
    offset += 1;
    const creator = new web3_js_1.PublicKey(data.subarray(offset, offset + 32));
    return {
        virtualTokenReserves,
        virtualSolReserves,
        realTokenReserves,
        realSolReserves,
        tokenTotalSupply,
        complete,
        creator
    };
}
function calculatePumpCurvePrice(curveState) {
    if (curveState.virtualTokenReserves.lte(new bn_js_1.default(0)) || curveState.virtualSolReserves.lte(new bn_js_1.default(0))) {
        throw new Error("Invalid reserve state");
    }
    const solReservesInSol = curveState.virtualSolReserves.toNumber() / exports.LAMPORTS_PER_SOL;
    const tokenReservesInTokens = curveState.virtualTokenReserves.toNumber() / Math.pow(10, exports.TOKEN_DECIMALS);
    return solReservesInSol / tokenReservesInTokens;
}
async function getEnhancedPumpCurveState(connection, curveAddress) {
    const response = await connection.getAccountInfo(curveAddress);
    if (!response || !response.data) {
        throw new Error("Invalid curve state: No data");
    }
    const data = response.data;
    return parseBondingCurveState(data);
}
function findCreatorVault(mint, creator) {
    const [derivedAddress] = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("creator_vault"), creator.toBuffer(), mint.toBuffer()], exports.PUMP_PROGRAM);
    return derivedAddress;
}
function findGlobalVolumeAccumulator() {
    const [derivedAddress] = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("global_volume_accumulator")], exports.PUMP_PROGRAM);
    return derivedAddress;
}
function findUserVolumeAccumulator(user) {
    const [derivedAddress] = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("user_volume_accumulator"), user.toBuffer()], exports.PUMP_PROGRAM);
    return derivedAddress;
}
async function getCreatorFromCurve(connection, bondingCurve) {
    try {
        const curveState = await getEnhancedPumpCurveState(connection, bondingCurve);
        return curveState.creator;
    }
    catch (error) {
        console.error('Failed to get creator from curve:', error);
        return null;
    }
}
async function getCreatorFromTransaction(connection, signature) {
    try {
        const tx = await connection.getTransaction(signature, {
            commitment: "confirmed",
            maxSupportedTransactionVersion: 0
        });
        if (!tx?.transaction?.message) {
            console.error("❌ No transaction message found");
            return null;
        }
        const accountKeys = tx.transaction.message.getAccountKeys({
            addressLookupTableAccounts: tx.meta?.loadedAddresses ? [] : undefined,
        });
        if (!accountKeys || accountKeys.length === 0) {
            console.error("❌ No account keys found in transaction");
            return null;
        }
        const creator = accountKeys.get(0);
        if (!creator) {
            console.error("❌ Could not get first account key");
            return null;
        }
        console.log(`✅ Creator extracted from transaction: ${creator.toString()}`);
        return creator;
    }
    catch (error) {
        console.error('Failed to get creator from transaction:', error);
        return null;
    }
}
class AutoBuyer {
    constructor(connection, wallet, config, priorityFeeManager, tradeLogger) {
        this.connection = connection;
        this.wallet = wallet;
        this.config = config;
        this.priorityFeeManager = priorityFeeManager;
        this.tradeLogger = tradeLogger;
    }
    static getDefaultConfig() {
        return {
            buyAmountSol: 0.0006,
            maxSlippage: 0.03,
            maxRetries: 5,
            stabilizationDelay: 30000,
            usePriorityFee: true
        };
    }
    async buyTokenEnhanced(mint, bondingCurve, associatedBondingCurve, creator, amount, slippage = 0.25) {
        const startTime = Date.now();
        const maxRetries = this.config.maxRetries;
        if (!mint || mint.toString() === '11111111111111111111111111111111') {
            console.error(`❌ Invalid mint address: ${mint?.toString()}`);
            return {
                success: false,
                error: 'Invalid mint address (placeholder or null)',
                timestamp: Date.now(),
                tokenAddress: mint?.toString() || 'unknown'
            };
        }
        if (!bondingCurve || bondingCurve.toString() === '11111111111111111111111111111111') {
            console.error(`❌ Invalid bonding curve address: ${bondingCurve?.toString()}`);
            return {
                success: false,
                error: 'Invalid bonding curve address (placeholder or null)',
                timestamp: Date.now(),
                tokenAddress: mint.toString()
            };
        }
        console.log(`🎯 Starting enhanced buy for token: ${mint.toString()}`);
        console.log(`💰 Amount: ${amount} SOL, Slippage: ${slippage * 100}%`);
        console.log(`🏦 Bonding Curve: ${bondingCurve.toString()}`);
        console.log(`👤 Creator: ${creator.toString()}`);
        for (let attempt = 0; attempt < maxRetries; attempt++) {
            try {
                const associatedTokenAccount = await (0, spl_token_1.getAssociatedTokenAddress)(mint, this.wallet.publicKey);
                const amountLamports = new bn_js_1.default(amount * exports.LAMPORTS_PER_SOL);
                console.log(`🔍 ATA Address: ${associatedTokenAccount.toString()}`);
                console.log(`🔑 Wallet: ${this.wallet.publicKey.toString()}`);
                console.log(`🪙 Mint: ${mint.toString()}`);
                let curveState;
                let curveRetries = 3;
                for (let i = 0; i < curveRetries; i++) {
                    try {
                        curveState = await getEnhancedPumpCurveState(this.connection, bondingCurve);
                        break;
                    }
                    catch (error) {
                        console.log(`⚠️ Curve state fetch attempt ${i + 1}/${curveRetries} failed:`, error);
                        if (i < curveRetries - 1) {
                            console.log(`⏳ Waiting 2s before retry...`);
                            await new Promise(resolve => setTimeout(resolve, 2000));
                        }
                        else {
                            throw error;
                        }
                    }
                }
                const tokenPrice = calculatePumpCurvePrice(curveState);
                const tokenAmount = amount / tokenPrice;
                const maxAmountLamports = new bn_js_1.default(amountLamports.toNumber() * (1 + slippage));
                console.log(`📊 Token price: ${tokenPrice.toFixed(10)} SOL`);
                console.log(`🎯 Expected tokens: ${tokenAmount.toFixed(6)}`);
                const creatorVault = findCreatorVault(mint, creator);
                const globalVolumeAccumulator = findGlobalVolumeAccumulator();
                console.log("🔍 Calculating Creator Vault PDA with:");
                console.log("   Mint:", mint.toString());
                console.log("   Creator:", creator.toString());
                console.log("   Seeds:", [
                    'creator_vault',
                    creator.toString(),
                    mint.toString()
                ]);
                console.log("   Calculated PDA:", creatorVault.toString());
                console.log("📊 Global Volume Accumulator:", globalVolumeAccumulator.toString());
                const instructions = [];
                instructions.push(web3_js_1.ComputeBudgetProgram.setComputeUnitLimit({ units: 200000 }), web3_js_1.ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 400000 }));
                const ataInfo = await this.connection.getAccountInfo(associatedTokenAccount);
                if (!ataInfo) {
                    console.log(`[ATA] Creating ATA for mint: ${mint.toBase58()}`);
                    instructions.push((0, spl_token_1.createAssociatedTokenAccountInstruction)(this.wallet.publicKey, associatedTokenAccount, this.wallet.publicKey, mint));
                }
                const buyInstruction = this.createEnhancedBuyInstruction(mint, bondingCurve, associatedBondingCurve, associatedTokenAccount, creatorVault, globalVolumeAccumulator, new bn_js_1.default(tokenAmount * Math.pow(10, exports.TOKEN_DECIMALS)), maxAmountLamports);
                instructions.push(buyInstruction);
                const { blockhash } = await this.connection.getLatestBlockhash();
                const messageV0 = new web3_js_1.TransactionMessage({
                    payerKey: this.wallet.publicKey,
                    recentBlockhash: blockhash,
                    instructions,
                }).compileToV0Message();
                const tx = new web3_js_1.VersionedTransaction(messageV0);
                tx.sign([this.wallet]);
                console.log(`🚀 Sending transaction (attempt ${attempt + 1}/${maxRetries})...`);
                const signature = await this.connection.sendTransaction(tx, {
                    skipPreflight: true,
                    preflightCommitment: 'confirmed'
                });
                console.log(`📋 Transaction sent: https://explorer.solana.com/tx/${signature}`);
                const confirmation = await this.connection.confirmTransaction(signature, 'confirmed');
                console.log(`🔍 Transaction confirmation result:`, JSON.stringify(confirmation, null, 2));
                if (confirmation.value?.err) {
                    const errorDetail = JSON.stringify(confirmation.value.err, null, 2);
                    console.error(`❌ Transaction failed with error: ${errorDetail}`);
                    throw new Error(`Transaction failed: ${errorDetail}`);
                }
                console.log("✅ Transaction confirmed successfully");
                return {
                    success: true,
                    signature,
                    timestamp: Date.now(),
                    tokenAddress: mint.toString(),
                    solSpent: amount,
                    executionTimeMs: Date.now() - startTime,
                    finalPrice: tokenPrice
                };
            }
            catch (error) {
                console.error(`❌ Attempt ${attempt + 1} failed:`, error);
                console.error(`❌ Full error details: ${error instanceof Error ? error.stack : String(error)}`);
                if (attempt < maxRetries - 1) {
                    const waitTime = Math.pow(2, attempt) * 1000;
                    console.log(`⏳ Retrying in ${waitTime / 1000} seconds...`);
                    await new Promise(resolve => setTimeout(resolve, waitTime));
                }
                else {
                    console.log("🔴 Max retries reached. Unable to complete the transaction.");
                    return {
                        success: false,
                        error: error instanceof Error ? error.message : String(error),
                        timestamp: Date.now(),
                        tokenAddress: mint.toString()
                    };
                }
            }
        }
        return {
            success: false,
            error: "Max retries reached",
            timestamp: Date.now(),
            tokenAddress: mint.toString()
        };
    }
    createEnhancedBuyInstruction(mint, bondingCurve, associatedBondingCurve, associatedTokenAccount, creatorVault, globalVolumeAccumulator, tokenAmount, maxAmountLamports) {
        const discriminator = Buffer.alloc(8);
        discriminator.writeBigUInt64LE(BigInt("4631303335463105766"), 0);
        const data = Buffer.concat([
            discriminator,
            tokenAmount.toArrayLike(Buffer, 'le', 8),
            maxAmountLamports.toArrayLike(Buffer, 'le', 8)
        ]);
        const keys = [
            { pubkey: exports.PUMP_GLOBAL, isSigner: false, isWritable: false },
            { pubkey: associatedBondingCurve, isSigner: false, isWritable: true },
            { pubkey: mint, isSigner: false, isWritable: false },
            { pubkey: bondingCurve, isSigner: false, isWritable: true },
            { pubkey: associatedTokenAccount, isSigner: false, isWritable: true },
            { pubkey: this.wallet.publicKey, isSigner: true, isWritable: true },
            { pubkey: exports.SYSTEM_PROGRAM, isSigner: false, isWritable: false },
            { pubkey: spl_token_1.TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
            { pubkey: new web3_js_1.PublicKey('ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL'), isSigner: false, isWritable: false },
            { pubkey: web3_js_1.SYSVAR_RENT_PUBKEY, isSigner: false, isWritable: false },
            { pubkey: exports.PUMP_EVENT_AUTHORITY, isSigner: false, isWritable: false },
            { pubkey: exports.PUMP_PROGRAM, isSigner: false, isWritable: false }
        ];
        console.log("🔍 Transaction Account Order:");
        keys.forEach((key, index) => {
            console.log(`   ${index}. ${key.pubkey.toString()} (${key.isSigner ? 'signer' : 'readonly'}, ${key.isWritable ? 'writable' : 'readonly'})`);
        });
        return new web3_js_1.TransactionInstruction({
            programId: exports.PUMP_PROGRAM,
            data,
            keys
        });
    }
    async executeBuy(tokenInfo) {
        const startTime = Date.now();
        console.log(`🎯 Starting enhanced buy execution for token: ${tokenInfo.mint.toString()}`);
        try {
            if (!tokenInfo.creator || tokenInfo.creator.toString() === '11111111111111111111111111111111') {
                console.warn('⚠️ No valid creator found in token info, trying to extract...');
                if (tokenInfo.signature) {
                    console.log(`🔍 Trying to extract creator from transaction: ${tokenInfo.signature}`);
                    const extractedCreator = await getCreatorFromTransaction(this.connection, tokenInfo.signature);
                    if (extractedCreator && extractedCreator.toString() !== '11111111111111111111111111111111') {
                        tokenInfo.creator = extractedCreator;
                        console.log(`✅ Creator extracted from transaction: ${tokenInfo.creator.toString()}`);
                    }
                }
                if (!tokenInfo.creator || tokenInfo.creator.toString() === '11111111111111111111111111111111') {
                    console.log('🔍 Trying to extract creator from bonding curve...');
                    try {
                        const curveState = await getEnhancedPumpCurveState(this.connection, tokenInfo.bondingCurve);
                        if (curveState.creator && curveState.creator.toString() !== '11111111111111111111111111111111') {
                            tokenInfo.creator = curveState.creator;
                            console.log(`✅ Creator found from curve: ${tokenInfo.creator.toString()}`);
                        }
                    }
                    catch (error) {
                        console.error('❌ Failed to get creator from curve:', error);
                    }
                }
                if (!tokenInfo.creator || tokenInfo.creator.toString() === '11111111111111111111111111111111') {
                    console.error('❌ Unable to determine valid token creator');
                    return {
                        success: false,
                        error: 'Unable to determine valid token creator',
                        timestamp: Date.now(),
                        tokenAddress: tokenInfo.mint.toString(),
                        ataMetrics: {
                            creationCost: 0,
                            validationTime: Date.now() - startTime,
                            preventedCreations: 1,
                            totalSaved: 0.00204
                        }
                    };
                }
            }
            console.log(`✅ Using creator: ${tokenInfo.creator.toString()}`);
            const addresses = tokenInfo.signature && tokenInfo.creator
                ? await (0, pubkeys_1.getRequiredAddressesForBuyEnhanced)(this.connection, tokenInfo.mint, tokenInfo.creator, this.wallet.publicKey, tokenInfo.signature)
                : await (0, pubkeys_1.getRequiredAddressesForBuy)(this.connection, tokenInfo.mint, tokenInfo.creator, this.wallet.publicKey);
            if (this.config.stabilizationDelay > 0) {
                console.log(`⏳ Waiting ${this.config.stabilizationDelay}ms for stabilization...`);
                await new Promise(resolve => setTimeout(resolve, this.config.stabilizationDelay));
            }
            const result = await this.buyTokenEnhanced(tokenInfo.mint, addresses.bondingCurve, addresses.associatedBondingCurve, tokenInfo.creator, this.config.buyAmountSol, this.config.maxSlippage);
            if (result.success) {
                result.executionTimeMs = Date.now() - startTime;
                result.ataMetrics = {
                    creationCost: 0.00204,
                    validationTime: this.config.stabilizationDelay,
                    preventedCreations: 0,
                    totalSaved: 0
                };
            }
            return result;
        }
        catch (error) {
            console.error(`❌ Error in enhanced executeBuy:`, error);
            return {
                success: false,
                error: error instanceof Error ? error.message : String(error),
                timestamp: Date.now(),
                tokenAddress: tokenInfo.mint.toString(),
                ataMetrics: {
                    creationCost: 0,
                    validationTime: Date.now() - startTime,
                    preventedCreations: 1,
                    totalSaved: 0.00204
                }
            };
        }
    }
}
exports.AutoBuyer = AutoBuyer;
//# sourceMappingURL=auto-buyer.js.map