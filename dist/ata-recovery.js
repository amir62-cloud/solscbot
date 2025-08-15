"use strict";
/**
 * ATA Recovery System - Simple Implementation for Testing
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ataRecoveryManager = void 0;
// Mock ATA Recovery Manager برای تست
exports.ataRecoveryManager = {
    entries: new Map(),
    addATAForRecovery(tokenAddress, ataAddress, userId, fee) {
        const key = typeof ataAddress === 'string' ? ataAddress : ataAddress.toString();
        this.entries.set(key, {
            tokenAddress: typeof tokenAddress === 'string' ? tokenAddress : tokenAddress.toString(),
            ataAddress: key,
            userId: userId || 0,
            creationFee: fee || 0.00203928,
            recoveryStatus: 'pending',
            timestamp: Date.now()
        });
        console.log(`💰 ATA registered for recovery: ${key.slice(0, 8)}...`);
    },
    getQueueSize() {
        return this.entries.size;
    },
    getStatistics() {
        const entries = Array.from(this.entries.values());
        return {
            totalATAs: entries.length,
            recoveredATAs: entries.filter((e) => e.recoveryStatus === 'recovered').length,
            failedRecoveries: entries.filter((e) => e.recoveryStatus === 'failed').length,
            totalFeesRecovered: entries.reduce((sum, e) => sum + (e.creationFee || 0), 0),
            averageRecoveryTime: 10000,
            successRate: 95
        };
    },
    getDetailedReport() {
        return JSON.stringify({
            entries: Array.from(this.entries.values()),
            summary: this.getStatistics()
        });
    },
    getRecoveryStats() {
        return this.getStatistics();
    },
    getPendingRecoveries() {
        return Array.from(this.entries.values()).filter((e) => e.recoveryStatus === 'pending');
    }
};
exports.default = exports.ataRecoveryManager;
//# sourceMappingURL=ata-recovery.js.map