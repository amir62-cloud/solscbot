"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TradingTimers = exports.AdvancedTimer = void 0;
// 🕐 Advanced Timer System for PumpFun Sniper Bot
const events_1 = require("events");
class AdvancedTimer extends events_1.EventEmitter {
    constructor() {
        super(...arguments);
        this.timers = new Map();
        this.stats = new Map();
        this.configs = new Map();
    }
    /**
     * 🎯 Create or update a timer
     */
    setTimer(name, callback, config) {
        // Clear existing timer
        this.clearTimer(name);
        // Store configuration
        this.configs.set(name, config);
        // Initialize stats
        this.stats.set(name, {
            executions: 0,
            lastExecution: 0,
            totalRuntime: 0,
            averageInterval: config.interval,
            enabled: config.enabled ?? true
        });
        if (!config.enabled) {
            console.log(`⏸️ Timer "${name}" created but disabled`);
            return;
        }
        // Execute immediately if requested
        if (config.immediate) {
            this.executeTimer(name, callback);
        }
        // Set up recurring timer
        const timer = setInterval(async () => {
            if (this.configs.get(name)?.enabled) {
                await this.executeTimer(name, callback);
                // Check max executions
                const stats = this.stats.get(name);
                if (config.maxExecutions && stats && stats.executions >= config.maxExecutions) {
                    console.log(`🔚 Timer "${name}" reached max executions (${config.maxExecutions})`);
                    this.clearTimer(name);
                }
            }
        }, config.interval);
        this.timers.set(name, timer);
        console.log(`⏰ Timer "${name}" started (interval: ${config.interval}ms)`);
    }
    /**
     * ▶️ Execute timer callback and update stats
     */
    async executeTimer(name, callback) {
        const startTime = Date.now();
        const stats = this.stats.get(name);
        if (!stats)
            return;
        try {
            await callback();
            const executionTime = Date.now() - startTime;
            stats.executions++;
            stats.lastExecution = Date.now();
            stats.totalRuntime += executionTime;
            this.emit('timerExecuted', {
                name,
                executionTime,
                stats: { ...stats }
            });
        }
        catch (error) {
            console.error(`❌ Timer "${name}" execution failed:`, error);
            this.emit('timerError', { name, error });
        }
    }
    /**
     * 🛑 Clear specific timer
     */
    clearTimer(name) {
        const timer = this.timers.get(name);
        if (timer) {
            clearInterval(timer);
            this.timers.delete(name);
            console.log(`🛑 Timer "${name}" cleared`);
        }
    }
    /**
     * 🔄 Enable/disable timer
     */
    toggleTimer(name, enabled) {
        const config = this.configs.get(name);
        if (config) {
            config.enabled = enabled;
            console.log(`${enabled ? '▶️' : '⏸️'} Timer "${name}" ${enabled ? 'enabled' : 'disabled'}`);
        }
    }
    /**
     * 📊 Get timer statistics
     */
    getTimerStats(name) {
        return this.stats.get(name) || null;
    }
    /**
     * 📋 Get all timer statistics
     */
    getAllStats() {
        const result = {};
        for (const [name, stats] of this.stats.entries()) {
            result[name] = { ...stats };
        }
        return result;
    }
    /**
     * 🔍 List active timers
     */
    getActiveTimers() {
        return Array.from(this.timers.keys());
    }
    /**
     * 🧹 Clear all timers
     */
    clearAllTimers() {
        for (const name of this.timers.keys()) {
            this.clearTimer(name);
        }
        this.stats.clear();
        this.configs.clear();
        console.log('🧹 All timers cleared');
    }
    /**
     * 📈 Get performance summary
     */
    getPerformanceSummary() {
        const allStats = this.getAllStats();
        const totalExecutions = Object.values(allStats).reduce((sum, stats) => sum + stats.executions, 0);
        const totalRuntime = Object.values(allStats).reduce((sum, stats) => sum + stats.totalRuntime, 0);
        return {
            totalTimers: this.stats.size,
            activeTimers: this.timers.size,
            totalExecutions,
            averageRuntime: totalExecutions > 0 ? totalRuntime / totalExecutions : 0
        };
    }
}
exports.AdvancedTimer = AdvancedTimer;
/**
 * 🎯 Pre-configured timer setups for trading bot
 */
