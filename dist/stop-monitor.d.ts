import { EventEmitter } from 'events';
export interface StopCondition {
    id: string;
    type: 'profit' | 'loss' | 'time' | 'trades' | 'balance' | 'custom';
    threshold: number;
    currentValue: number;
    description: string;
    enabled: boolean;
    triggered: boolean;
    triggeredAt?: number;
    priority: 'low' | 'medium' | 'high' | 'critical';
}
export interface MonitoringStats {
    totalConditions: number;
    activeConditions: number;
    triggeredConditions: number;
    lastCheck: number;
    checkInterval: number;
    isMonitoring: boolean;
    uptime: number;
}
export declare class StopMonitoringSystem extends EventEmitter {
    private conditions;
    private monitoringTimer;
    private isMonitoring;
    private startTime;
    private checkInterval;
    private lastCheck;
    constructor(checkInterval?: number);
    /**
     * ➕ Add stop condition
     */
    addStopCondition(condition: Omit<StopCondition, 'triggered' | 'currentValue'>): void;
    /**
     * 🔄 Update condition value
     */
    updateConditionValue(id: string, currentValue: number): void;
    /**
     * 🎯 Check if condition should trigger
     */
    private shouldTriggerCondition;
    /**
     * 🚨 Trigger stop condition
     */
    private triggerCondition;
    /**
     * ▶️ Start monitoring
     */
    startMonitoring(): void;
    /**
     * 🔍 Perform monitoring check
     */
    private performMonitoringCheck;
    /**
     * ⏸️ Stop monitoring
     */
    stopMonitoring(): void;
    /**
     * 🗑️ Remove condition
     */
    removeCondition(id: string): void;
    /**
     * 🔄 Toggle condition
     */
    toggleCondition(id: string, enabled: boolean): void;
    /**
     * 🔄 Reset condition
     */
    resetCondition(id: string): void;
    /**
     * 🧹 Clear all conditions
     */
    clearAllConditions(): void;
    /**
     * 📊 Get monitoring statistics
     */
    getStats(): MonitoringStats;
    /**
     * 📋 Get all conditions
     */
    getAllConditions(): StopCondition[];
    /**
     * 🎯 Get specific condition
     */
    getCondition(id: string): StopCondition | undefined;
    /**
     * 🚨 Get triggered conditions
     */
    getTriggeredConditions(): StopCondition[];
    /**
     * ⚡ Get active conditions
     */
    getActiveConditions(): StopCondition[];
    /**
     * 📈 Generate monitoring report
     */
    generateReport(): string;
}
/**
 * 🎯 Pre-configured stop conditions for trading
 */
export declare class TradingStopMonitor {
    private monitor;
    private botStats;
    constructor(checkInterval?: number);
    private setupEventHandlers;
    private setupDefaultConditions;
    private updateConditionFromStats;
    /**
     * 📊 Update bot statistics
     */
    updateBotStats(stats: any): void;
    /**
     * ▶️ Start monitoring
     */
    start(): void;
    /**
     * ⏸️ Stop monitoring
     */
    stop(): void;
    /**
     * 🎯 Get monitor system
     */
    getMonitor(): StopMonitoringSystem;
    /**
     * 📊 Get status report
     */
    getStatusReport(): string;
    /**
     * ⚙️ Configure custom thresholds
     */
    configureThresholds(config: {
        profitTarget?: number;
        stopLoss?: number;
        maxTrades?: number;
        minBalance?: number;
        maxRuntime?: number;
    }): void;
}
export default TradingStopMonitor;
