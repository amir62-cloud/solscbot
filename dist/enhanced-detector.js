"use strict";
/**
 * 🎯 Enhanced Token Detection with Log Monitoring
 * این فایل منطق جدید برای پیدا کردن توکن‌های جدید را پیاده می‌کند
 * بر اساس monitoring logs شبکه و اضافه کردن به لیست خرید
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnhancedTokenDetector = void 0;
const web3_js_1 = require("@solana/web3.js");
const events_1 = require("events");
const logger_1 = require("./shared/logger");
const config_1 = require("./config");
class EnhancedTokenDetector extends events_1.EventEmitter {
    constructor() {
        super();
        this.isRunning = false;
        this.buyList = new Set();
        this.processedSignatures = new Set();
        this.connection = new web3_js_1.Connection(config_1.CONFIG.RPC_HTTP_LIST[0], 'confirmed');
    }
    /**
     * 🚀 Start enhanced token detection using logs monitoring
     */
    async startLogMonitoring() {
        if (this.isRunning) {
            logger_1.logger.warn('Log monitoring already running');
            return;
        }
        this.isRunning = true;
        logger_1.logger.info('🔍 Starting enhanced log monitoring for new tokens...');
        // Start monitoring loop
        this.monitorNetworkLogs();
    }
    /**
     * 📊 Monitor network logs for new token creation
     */
    async monitorNetworkLogs() {
        while (this.isRunning) {
            try {
                // Get recent signatures for PumpFun program
                const signatures = await this.connection.getSignaturesForAddress(new web3_js_1.PublicKey(config_1.PROGRAM_ID), {
                    limit: 50
                    // Note: commitment is handled at connection level
                });
                // Process new signatures
                for (const sigInfo of signatures) {
                    if (!this.processedSignatures.has(sigInfo.signature)) {
                        await this.processSignature(sigInfo);
                        this.processedSignatures.add(sigInfo.signature);
                    }
                }
                // Clean old processed signatures (keep last 1000)
                if (this.processedSignatures.size > 1000) {
                    const sigArray = Array.from(this.processedSignatures);
                    sigArray.slice(0, -500).forEach(sig => {
                        this.processedSignatures.delete(sig);
                    });
                }
                // Wait before next check
                await this.sleep(2000); // Check every 2 seconds
            }
            catch (error) {
                logger_1.logger.error('Error monitoring network logs:', error);
                await this.sleep(5000); // Wait longer on error
            }
        }
    }
    /**
     * 🔍 Process individual signature to detect new token creation
     */
    async processSignature(sigInfo) {
        try {
            // Get transaction details
            const transaction = await this.connection.getTransaction(sigInfo.signature, {
                commitment: 'confirmed',
                maxSupportedTransactionVersion: 0
            });
            if (!transaction || !transaction.meta) {
                return;
            }
            // Check if this is a token creation transaction
            const result = await this.analyzeTransactionForTokenCreation(transaction, sigInfo);
            if (result) {
                logger_1.logger.info('🎯 New token detected from logs:', {
                    mint: result.tokenMint.toString(),
                    creator: result.creator.toString().slice(0, 8) + '...',
                    signature: result.signature.slice(0, 8) + '...',
                    slot: result.slot
                });
                // Add to buy list if criteria met
                if (result.shouldBuy) {
                    this.addToBuyList(result.tokenMint.toString());
                    logger_1.logger.info('💰 Token added to buy list:', result.tokenMint.toString());
                }
                // Emit event for further processing
                this.emit('newTokenDetected', result);
            }
        }
        catch (error) {
            logger_1.logger.error('Error processing signature:', {
                signature: sigInfo.signature,
                error: error
            });
        }
    }
    /**
     * 🧮 Analyze transaction for token creation
     */
    async analyzeTransactionForTokenCreation(transaction, sigInfo) {
        try {
            // Check if transaction involves PumpFun program
            const programIds = transaction.transaction.message.staticAccountKeys
                .map((key) => key.toString());
            if (!programIds.includes(config_1.PROGRAM_ID)) {
                return null;
            }
            // Look for "create" instruction in logs
            const logs = transaction.meta.logMessages || [];
            const hasCreateInstruction = logs.some((log) => log.includes('invoke') && log.includes('create'));
            if (!hasCreateInstruction) {
                return null;
            }
            // Extract mint and creator from account keys
            const accountKeys = transaction.transaction.message.staticAccountKeys;
            // First account after program is usually the mint
            const tokenMint = accountKeys[1];
            const creator = accountKeys[0]; // Signer is usually creator
            // Look for bonding curve in account keys
            let bondingCurve = accountKeys.find((key, index) => index > 1 && index < 10 // Bonding curve is usually in first few accounts
            );
            if (!bondingCurve) {
                bondingCurve = accountKeys[2]; // Fallback
            }
            // Determine if we should buy this token
            const shouldBuy = await this.evaluateBuyCriteria(tokenMint, creator, transaction);
            return {
                tokenMint,
                bondingCurve,
                creator,
                signature: sigInfo.signature,
                slot: sigInfo.slot || 0,
                blockTime: sigInfo.blockTime || Date.now() / 1000,
                shouldBuy
            };
        }
        catch (error) {
            logger_1.logger.error('Error analyzing transaction:', error);
            return null;
        }
    }
    /**
     * 📝 Evaluate criteria for buying new token
     */
    async evaluateBuyCriteria(tokenMint, creator, transaction) {
        try {
            // Criteria 1: Check if creator is not blacklisted
            // (Add your blacklist logic here)
            // Criteria 2: Check initial liquidity
            const logs = transaction.meta.logMessages || [];
            const hasInitialLiquidity = logs.some((log) => log.includes('transfer') || log.includes('deposit'));
            // Criteria 3: Quick initial checks
            const shouldBuy = hasInitialLiquidity &&
                config_1.CONFIG.AUTO_TRADE_ENABLED &&
                !this.buyList.has(tokenMint.toString());
            return shouldBuy;
        }
        catch (error) {
            logger_1.logger.error('Error evaluating buy criteria:', error);
            return false;
        }
    }
    /**
     * 💰 Add token to buy list
     */
    addToBuyList(tokenAddress) {
        this.buyList.add(tokenAddress);
        // Emit event - خرید باید در جای دیگر انجام شود
        this.emit('tokenAddedToBuyList', {
            tokenAddress,
            timestamp: Date.now()
        });
        // Auto-remove from buy list after timeout (prevent stale buys)
        setTimeout(() => {
            this.buyList.delete(tokenAddress);
            logger_1.logger.debug('Token removed from buy list due to timeout:', tokenAddress);
        }, 30000); // 30 seconds timeout
    }
    /**
     * 📋 Get current buy list
     */
    getBuyList() {
        return Array.from(this.buyList);
    }
    /**
     * 🛑 Stop log monitoring
     */
    async stopLogMonitoring() {
        this.isRunning = false;
        this.buyList.clear();
        this.processedSignatures.clear();
        logger_1.logger.info('Log monitoring stopped');
    }
    /**
     * 💤 Sleep utility
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
exports.EnhancedTokenDetector = EnhancedTokenDetector;
//# sourceMappingURL=enhanced-detector.js.map