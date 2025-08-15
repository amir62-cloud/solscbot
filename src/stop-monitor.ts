// 🛑 Advanced Stop Monitoring System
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

export class StopMonitoringSystem extends EventEmitter {
    private conditions: Map<string, StopCondition> = new Map();
    private monitoringTimer: NodeJS.Timeout | null = null;
    private isMonitoring = false;
    private startTime = Date.now();
    private checkInterval = 1000; // Default 1 second
    private lastCheck = 0;

    constructor(checkInterval: number = 1000) {
        super();
        this.checkInterval = checkInterval;
        console.log('🛑 Stop Monitoring System initialized');
    }

    /**
     * ➕ Add stop condition
     */
    addStopCondition(condition: Omit<StopCondition, 'triggered' | 'currentValue'>): void {
        const fullCondition: StopCondition = {
            ...condition,
            triggered: false,
            currentValue: 0
        };

        this.conditions.set(condition.id, fullCondition);
        console.log(`➕ Stop condition added: ${condition.id} (${condition.type})`);
        
        this.emit('conditionAdded', fullCondition);
    }

    /**
     * 🔄 Update condition value
     */
    updateConditionValue(id: string, currentValue: number): void {
        const condition = this.conditions.get(id);
        if (!condition) return;

        condition.currentValue = currentValue;
        
        // Check if condition should trigger
        if (condition.enabled && !condition.triggered) {
            const shouldTrigger = this.shouldTriggerCondition(condition);
            
            if (shouldTrigger) {
                this.triggerCondition(condition);
            }
        }
    }

    /**
     * 🎯 Check if condition should trigger
     */
    private shouldTriggerCondition(condition: StopCondition): boolean {
        switch (condition.type) {
            case 'profit':
                return condition.currentValue >= condition.threshold;
            case 'loss':
                return condition.currentValue <= condition.threshold;
            case 'time':
                return (Date.now() - this.startTime) >= condition.threshold;
            case 'trades':
                return condition.currentValue >= condition.threshold;
            case 'balance':
                return condition.currentValue <= condition.threshold;
            case 'custom':
                // Custom logic handled by external callback
                return false;
            default:
                return false;
        }
    }

    /**
     * 🚨 Trigger stop condition
     */
    private triggerCondition(condition: StopCondition): void {
        condition.triggered = true;
        condition.triggeredAt = Date.now();

        console.log(`🚨 STOP CONDITION TRIGGERED: ${condition.id}`);
        console.log(`   Type: ${condition.type}`);
        console.log(`   Description: ${condition.description}`);
        console.log(`   Threshold: ${condition.threshold}`);
        console.log(`   Current Value: ${condition.currentValue}`);
        console.log(`   Priority: ${condition.priority}`);

        this.emit('conditionTriggered', condition);

        // Handle different priorities
        switch (condition.priority) {
            case 'critical':
                console.log('🔴 CRITICAL STOP - Immediate shutdown required!');
                this.emit('emergencyStop', condition);
                break;
            case 'high':
                console.log('🟠 HIGH PRIORITY STOP - Action required');
                this.emit('highPriorityStop', condition);
                break;
            case 'medium':
                console.log('🟡 MEDIUM PRIORITY STOP');
                this.emit('mediumPriorityStop', condition);
                break;
            case 'low':
                console.log('🟢 LOW PRIORITY STOP - Info only');
                this.emit('lowPriorityStop', condition);
                break;
        }
    }

    /**
     * ▶️ Start monitoring
     */
    startMonitoring(): void {
        if (this.isMonitoring) {
            console.log('⚠️ Monitoring already active');
            return;
        }

        this.isMonitoring = true;
        this.startTime = Date.now();

        this.monitoringTimer = setInterval(() => {
            this.performMonitoringCheck();
        }, this.checkInterval);

        console.log(`▶️ Stop monitoring started (interval: ${this.checkInterval}ms)`);
        this.emit('monitoringStarted');
    }

    /**
     * 🔍 Perform monitoring check
     */
    private performMonitoringCheck(): void {
        this.lastCheck = Date.now();
        
        for (const condition of this.conditions.values()) {
            if (condition.enabled && !condition.triggered) {
                // Emit check event for external value updates
                this.emit('checkCondition', condition);
            }
        }
    }

    /**
     * ⏸️ Stop monitoring
     */
    stopMonitoring(): void {
        if (!this.isMonitoring) {
            console.log('⚠️ Monitoring already stopped');
            return;
        }

        this.isMonitoring = false;

        if (this.monitoringTimer) {
            clearInterval(this.monitoringTimer);
            this.monitoringTimer = null;
        }

        console.log('⏸️ Stop monitoring stopped');
        this.emit('monitoringStopped');
    }

