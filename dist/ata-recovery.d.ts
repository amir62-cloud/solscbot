/**
 * ATA Recovery System - Simple Implementation for Testing
 */
export declare const ataRecoveryManager: {
    entries: Map<any, any>;
    addATAForRecovery(tokenAddress: any, ataAddress: any, userId?: number, fee?: number): void;
    getQueueSize(): number;
    getStatistics(): {
        totalATAs: number;
        recoveredATAs: number;
        failedRecoveries: number;
        totalFeesRecovered: unknown;
        averageRecoveryTime: number;
        successRate: number;
    };
    getDetailedReport(): string;
    getRecoveryStats(): any;
    getPendingRecoveries(): unknown[];
};
export default ataRecoveryManager;
