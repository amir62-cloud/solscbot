/**
 * 🎯 WebSocket Token Detector
 * Detects new tokens using Solana WebSocket subscription
 */

import { EventEmitter } from 'events';
import { Connection, PublicKey } from '@solana/web3.js';
import { CONFIG } from './config';

export interface TokenDetection {
    tokenAddress: string;
    transactionSignature: string;
    blockTime: number;
    logType: 'websocket';
}

export class EnhancedTokenDetector extends EventEmitter {
    private connection: Connection;
    private subscriptionId: number | null = null;
    private isRunning = false;
    private detectedTokens = new Set<string>();
    private cleanupInterval: NodeJS.Timeout | null = null;

    // Pump.fun program ID
    private readonly PUMP_PROGRAM_ID = new PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');

    constructor() {
        super();
        
        // Initialize connection using the first RPC endpoint and WebSocket endpoint
        const rpcUrl = CONFIG.RPC_HTTP_LIST[0];
        const wsUrl = CONFIG.RPC_WSS_LIST[0];
        
        this.connection = new Connection(rpcUrl, {
            commitment: 'confirmed',
            wsEndpoint: wsUrl
        });

        // Setup cleanup interval to prevent memory leaks
        this.cleanupInterval = setInterval(() => {
            this.cleanupDetectedTokens();
        }, 10 * 60 * 1000); // Every 10 minutes
    }

    /**
     * Start WebSocket monitoring for new tokens
     */
    public async startLogMonitoring(): Promise<void> {
        if (this.isRunning) {
            console.log('🔄 WebSocket monitoring is already running');
            return;
        }

        console.log('�� Starting WebSocket token monitoring...');
        
        try {
            // Subscribe to program account changes for Pump.fun
            this.subscriptionId = this.connection.onProgramAccountChange(
                this.PUMP_PROGRAM_ID,
                (accountInfo, context) => {
                    this.handleProgramAccountChange(accountInfo, context);
                },
                {
                    commitment: 'confirmed',
                    encoding: 'base64'
                }
            );

            this.isRunning = true;
            console.log('✅ WebSocket monitoring started');
            console.log('👀 Watching for Pump.fun token creation...');

        } catch (error) {
            console.error('❌ Failed to start WebSocket monitoring:', error);
            this.emit('error', error);
            throw error;
        }
    }

    /**
     * Stop WebSocket monitoring
     */
    public async stopLogMonitoring(): Promise<void> {
        if (!this.isRunning) {
            return;
        }

        console.log('🛑 Stopping WebSocket monitoring...');

        try {
            if (this.subscriptionId !== null) {
                await this.connection.removeProgramAccountChangeListener(this.subscriptionId);
                this.subscriptionId = null;
            }

            this.isRunning = false;
            console.log('✅ WebSocket monitoring stopped');

        } catch (error) {
            console.error('❌ Error stopping WebSocket monitoring:', error);
            this.emit('error', error);
        }
    }

    /**
     * Handle program account changes from WebSocket
     */
    private handleProgramAccountChange(accountInfo: any, context: any): void {
        try {
            // Extract token information from account change
            const tokenAddress = accountInfo.accountId?.toString();
            if (!tokenAddress) return;

            // Check if we've already detected this token
            if (this.detectedTokens.has(tokenAddress)) {
                return;
            }

            // Add to detected tokens set
            this.detectedTokens.add(tokenAddress);

            // Create token detection object
            const detection: TokenDetection = {
                tokenAddress,
                transactionSignature: context.slot?.toString() || 'unknown',
                blockTime: Date.now(),
                logType: 'websocket'
            };

            console.log(`🎯 New token detected via WebSocket: ${tokenAddress}`);
            
            // Emit the detection event
            this.emit('tokenDetected', detection);

        } catch (error) {
            console.error('❌ Error processing WebSocket account change:', error);
            this.emit('error', error);
        }
    }

    /**
     * Clean up old detected tokens to prevent memory leaks
     */
    private cleanupDetectedTokens(): void {
        console.log(`🧹 Cleaning up detected tokens. Current count: ${this.detectedTokens.size}`);
        
        // Keep only recent tokens (clear all for now, but in production you might want to keep recent ones)
        this.detectedTokens.clear();
        
        console.log('✅ Token cleanup completed');
    }

    /**
     * Get current status
     */
    public getStatus() {
        return {
            isRunning: this.isRunning,
            detectedCount: this.detectedTokens.size,
            subscriptionActive: this.subscriptionId !== null,
            rpcEndpoint: CONFIG.RPC_HTTP_LIST[0]
        };
    }

    /**
     * Clean up resources
     */
    public destroy(): void {
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
            this.cleanupInterval = null;
        }
        
        this.stopLogMonitoring().catch(console.error);
    }
}
