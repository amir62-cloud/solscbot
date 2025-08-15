// 🕐 Advanced Timer System for PumpFun Sniper Bot
import { EventEmitter } from 'events';

export interface TimerConfig {
    interval: number;
    immediate?: boolean;
    maxExecutions?: number;
    enabled?: boolean;
}

export interface TimerStats {
    executions: number;
    lastExecution: number;
    totalRuntime: number;
    averageInterval: number;
    enabled: boolean;
}

export class AdvancedTimer extends EventEmitter {
    private timers: Map<string, NodeJS.Timeout> = new Map();
    private stats: Map<string, TimerStats> = new Map();
    private configs: Map<string, TimerConfig> = new Map();

    /**
     * 🎯 Create or update a timer
     */
    setTimer(name: string, callback: () => void | Promise<void>, config: TimerConfig): void {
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
    private async executeTimer(name: string, callback: () => void | Promise<void>): Promise<void> {
        const startTime = Date.now();
        const stats = this.stats.get(name);
        
        if (!stats) return;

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
            
        } catch (error) {
            console.error(`❌ Timer "${name}" execution failed:`, error);
            this.emit('timerError', { name, error });
        }
    }

    /**
     * 🛑 Clear specific timer
     */
    clearTimer(name: string): void {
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
    toggleTimer(name: string, enabled: boolean): void {
        const config = this.configs.get(name);
        if (config) {
            config.enabled = enabled;
            console.log(`${enabled ? '▶️' : '⏸️'} Timer "${name}" ${enabled ? 'enabled' : 'disabled'}`);
        }
    }

    /**
     * 📊 Get timer statistics
     */
    getTimerStats(name: string): TimerStats | null {
        return this.stats.get(name) || null;
    }

    /**
     * 📋 Get all timer statistics
     */
    getAllStats(): Record<string, TimerStats> {
        const result: Record<string, TimerStats> = {};
        for (const [name, stats] of this.stats.entries()) {
            result[name] = { ...stats };
        }
        return result;
    }

    /**
     * 🔍 List active timers
     */
    getActiveTimers(): string[] {
        return Array.from(this.timers.keys());
    }

    /**
     * 🧹 Clear all timers
     */
    clearAllTimers(): void {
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
    getPerformanceSummary(): {
        totalTimers: number;
        activeTimers: number;
        totalExecutions: number;
        averageRuntime: number;
    } {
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

/**
 * 🎯 Pre-configured timer setups for trading bot
 */
export class TradingTimers {
    private timer: AdvancedTimer;

    constructor() {
        this.timer = new AdvancedTimer();
        this.setupEventListeners();
    }

    private setupEventListeners(): void {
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
    startTokenScanning(callback: () => Promise<void>, intervalMs: number = 5000): void {
        this.timer.setTimer('tokenScanning', callback, {
            interval: intervalMs,
            immediate: true,
            enabled: true
        });
    }

    /**
     * 📊 Status monitoring timer
     */
    startStatusMonitoring(callback: () => void, intervalMs: number = 30000): void {
        this.timer.setTimer('statusMonitoring', callback, {
            interval: intervalMs,
            immediate: false,
            enabled: true
        });
    }

    /**
     * 💰 Profit checking timer
     */
    startProfitChecking(callback: () => Promise<void>, intervalMs: number = 2000): void {
        this.timer.setTimer('profitChecking', callback, {
            interval: intervalMs,
            immediate: false,
            enabled: true
        });
    }

    /**
     * 🛑 Stop loss checking timer
     */
    startStopLossChecking(callback: () => Promise<void>, intervalMs: number = 1000): void {
        this.timer.setTimer('stopLossChecking', callback, {
            interval: intervalMs,
            immediate: false,
            enabled: true
        });
    }

    /**
     * 🔄 RPC health checking timer
     */
    startRPCHealthCheck(callback: () => Promise<void>, intervalMs: number = 10000): void {
        this.timer.setTimer('rpcHealthCheck', callback, {
            interval: intervalMs,
            immediate: true,
            enabled: true
        });
    }

    /**
     * 📱 Telegram status updates
     */
    startTelegramUpdates(callback: () => Promise<void>, intervalMs: number = 60000): void {
        this.timer.setTimer('telegramUpdates', callback, {
            interval: intervalMs,
            immediate: false,
            enabled: true
        });
    }

    /**
     * 🎯 Get underlying timer system
     */
    getTimerSystem(): AdvancedTimer {
        return this.timer;
    }

    /**
     * 🛑 Stop specific timer
     */
    stopTimer(name: string): void {
        this.timer.clearTimer(name);
    }

    /**
     * ⏸️ Pause/resume timer
     */
    toggleTimer(name: string, enabled: boolean): void {
        this.timer.toggleTimer(name, enabled);
    }

    /**
     * 📊 Get comprehensive stats
     */
    getStats(): Record<string, TimerStats> {
        return this.timer.getAllStats();
    }

    /**
     * 🛑 Stop all timers
     */
    stopAllTimers(): void {
        this.timer.clearAllTimers();
    }

    /**
     * 📈 Performance report
     */
    getPerformanceReport(): string {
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

export default TradingTimers;