    /**
     * 🗑️ Remove condition
     */
    removeCondition(id: string): void {
        if (this.conditions.delete(id)) {
            console.log(`🗑️ Stop condition removed: ${id}`);
            this.emit('conditionRemoved', id);
        }
    }

    /**
     * 🔄 Toggle condition
     */
    toggleCondition(id: string, enabled: boolean): void {
        const condition = this.conditions.get(id);
        if (condition) {
            condition.enabled = enabled;
            console.log(`${enabled ? '✅' : '❌'} Condition ${id} ${enabled ? 'enabled' : 'disabled'}`);
            this.emit('conditionToggled', { id, enabled });
        }
    }

    /**
     * 🔄 Reset condition
     */
    resetCondition(id: string): void {
        const condition = this.conditions.get(id);
        if (condition) {
            condition.triggered = false;
            condition.triggeredAt = undefined;
            condition.currentValue = 0;
            console.log(`🔄 Condition ${id} reset`);
            this.emit('conditionReset', id);
        }
    }

    /**
     * 🧹 Clear all conditions
     */
    clearAllConditions(): void {
        this.conditions.clear();
        console.log('🧹 All stop conditions cleared');
        this.emit('allConditionsCleared');
    }

    /**
     * 📊 Get monitoring statistics
     */
    getStats(): MonitoringStats {
        const activeConditions = Array.from(this.conditions.values()).filter(c => c.enabled && !c.triggered).length;
        const triggeredConditions = Array.from(this.conditions.values()).filter(c => c.triggered).length;

        return {
            totalConditions: this.conditions.size,
            activeConditions,
            triggeredConditions,
            lastCheck: this.lastCheck,
            checkInterval: this.checkInterval,
            isMonitoring: this.isMonitoring,
            uptime: Date.now() - this.startTime
        };
    }

    /**
     * 📋 Get all conditions
     */
    getAllConditions(): StopCondition[] {
        return Array.from(this.conditions.values());
    }

    /**
     * 🎯 Get specific condition
     */
    getCondition(id: string): StopCondition | undefined {
        return this.conditions.get(id);
    }

    /**
     * 🚨 Get triggered conditions
     */
    getTriggeredConditions(): StopCondition[] {
        return Array.from(this.conditions.values()).filter(c => c.triggered);
    }

    /**
     * ⚡ Get active conditions
     */
    getActiveConditions(): StopCondition[] {
        return Array.from(this.conditions.values()).filter(c => c.enabled && !c.triggered);
    }

    /**
     * 📈 Generate monitoring report
     */
    generateReport(): string {
        const stats = this.getStats();
        const triggered = this.getTriggeredConditions();
        const active = this.getActiveConditions();

        let report = '📊 Stop Monitoring Report:\n';
        report += `├─ Monitoring: ${stats.isMonitoring ? '✅ Active' : '❌ Stopped'}\n`;
        report += `├─ Uptime: ${(stats.uptime / 1000).toFixed(0)} seconds\n`;
        report += `├─ Total Conditions: ${stats.totalConditions}\n`;
        report += `├─ Active: ${stats.activeConditions}\n`;
        report += `├─ Triggered: ${stats.triggeredConditions}\n`;
        report += `└─ Last Check: ${stats.lastCheck > 0 ? new Date(stats.lastCheck).toLocaleTimeString() : 'Never'}\n`;

        if (triggered.length > 0) {
            report += '\n🚨 Triggered Conditions:\n';
            triggered.forEach(condition => {
                report += `   ├─ ${condition.id} (${condition.type}): ${condition.description}\n`;
                report += `   │  Value: ${condition.currentValue} vs Threshold: ${condition.threshold}\n`;
                report += `   │  Triggered: ${condition.triggeredAt ? new Date(condition.triggeredAt).toLocaleTimeString() : 'Unknown'}\n`;
            });
        }

        if (active.length > 0) {
            report += '\n⚡ Active Conditions:\n';
            active.forEach(condition => {
                const progress = condition.type === 'loss' ? 
                    Math.max(0, Math.min(100, ((condition.threshold - condition.currentValue) / condition.threshold) * 100)) :
                    Math.max(0, Math.min(100, (condition.currentValue / condition.threshold) * 100));
                
                report += `   ├─ ${condition.id} (${condition.type}): ${progress.toFixed(1)}% to trigger\n`;
                report += `   │  Current: ${condition.currentValue} | Target: ${condition.threshold}\n`;
            });
        }

        return report;
    }
}

/**
 * 🎯 Pre-configured stop conditions for trading
 */