class TradingTimers {
    constructor() {
        this.timer = new AdvancedTimer();
        this.setupEventListeners();
    }
    setupEventListeners() {
        this.timer.on('timerExecuted', (data) => {
            if (data.executionTime > 5000) { // Log slow executions
                console.log(`⚠️ Slow timer execution: ${data.name} took ${data.executionTime}ms`);
            }
        });
        this.timer.on('timerError', (data) => {
            console.error(`❌ Timer error in ${data.name}:`, data.error);
        });
    }
    /**
     * 🔍 Token scanning timer
     */
    startTokenScanning(callback, intervalMs = 5000) {
        this.timer.setTimer('tokenScanning', callback, {
            interval: intervalMs,
            immediate: true,
            enabled: true
        });
    }
    /**
     * 📊 Status monitoring timer
     */
    startStatusMonitoring(callback, intervalMs = 30000) {
        this.timer.setTimer('statusMonitoring', callback, {
            interval: intervalMs,
            immediate: false,
            enabled: true
        });
    }
    /**
     * 💰 Profit checking timer
     */
    startProfitChecking(callback, intervalMs = 2000) {
        this.timer.setTimer('profitChecking', callback, {
            interval: intervalMs,
            immediate: false,
            enabled: true
        });
    }
    /**
     * 🛑 Stop loss checking timer
     */
    startStopLossChecking(callback, intervalMs = 1000) {
        this.timer.setTimer('stopLossChecking', callback, {
            interval: intervalMs,
            immediate: false,
            enabled: true
        });
    }
    /**
     * 🔄 RPC health checking timer
     */
    startRPCHealthCheck(callback, intervalMs = 10000) {
        this.timer.setTimer('rpcHealthCheck', callback, {
            interval: intervalMs,
            immediate: true,
            enabled: true
        });
    }
    /**
     * 📱 Telegram status updates
     */
    startTelegramUpdates(callback, intervalMs = 60000) {
        this.timer.setTimer('telegramUpdates', callback, {
            interval: intervalMs,
            immediate: false,
            enabled: true
        });
    }
    /**
     * 🎯 Get underlying timer system
     */
    getTimerSystem() {
        return this.timer;
    }
    /**
     * 🛑 Stop specific timer
     */
    stopTimer(name) {
        this.timer.clearTimer(name);
    }
    /**
     * ⏸️ Pause/resume timer
     */
    toggleTimer(name, enabled) {
        this.timer.toggleTimer(name, enabled);
    }
    /**
     * 📊 Get comprehensive stats
     */
    getStats() {
        return this.timer.getAllStats();
    }
    /**
     * 🛑 Stop all timers
     */
    stopAllTimers() {
        this.timer.clearAllTimers();
    }
    /**
     * 📈 Performance report
     */
    getPerformanceReport() {
        const summary = this.timer.getPerformanceSummary();
        const stats = this.getStats();
        let report = '📊 Timer Performance Report:\n';
        report += `├─ Total Timers: ${summary.totalTimers}\n`;
        report += `├─ Active Timers: ${summary.activeTimers}\n`;
        report += `├─ Total Executions: ${summary.totalExecutions}\n`;
        report += `├─ Average Runtime: ${summary.averageRuntime.toFixed(2)}ms\n`;
        report += `└─ Individual Stats:\n`;
        for (const [name, stat] of Object.entries(stats)) {
            const avgRuntime = stat.executions > 0 ? stat.totalRuntime / stat.executions : 0;
            report += `   ├─ ${name}: ${stat.executions} executions, ${avgRuntime.toFixed(2)}ms avg\n`;
        }
        return report;
    }
}
exports.TradingTimers = TradingTimers;
exports.default = TradingTimers;
//# sourceMappingURL=timer-system.js.map