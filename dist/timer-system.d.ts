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
export declare class AdvancedTimer extends EventEmitter {
    private timers;
    private stats;
    private configs;
    /**
     * 🎯 Create or update a timer
     */
    setTimer(name: string, callback: () => void | Promise<void>, config: TimerConfig): void;
    /**
     * ▶️ Execute timer callback and update stats
     */
    private executeTimer;
    /**
     * 🛑 Clear specific timer
     */
    clearTimer(name: string): void;
    /**
     * 🔄 Enable/disable timer
     */
    toggleTimer(name: string, enabled: boolean): void;
    /**
     * 📊 Get timer statistics
     */
    getTimerStats(name: string): TimerStats | null;
    /**
     * 📋 Get all timer statistics
     */
    getAllStats(): Record<string, TimerStats>;
    /**
     * 🔍 List active timers
     */
    getActiveTimers(): string[];
    /**
     * 🧹 Clear all timers
     */
    clearAllTimers(): void;
    /**
     * 📈 Get performance summary
     */
    getPerformanceSummary(): {
        totalTimers: number;
        activeTimers: number;
        totalExecutions: number;
        averageRuntime: number;
    };
}
/**
 * 🎯 Pre-configured timer setups for trading bot
 */
export declare class TradingTimers {
    private timer;
    constructor();
    private setupEventListeners;
    /**
     * 🔍 Token scanning timer
     */
    startTokenScanning(callback: () => Promise<void>, intervalMs?: number): void;
    /**
     * 📊 Status monitoring timer
     */
    startStatusMonitoring(callback: () => void, intervalMs?: number): void;
    /**
     * 💰 Profit checking timer
     */
    startProfitChecking(callback: () => Promise<void>, intervalMs?: number): void;
    /**
     * 🛑 Stop loss checking timer
     */
    startStopLossChecking(callback: () => Promise<void>, intervalMs?: number): void;
    /**
     * 🔄 RPC health checking timer
     */
    startRPCHealthCheck(callback: () => Promise<void>, intervalMs?: number): void;
    /**
     * 📱 Telegram status updates
     */
    startTelegramUpdates(callback: () => Promise<void>, intervalMs?: number): void;
    /**
     * 🎯 Get underlying timer system
     */
    getTimerSystem(): AdvancedTimer;
    /**
     * 🛑 Stop specific timer
     */
    stopTimer(name: string): void;
    /**
     * ⏸️ Pause/resume timer
     */
    toggleTimer(name: string, enabled: boolean): void;
    /**
     * 📊 Get comprehensive stats
     */
    getStats(): Record<string, TimerStats>;
    /**
     * 🛑 Stop all timers
     */
    stopAllTimers(): void;
    /**
     * 📈 Performance report
     */
    getPerformanceReport(): string;
}
export default TradingTimers;