export class TradingStopMonitor {
    private monitor: StopMonitoringSystem;
    private botStats: any = null;

    constructor(checkInterval: number = 1000) {
        this.monitor = new StopMonitoringSystem(checkInterval);
        this.setupEventHandlers();
        this.setupDefaultConditions();
    }

    private setupEventHandlers(): void {
        this.monitor.on('conditionTriggered', (condition) => {
            console.log(`🛑 Trading Stop Triggered: ${condition.id}`);
        });

        this.monitor.on('emergencyStop', (condition) => {
            console.log('🔴 EMERGENCY STOP ACTIVATED!');
            // This would trigger immediate bot shutdown
        });

        this.monitor.on('checkCondition', (condition) => {
            // Update condition values from bot stats
            this.updateConditionFromStats(condition);
        });
    }

    private setupDefaultConditions(): void {
        // Profit target
        this.monitor.addStopCondition({
            id: 'profitTarget',
            type: 'profit',
            threshold: 0.1, // 0.1 SOL profit
            description: 'Stop when profit target reached',
            enabled: true,
            priority: 'medium'
        });

        // Stop loss
        this.monitor.addStopCondition({
            id: 'stopLoss',
            type: 'loss',
            threshold: -0.05, // -0.05 SOL loss
            description: 'Stop when loss limit reached',
            enabled: true,
            priority: 'high'
        });

        // Maximum runtime (1 hour)
        this.monitor.addStopCondition({
            id: 'maxRuntime',
            type: 'time',
            threshold: 3600000, // 1 hour in ms
            description: 'Stop after maximum runtime',
            enabled: true,
            priority: 'low'
        });

        // Maximum trades
        this.monitor.addStopCondition({
            id: 'maxTrades',
            type: 'trades',
            threshold: 100,
            description: 'Stop after maximum trades',
            enabled: true,
            priority: 'medium'
        });

        // Minimum balance
        this.monitor.addStopCondition({
            id: 'minBalance',
            type: 'balance',
            threshold: 0.001, // 0.001 SOL minimum
            description: 'Stop when balance too low',
            enabled: true,
            priority: 'critical'
        });
    }

    private updateConditionFromStats(condition: StopCondition): void {
        if (!this.botStats) return;

        switch (condition.id) {
            case 'profitTarget':
                this.monitor.updateConditionValue(condition.id, this.botStats.totalProfit || 0);
                break;
            case 'stopLoss':
                this.monitor.updateConditionValue(condition.id, this.botStats.totalProfit || 0);
                break;
            case 'maxTrades':
                this.monitor.updateConditionValue(condition.id, this.botStats.totalTrades || 0);
                break;
            case 'minBalance':
                this.monitor.updateConditionValue(condition.id, this.botStats.currentBalance || 0);
                break;
        }
    }

    /**
     * 📊 Update bot statistics
     */
    updateBotStats(stats: any): void {
        this.botStats = stats;
    }

    /**
     * ▶️ Start monitoring
     */
    start(): void {
        this.monitor.startMonitoring();
    }

    /**
     * ⏸️ Stop monitoring
     */
    stop(): void {
        this.monitor.stopMonitoring();
    }

    /**
     * 🎯 Get monitor system
     */
    getMonitor(): StopMonitoringSystem {
        return this.monitor;
    }

    /**
     * 📊 Get status report
     */
    getStatusReport(): string {
        return this.monitor.generateReport();
    }

    /**
     * ⚙️ Configure custom thresholds
     */
    configureThresholds(config: {
        profitTarget?: number;
        stopLoss?: number;
        maxTrades?: number;
        minBalance?: number;
        maxRuntime?: number;
    }): void {
        if (config.profitTarget !== undefined) {
            const condition = this.monitor.getCondition('profitTarget');
            if (condition) condition.threshold = config.profitTarget;
        }

        if (config.stopLoss !== undefined) {
            const condition = this.monitor.getCondition('stopLoss');
            if (condition) condition.threshold = config.stopLoss;
        }

        if (config.maxTrades !== undefined) {
            const condition = this.monitor.getCondition('maxTrades');
            if (condition) condition.threshold = config.maxTrades;
        }

        if (config.minBalance !== undefined) {
            const condition = this.monitor.getCondition('minBalance');
            if (condition) condition.threshold = config.minBalance;
        }

        if (config.maxRuntime !== undefined) {
            const condition = this.monitor.getCondition('maxRuntime');
            if (condition) condition.threshold = config.maxRuntime;
        }

        console.log('⚙️ Stop monitoring thresholds updated');
    }
}

export default TradingStopMonitor;
