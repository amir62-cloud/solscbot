/**
 * 🎯 Enhanced Token Detection with Real-time RPC Logs
 * این فایل منطق جدید برای پیدا کردن توکن‌های جدید را پیاده می‌کند
 * بر اساس RPC connection و onLogs monitoring
 */

import { EventEmitter } from 'events';
import { PublicKey, Logs } from '@solana/web3.js';
import { RPCManager } from './rpc-manager';

export interface TokenDetection {
    tokenAddress: string;
    transactionSignature: string;
    blockTime: number;
    logType: 'mint' | 'mint2' | 'create';
}

export class EnhancedTokenDetector extends EventEmitter {
    private logsSubscriptionId: number | null = null;
    private isRunning = false;
    private detectedTokens = new Set<string>();
    private rpcManager: RPCManager;

    constructor(rpcManager?: RPCManager) {
        super();
        this.rpcManager = rpcManager || RPCManager.getInstance();
    }

    async startLogMonitoring(): Promise<void> {
        if (this.isRunning || this.logsSubscriptionId !== null) {
            console.log('⚠️ Log monitoring already running');
            return;
        }

        console.log('🚀 Starting real-time Solana network logs monitoring via RPC...');
        
        try {
            const connection = this.rpcManager.getConnection();
            this.isRunning = true;

            this.logsSubscriptionId = connection.onLogs(
                'all',
                (logs: Logs, context) => {
                    this.processLogs(logs);
                },
                'confirmed'
            );

            console.log('✅ Real-time RPC logs monitoring started');
            console.log('👀 Watching for token creation operations...');

        } catch (error) {
            console.error('❌ Error starting log monitoring:', error);
            this.isRunning = false;
        }
    }

    private processLogs(logs: Logs): void {
        try {
            if (this.isTokenCreationLog(logs)) {
                this.extractTokenFromLogs(logs);
            }
        } catch (error) {
            // Silently skip malformed logs
        }
    }

    private isTokenCreationLog(logs: Logs): boolean {
        const logMessages = logs.logs;
        
        return logMessages.some(log => 
            log.includes('Program log: Instruction: Create') ||
            log.includes('mint') ||
            log.includes('Mint') ||
            log.includes('Initialize') ||
            log.includes('CreateMetadataAccountV3') ||
            log.includes('InitializeMint')
        );
    }

    private async extractTokenFromLogs(logs: Logs): Promise<void> {
        try {
            const connection = this.rpcManager.getConnection();
            
            const transaction = await connection.getTransaction(logs.signature, {
                maxSupportedTransactionVersion: 0,
                commitment: 'confirmed'
            });

            if (!transaction || !transaction.meta) {
                return;
            }

            const postTokenBalances = transaction.meta.postTokenBalances || [];
            const preTokenBalances = transaction.meta.preTokenBalances || [];

            const preMints = new Set(preTokenBalances.map(b => b.mint));
            
            for (const postBalance of postTokenBalances) {
                if (postBalance.mint && !preMints.has(postBalance.mint)) {
                    if (!this.detectedTokens.has(postBalance.mint)) {
                        this.detectedTokens.add(postBalance.mint);
                        
                        const tokenInfo: TokenDetection = {
                            tokenAddress: postBalance.mint,
                            transactionSignature: logs.signature,
                            blockTime: transaction.blockTime || Date.now() / 1000,
                            logType: 'create'
                        };

                        console.log(`🎯 NEW TOKEN DETECTED: ${tokenInfo.tokenAddress}`);
                        
                        this.emit('tokenDetected', tokenInfo);
                        
                        if (this.detectedTokens.size > 1000) {
                            const firstItem = this.detectedTokens.values().next().value;
                            this.detectedTokens.delete(firstItem);
                        }
                    }
                }
            }
            
        } catch (error) {
            // Skip rate limited requests
        }
    }

    async stopLogMonitoring(): Promise<void> {
        console.log('🛑 Stopping log monitoring...');
        
        this.isRunning = false;
        
        if (this.logsSubscriptionId !== null) {
            const connection = this.rpcManager.getConnection();
            await connection.removeOnLogsListener(this.logsSubscriptionId);
            this.logsSubscriptionId = null;
        }
        
        console.log('✅ Log monitoring stopped');
    }

    isMonitoring(): boolean {
        return this.isRunning && this.logsSubscriptionId !== null;
    }

    getDetectedCount(): number {
        return this.detectedTokens.size;
    }
}
