/**
 * 🚀 PumpFun Sniper Bot - Main Application Entry Point
 * ⚡ Simplified, High-performance, Production-ready Bot
 */
import { EventEmitter } from 'events';
export interface BotStats {
    isRunning: boolean;
    startTime: number;
    uptime: string;
    tradesInitiated: number;
    tradesSucceeded: number;
    tradesFailed: number;
    netProfit: number;
    walletAddress: string;
    solBalance: number;
    activePositions: number;
    rpcEndpoint: string;
}
/**
 * 🤖 Main PumpFun Sniper Bot Class
 * Simplified architecture with core functionality
 */
export declare class PumpfunSniperBot extends EventEmitter {
    private isRunning;
    private startTime;
    private detector;
    private manager;
    private statsInterval;
    constructor();
    /**
     * 🚀 Starts the bot and all its components
     */
    start(): Promise<void>;
    /**
     * 🛑 Stops the bot and performs graceful shutdown
     */
    stop(): Promise<void>;
    /**
     * 🔗 Sets up event listeners between components
     */
    private setupEventListeners;
    /**
     * 📊 Starts periodic statistics monitoring
     */
    private startStatsMonitoring;
    /**
     * 📈 Retrieves current bot statistics
     */
    getStats(): BotStats;
    /**
     * 🛡️ Setup graceful shutdown handlers
     */
    private setupGracefulShutdown;
}
/**
 * 🎯 Simple main function for CLI usage
 */
export declare function main(): Promise<void>;
export default PumpfunSniperBot;
