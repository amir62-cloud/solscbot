import { EventEmitter } from 'events';
import { Connection, Keypair } from '@solana/web3.js';
export interface BotConfig {
    buyAmountSol: number;
    slippagePercent: number;
    priorityFee?: number;
}
/**
 * Simplified Bot Manager - just a thin wrapper around PumpFunBot
 * All heavy lifting now handled by Worker Pool Architecture in pump-bot.ts
 */
export declare class BotManager extends EventEmitter {
    private pumpBot;
    private config;
    private isRunning;
    constructor(connection: Connection, wallet: Keypair, config: BotConfig);
    /**
     * Public method for handling detected tokens (delegated to PumpFunBot)
     */
    handleDetectedToken(tokenData: any): Promise<void>;
    /**
     * Start the bot (delegate to PumpFunBot)
     */
    start(): Promise<void>;
    /**
     * Stop the bot (delegate to PumpFunBot)
     */
    stop(): Promise<void>;
    /**
     * Get simplified bot status
     */
    getStatus(): any;
    /**
     * Update bot configuration
     */
    updateConfig(newConfig: Partial<BotConfig>): void;
}
export default BotManager;
