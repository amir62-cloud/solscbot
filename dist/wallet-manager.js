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
// Global constants - similar to Python implementation
exports.PUMP_PROGRAM = new web3_js_1.PublicKey("6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P");
exports.PUMP_GLOBAL = new web3_js_1.PublicKey("4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf");
exports.PUMP_EVENT_AUTHORITY = new web3_js_1.PublicKey("Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1");
exports.PUMP_FEE = new web3_js_1.PublicKey("CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM");
exports.SYSTEM_PROGRAM = web3_js_1.SystemProgram.programId;
exports.SYSTEM_TOKEN_PROGRAM = spl_token_1.TOKEN_PROGRAM_ID;
exports.SOL_MINT = new web3_js_1.PublicKey("So11111111111111111111111111111111111111112");
exports.LAMPORTS_PER_SOL = 1000000000;
exports.TOKEN_DECIMALS = 6;
// Expected discriminator for bonding curve validation (converted from Python struct.pack)
exports.EXPECTED_DISCRIMINATOR = Buffer.alloc(8);
exports.EXPECTED_DISCRIMINATOR.writeBigUInt64LE(BigInt("6966180631402821399"), 0);
/**
 * Parse bonding curve state with discriminator validation (based on Python implementation)
 */
function parseBondingCurveState(data) {
    if (data.length < 8) {
        throw new Error("Invalid curve state: insufficient data");
    }
    // Validate discriminator (first 8 bytes)
    const discriminator = data.subarray(0, 8);
    if (!discriminator.equals(exports.EXPECTED_DISCRIMINATOR)) {
        throw new Error("Invalid curve state discriminator");
    }
    // Parse the remaining data (similar to Python struct parsing)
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
/**
 * Enhanced price calculation based on Python implementation
 */
function calculatePumpCurvePrice(curveState) {
    if (curveState.virtualTokenReserves.lte(new bn_js_1.default(0)) || curveState.virtualSolReserves.lte(new bn_js_1.default(0))) {
        throw new Error("Invalid reserve state");
    }
    const solReservesInSol = curveState.virtualSolReserves.toNumber() / exports.LAMPORTS_PER_SOL;
    const tokenReservesInTokens = curveState.virtualTokenReserves.toNumber() / Math.pow(10, exports.TOKEN_DECIMALS);
    return solReservesInSol / tokenReservesInTokens;
}
/**
 * Enhanced curve state fetching with discriminator validation
 */
async function getEnhancedPumpCurveState(connection, curveAddress, retries = 5, delay = 2000) {
    for (let i = 0; i < retries; i++) {
        try {
            const response = await connection.getAccountInfo(curveAddress);
            if ((response === null || response === void 0 ? void 0 : response.data) && response.data.length > 0) {
                console.log(`📦 Curve account data received (len=${response.data.length}) [attempt ${i + 1}/${retries}]`);
                try {
                    return parseBondingCurveState(response.data);
                }
                catch (parseErr) {
                    console.warn(`⚠️ Curve state parsing failed on attempt ${i + 1}: ${parseErr}`);
                }
            }
            else {
                console.warn(`⚠️ Curve state not ready (no data) [attempt ${i + 1}/${retries}]`);
            }
        }
        catch (err) {
            console.error(`❌ Error fetching curve state (attempt ${i + 1}/${retries}):`, err);
        }
        // Backoff delay before next retry
        if (i < retries - 1) {
            const waitTime = delay * (i + 1);
            console.log(`⏳ Retrying in ${waitTime / 1000}s...`);
            await new Promise((resolve) => setTimeout(resolve, waitTime));
        }
    }
    throw new Error("Invalid curve state: No data after retries");
}
/**
 * Find creator vault address (based on Python implementation)
 */
function findCreatorVault(mint, creator) {
    const [derivedAddress] = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("creator_vault"), creator.toBuffer(), mint.toBuffer()], // ترتیب صحیح
    exports.PUMP_PROGRAM);
    return derivedAddress;
}
/**
 * Find global volume accumulator address
 */
