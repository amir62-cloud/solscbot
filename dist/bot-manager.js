"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BotManager = void 0;
const events_1 = require("events");
const pump_bot_1 = require("./pump-bot");
/**
 * Simplified Bot Manager - just a thin wrapper around PumpFunBot
 * All heavy lifting now handled by Worker Pool Architecture in pump-bot.ts
 */
class BotManager extends events_1.EventEmitter {
    constructor(connection, wallet, config) {
        super();
        this.isRunning = false;
        this.config = config;
        // Simple initialization - PumpFunBot handles everything
        const pumpConfig = {
            buyAmountSol: config.buyAmountSol,
            slippagePercent: config.slippagePercent
        };
        this.pumpBot = new pump_bot_1.PumpFunBot(connection, wallet, pumpConfig);
        console.log(`🤖 Simplified BotManager initialized`);
        console.log(`   💰 Buy Amount: ${config.buyAmountSol} SOL`);
        console.log(`   📊 Slippage: ${config.slippagePercent}%`);
    }
    /**
     * Public method for handling detected tokens (delegated to PumpFunBot)
     */
    async handleDetectedToken(tokenData) {
        if (!this.isRunning)
            return;
        // Simply delegate to PumpFunBot's worker pool
        // The token detection is already handled by WebSocket in pump-bot
        console.log(`🎯 Token forwarded to Worker Pool: ${(tokenData === null || tokenData === void 0 ? void 0 : tokenData.mint) || 'unknown'}`);
    }
    /**
     * Start the bot (delegate to PumpFunBot)
     */
    async start() {
        if (this.isRunning) {
            console.log('⚠️ Bot is already running');
            return;
        }
        try {
            await this.pumpBot.start();
            this.isRunning = true;
            console.log('🟢 BotManager started - Worker Pool active');
            this.emit('started');
        }
        catch (error) {
            console.error('❌ Failed to start bot:', error);
            this.emit('error', error);
            throw error;
        }
    }
    /**
     * Stop the bot (delegate to PumpFunBot)
     */
    async stop() {
        if (!this.isRunning) {
            console.log('⚠️ Bot is not running');
            return;
        }
        try {
            await this.pumpBot.stop();
            this.isRunning = false;
            console.log('🔴 BotManager stopped');
            this.emit('stopped');
        }
        catch (error) {
            console.error('❌ Error stopping bot:', error);
            this.emit('error', error);
        }
    }
    /**
     * Get simplified bot status
     */
    getStatus() {
        const pumpStats = this.pumpBot.getStats();
        return {
            isRunning: this.isRunning,
            config: this.config,
            stats: pumpStats,
            workerPool: {
                active: 'Managed by PumpFunBot',
                architecture: 'Worker Pool with 5 concurrent workers'
            }
        };
    }
    /**
     * Update bot configuration
     */
    updateConfig(newConfig) {
        this.config = Object.assign(Object.assign({}, this.config), newConfig);
        console.log('⚙️ BotManager configuration updated:', this.config);
        this.emit('configUpdated', this.config);
    }
}
exports.BotManager = BotManager;
exports.default = BotManager;
//# sourceMappingURL=bot-manager.js.map