/**
 * 🎯 WebSocket Token Detector
 * Detects new tokens using Solana WebSocket subscription
 */
import { EventEmitter } from 'events';
export interface TokenDetection {
    tokenAddress: string;
    transactionSignature: string;
    blockTime: number;
    logType: 'websocket';
}
export declare class EnhancedTokenDetector extends EventEmitter {
    private connection;
    private subscriptionId;
    private isRunning;
    private detectedTokens;
    private cleanupInterval;
    private readonly PUMP_PROGRAM_ID;
    constructor();
    /**
     * Start WebSocket monitoring for new tokens
     */
    startLogMonitoring(): Promise<void>;
    /**
     * Stop WebSocket monitoring
     */
    stopLogMonitoring(): Promise<void>;
    /**
     * Handle program account changes from WebSocket
     */
    private handleProgramAccountChange;
    /**
     * Clean up old detected tokens to prevent memory leaks
     */
    private cleanupDetectedTokens;
    /**
     * Get current status
     */
    getStatus(): {
        isRunning: boolean;
        detectedCount: number;
        subscriptionActive: boolean;
        rpcEndpoint: string;
    };
    /**
     * Clean up resources
     */
    destroy(): void;
}