function findGlobalVolumeAccumulator() {
    const [derivedAddress] = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("global_volume_accumulator")], exports.PUMP_PROGRAM);
    return derivedAddress;
}
/**
 * Find user volume accumulator address
 */
function findUserVolumeAccumulator(user) {
    const [derivedAddress] = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("user_volume_accumulator"), user.toBuffer()], exports.PUMP_PROGRAM);
    return derivedAddress;
}
// برای بهبود استخراج creator:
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
    var _a, _b;
    try {
        // منطق استخراج creator از تراکنش اصلی
        const tx = await connection.getTransaction(signature, {
            commitment: "confirmed",
            maxSupportedTransactionVersion: 0
        });
        if (!((_a = tx === null || tx === void 0 ? void 0 : tx.transaction) === null || _a === void 0 ? void 0 : _a.message)) {
            console.error("❌ No transaction message found");
            return null;
        }
        // برای VersionedMessage باید از getAccountKeys استفاده کنیم
        const accountKeys = tx.transaction.message.getAccountKeys({
            addressLookupTableAccounts: ((_b = tx.meta) === null || _b === void 0 ? void 0 : _b.loadedAddresses) ? [] : undefined,
        });
        if (!accountKeys || accountKeys.length === 0) {
            console.error("❌ No account keys found in transaction");
            return null;
        }
        // معمولا creator یا همون deployer، اولین account در accountKeys هست (fee payer)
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
            buyAmountSol: 0.0006, // مطابق با TRADE_AMOUNT در .env
            maxSlippage: 0.03, // Fixed: 3% like successful transactions
            maxRetries: 5, // Increased retries similar to Python implementation
            stabilizationDelay: 30000, // Increased stabilization delay (30 seconds for curve readiness)
            usePriorityFee: true
        };
    }
    /**
     * Enhanced buy method with improved retry logic and validation (based on Python implementation)
     */
    async buyTokenEnhanced(mint, bondingCurve, associatedBondingCurve, creator, amount, slippage = 0.25) {
        var _a;
        const startTime = Date.now();
        const maxRetries = this.config.maxRetries;
        // CRITICAL: Validate all inputs are real addresses, not placeholders
        if (!mint || mint.toString() === '11111111111111111111111111111111') {
            console.error(`❌ Invalid mint address: ${mint === null || mint === void 0 ? void 0 : mint.toString()}`);
            return {
                success: false,
                error: 'Invalid mint address (placeholder or null)',
                timestamp: Date.now(),
                tokenAddress: (mint === null || mint === void 0 ? void 0 : mint.toString()) || 'unknown'
            };
        }
        if (!bondingCurve || bondingCurve.toString() === '11111111111111111111111111111111') {
            console.error(`❌ Invalid bonding curve address: ${bondingCurve === null || bondingCurve === void 0 ? void 0 : bondingCurve.toString()}`);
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
                // Get associated token account - FIXED: correct parameter order
                const associatedTokenAccount = await (0, spl_token_1.getAssociatedTokenAddress)(mint, this.wallet.publicKey);
                const amountLamports = new bn_js_1.default(amount * exports.LAMPORTS_PER_SOL);
                // CRITICAL: Validate ATA address is correct
                console.log(`🔍 ATA Address: ${associatedTokenAccount.toString()}`);
                console.log(`🔑 Wallet: ${this.wallet.publicKey.toString()}`);
                console.log(`🪙 Mint: ${mint.toString()}`);
                // Fetch enhanced curve state with validation and retry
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
                // Calculate maximum SOL to spend with slippage
                const maxAmountLamports = new bn_js_1.default(amountLamports.toNumber() * (1 + slippage));
                console.log(`📊 Token price: ${tokenPrice.toFixed(10)} SOL`);
                console.log(`🎯 Expected tokens: ${tokenAmount.toFixed(6)}`);
                // Find derived addresses (for validation only - not all are used in transaction)
                const creatorVault = findCreatorVault(mint, creator);
                const globalVolumeAccumulator = findGlobalVolumeAccumulator();
                // const userVolumeAccumulator = findUserVolumeAccumulator(this.wallet.publicKey); // Not needed
                // Debug logs for PDA calculation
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
                // Create instructions
                const instructions = [];
                // Add compute budget instructions - Enhanced based on successful transactions
                instructions.push(web3_js_1.ComputeBudgetProgram.setComputeUnitLimit({ units: 200000 }), // Increased compute limit
                web3_js_1.ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 400000 }));
                // Create ATA if needed (idempotent)
                const ataInfo = await this.connection.getAccountInfo(associatedTokenAccount);
                if (!ataInfo) {
                    console.log(`[ATA] Creating ATA for mint: ${mint.toBase58()}`);
                    instructions.push((0, spl_token_1.createAssociatedTokenAccountInstruction)(this.wallet.publicKey, // payer
                    associatedTokenAccount, this.wallet.publicKey, // owner
                    mint));
                }
                // Create enhanced buy instruction with all required accounts
                const buyInstruction = this.createEnhancedBuyInstruction(mint, bondingCurve, associatedBondingCurve, associatedTokenAccount, creatorVault, globalVolumeAccumulator, new bn_js_1.default(tokenAmount * Math.pow(10, exports.TOKEN_DECIMALS)), maxAmountLamports);
                instructions.push(buyInstruction);
                // Create and send transaction
                const { blockhash } = await this.connection.getLatestBlockhash();
                const messageV0 = new web3_js_1.TransactionMessage({
                    payerKey: this.wallet.publicKey,
                    recentBlockhash: blockhash,
                    instructions,
                }).compileToV0Message();
                const tx = new web3_js_1.VersionedTransaction(messageV0);
                tx.sign([this.wallet]);
                // Send transaction with commitment
                console.log(`🚀 Sending transaction (attempt ${attempt + 1}/${maxRetries})...`);
                const signature = await this.connection.sendTransaction(tx, {
                    skipPreflight: true,
                    preflightCommitment: 'confirmed'
                });
                console.log(`📋 Transaction sent: https://explorer.solana.com/tx/${signature}`);
                // Confirm transaction
                const confirmation = await this.connection.confirmTransaction(signature, 'confirmed');
                console.log(`🔍 Transaction confirmation result:`, JSON.stringify(confirmation, null, 2));
                if ((_a = confirmation.value) === null || _a === void 0 ? void 0 : _a.err) {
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
                    const waitTime = Math.pow(2, attempt) * 1000; // Exponential backoff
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
    /**
     * Create enhanced buy instruction with all required accounts (based on Python implementation)
     */
    createEnhancedBuyInstruction(mint, bondingCurve, associatedBondingCurve, associatedTokenAccount, creatorVault, globalVolumeAccumulator, tokenAmount, maxAmountLamports) {
        // CORRECTED: Buy instruction discriminator from successful transaction analysis
        // Real successful transactions: 4631303335463105766 (hex: e6345c8dd8b14540)
        const discriminator = Buffer.alloc(8);
        discriminator.writeBigUInt64LE(BigInt("4631303335463105766"), 0);
        // Instruction data: discriminator + token_amount + max_sol_cost
        const data = Buffer.concat([
            discriminator,
            tokenAmount.toArrayLike(Buffer, 'le', 8),
            maxAmountLamports.toArrayLike(Buffer, 'le', 8)
        ]);
        // CORRECTED: Account structure from real successful transaction analysis (12 accounts)
        // Reference: 46nyVHR1iZECsETYQuu8oCVeWm6qRvqPU26ZmMsXQZpUP2AmmiR1BcZmF34s1gXLGSgftRsC3CwFnRsXPcvgk4Gm
        const keys = [
            { pubkey: exports.PUMP_GLOBAL, isSigner: false, isWritable: false }, // 0. global (4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf)
            { pubkey: associatedBondingCurve, isSigner: false, isWritable: true }, // 1. associated_bonding_curve (62qc2CNXwrYqQScmEdiZFFAnJR262PxWEuNQtxfafNgV)
            { pubkey: mint, isSigner: false, isWritable: false }, // 2. mint (8k4h14tQXTRB4juCjgudXvei5nn24Vw1hEZP97Aopump)
            { pubkey: bondingCurve, isSigner: false, isWritable: true }, // 3. bonding_curve (6VNW6ZdAg9gNFgqWwj9J5N2kWrvfRQ1fYNP41WxevWjt)
            { pubkey: associatedTokenAccount, isSigner: false, isWritable: true }, // 4. user_token_account (BdD6VmsM6Rq7SNPmGR6ypCrjhD87HDhmoswjNoZawW4y)
            { pubkey: this.wallet.publicKey, isSigner: true, isWritable: true }, // 5. user/buyer (3oChmNLWjqaFRePiq12n8R7FtUgiP5pPKzBsiRKshb6b)
            { pubkey: exports.SYSTEM_PROGRAM, isSigner: false, isWritable: false }, // 6. system_program (11111111111111111111111111111111)
            { pubkey: spl_token_1.TOKEN_PROGRAM_ID, isSigner: false, isWritable: false }, // 7. token_program (TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA)
            { pubkey: new web3_js_1.PublicKey('ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL'), isSigner: false, isWritable: false }, // 8. associated_token_program
            { pubkey: web3_js_1.SYSVAR_RENT_PUBKEY, isSigner: false, isWritable: false }, // 9. rent_sysvar (SysvarRent111111111111111111111111111111111)
            { pubkey: exports.PUMP_EVENT_AUTHORITY, isSigner: false, isWritable: false }, // 10. event_authority (Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1)
            { pubkey: exports.PUMP_PROGRAM, isSigner: false, isWritable: false } // 11. pump_program (6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P)
        ];
        // Debug log for account ordering
        console.log("🔍 Transaction Account Order:");
        keys.forEach((key, index) => {
            console.log(`   ${index}. ${key.pubkey.toString()} (${key.isSigner ? 'signer' : 'readonly'}, ${key.isWritable ? 'writable' : 'readonly'})`);
        });
        return new web3_js_1.TransactionInstruction({
            programId: exports.PUMP_PROGRAM, // فقط اینجا باید استفاده شود
            data,
            keys
        });
    }
    // Enhanced executeBuy method using the new architecture
    async executeBuy(tokenInfo) {
        const startTime = Date.now();
        console.log(`🎯 Starting enhanced buy execution for token: ${tokenInfo.mint.toString()}`);
        try {
            // Validate token info and extract creator if needed
            if (!tokenInfo.creator || tokenInfo.creator.toString() === '11111111111111111111111111111111') {
                console.warn('⚠️ No valid creator found in token info, trying to extract...');
                // Try to get creator from transaction signature first
                if (tokenInfo.signature) {
                    console.log(`🔍 Trying to extract creator from transaction: ${tokenInfo.signature}`);
                    const extractedCreator = await getCreatorFromTransaction(this.connection, tokenInfo.signature);
                    if (extractedCreator && extractedCreator.toString() !== '11111111111111111111111111111111') {
                        tokenInfo.creator = extractedCreator;
                        console.log(`✅ Creator extracted from transaction: ${tokenInfo.creator.toString()}`);
                    }
                }
                // If still no valid creator, try to get from curve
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
                // Final validation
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
            // Get required addresses
            const addresses = tokenInfo.signature && tokenInfo.creator
                ? await (0, pubkeys_1.getRequiredAddressesForBuyEnhanced)(this.connection, tokenInfo.mint, tokenInfo.creator, this.wallet.publicKey, tokenInfo.signature)
                : await (0, pubkeys_1.getRequiredAddressesForBuy)(this.connection, tokenInfo.mint, tokenInfo.creator, this.wallet.publicKey);
            // Add stabilization delay (similar to Python implementation)
            if (this.config.stabilizationDelay > 0) {
                console.log(`⏳ Waiting ${this.config.stabilizationDelay}ms for stabilization...`);
                await new Promise(resolve => setTimeout(resolve, this.config.stabilizationDelay));
            }
            // Use enhanced buy method
            const result = await this.buyTokenEnhanced(tokenInfo.mint, addresses.bondingCurve, addresses.associatedBondingCurve, tokenInfo.creator, this.config.buyAmountSol, this.config.maxSlippage);
            // Add execution metrics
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
//# sourceMappingURL=wallet-manager.js.map