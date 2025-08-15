/**
 * 🎯 Enhanced Token Detection with Log Monitoring
 * این فایل منطق جدید برای پیدا کردن توکن‌های جدید را پیاده می‌کند
 * بر اساس monitoring logs شبکه و اضافه کردن به لیست خرید
 */

import { Connection, PublicKey, ConfirmedSignatureInfo } from '@solana/web3.js';
import { EventEmitter } from 'events';
import { logger } from './shared/logger';
import { CONFIG, PROGRAM_ID } from './config';

export interface NewTokenDetectionResult {
    tokenMint: PublicKey;
    bondingCurve: PublicKey;
    creator: PublicKey;
    signature: string;
    slot: number;
    blockTime: number;
    shouldBuy: boolean;
}

export class EnhancedTokenDetector extends EventEmitter {
    private connection: Connection;
    private isRunning = false;
    private buyList = new Set<string>();
    private processedSignatures = new Set<string>();
    
    constructor() {
        super();
        this.connection = new Connection(CONFIG.RPC_HTTP_LIST[0], 'confirmed');
    }

    /**
     * 🚀 Start enhanced token detection using logs monitoring
     */
    async startLogMonitoring(): Promise<void> {
        if (this.isRunning) {
            logger.warn('Log monitoring already running');
            return;
        }

        this.isRunning = true;
        logger.info('🔍 Starting enhanced log monitoring for new tokens...');

        // Start monitoring loop
        this.monitorNetworkLogs();
    }

    /**
     * 📊 Monitor network logs for new token creation
     */
    private async monitorNetworkLogs(): Promise<void> {
        while (this.isRunning) {
            try {
                // Get recent signatures for PumpFun program
                const signatures = await this.connection.getSignaturesForAddress(
                    new PublicKey(PROGRAM_ID),
                    {
                        limit: 50
                        // Note: commitment is handled at connection level
                    }
                );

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

            } catch (error) {
                logger.error('Error monitoring network logs:', error);
                await this.sleep(5000); // Wait longer on error
            }
        }
    }

    /**
     * 🔍 Process individual signature to detect new token creation
     */
    private async processSignature(sigInfo: ConfirmedSignatureInfo): Promise<void> {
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
                logger.info('🎯 New token detected from logs:', {
                    mint: result.tokenMint.toString(),
                    creator: result.creator.toString().slice(0, 8) + '...',
                    signature: result.signature.slice(0, 8) + '...',
                    slot: result.slot
                });

                // Add to buy list if criteria met
                if (result.shouldBuy) {
                    this.addToBuyList(result.tokenMint.toString());
                    logger.info('💰 Token added to buy list:', result.tokenMint.toString());
                }

                // Emit event for further processing
                this.emit('newTokenDetected', result);
            }

        } catch (error) {
            logger.error('Error processing signature:', { 
                signature: sigInfo.signature,
                error: error 
            });
        }
    }

    /**
     * 🧮 Analyze transaction for token creation
     */
    private async analyzeTransactionForTokenCreation(
        transaction: any,
        sigInfo: ConfirmedSignatureInfo
    ): Promise<NewTokenDetectionResult | null> {
        try {
            // Check if transaction involves PumpFun program
            const programIds = transaction.transaction.message.staticAccountKeys
                .map((key: any) => key.toString());
            
            if (!programIds.includes(PROGRAM_ID)) {
                return null;
            }

            // Look for "create" instruction in logs
            const logs = transaction.meta.logMessages || [];
            const hasCreateInstruction = logs.some((log: string) => 
                log.includes('invoke') && log.includes('create')
            );

            if (!hasCreateInstruction) {
                return null;
            }

            // Extract mint and creator from account keys
            const accountKeys = transaction.transaction.message.staticAccountKeys;
            
            // First account after program is usually the mint
            const tokenMint = accountKeys[1];
            const creator = accountKeys[0]; // Signer is usually creator
            
            // Look for bonding curve in account keys
            let bondingCurve = accountKeys.find((key: any, index: number) => 
                index > 1 && index < 10 // Bonding curve is usually in first few accounts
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

        } catch (error) {
            logger.error('Error analyzing transaction:', error);
            return null;
        }
    }

    /**
     * 📝 Evaluate criteria for buying new token
     */
    private async evaluateBuyCriteria(
        tokenMint: PublicKey,
        creator: PublicKey,
        transaction: any
    ): Promise<boolean> {
        try {
            // Criteria 1: Check if creator is not blacklisted
            // (Add your blacklist logic here)

            // Criteria 2: Check initial liquidity
            const logs = transaction.meta.logMessages || [];
            const hasInitialLiquidity = logs.some((log: string) => 
                log.includes('transfer') || log.includes('deposit')
            );

            // Criteria 3: Quick initial checks
            const shouldBuy = hasInitialLiquidity && 
                             CONFIG.AUTO_TRADE_ENABLED &&
                             !this.buyList.has(tokenMint.toString());

            return shouldBuy;

        } catch (error) {
            logger.error('Error evaluating buy criteria:', error);
            return false;
        }
    }

    /**
     * 💰 Add token to buy list
     */
    private addToBuyList(tokenAddress: string): void {
        this.buyList.add(tokenAddress);
        
        // Emit event - خرید باید در جای دیگر انجام شود
        this.emit('tokenAddedToBuyList', {
            tokenAddress,
            timestamp: Date.now()
        });

        // Auto-remove from buy list after timeout (prevent stale buys)
        setTimeout(() => {
            this.buyList.delete(tokenAddress);
            logger.debug('Token removed from buy list due to timeout:', tokenAddress);
        }, 30000); // 30 seconds timeout
    }

    /**
     * 📋 Get current buy list
     */
    getBuyList(): string[] {
        return Array.from(this.buyList);
    }

    /**
     * 🛑 Stop log monitoring
     */
    async stopLogMonitoring(): Promise<void> {
        this.isRunning = false;
        this.buyList.clear();
        this.processedSignatures.clear();
        logger.info('Log monitoring stopped');
    }

    /**
     * 💤 Sleep utility
     */
    private sleep(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
