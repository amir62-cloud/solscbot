"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DynamicPriorityFee = exports.PriorityFeePlugin = void 0;
class PriorityFeePlugin {
}
exports.PriorityFeePlugin = PriorityFeePlugin;
class DynamicPriorityFee extends PriorityFeePlugin {
    constructor(connection) {
        super();
        this.connection = connection;
    }
    async getPriorityFee(accounts) {
        try {
            const response = await this.connection.getRecentPrioritizationFees({
                lockedWritableAccounts: accounts
            });
            if (!response || response.length === 0) {
                console.warn('No prioritization fees found in the response');
                return null;
            }
            const fees = response.map(item => item.prioritizationFee);
            if (fees.length === 0) {
                console.warn('No fees found in response');
                return null;
            }
            fees.sort((a, b) => a - b);
            const percentileIndex = Math.floor(fees.length * 0.7);
            const priorityFee = fees[percentileIndex];
            console.log(`🔥 Dynamic priority fee calculated: ${priorityFee} microlamports (70th percentile)`);
            return priorityFee;
        }
        catch (error) {
            console.error('Failed to fetch recent priority fee:', error);
            return null;
        }
    }
}
exports.DynamicPriorityFee = DynamicPriorityFee;
//# sourceMappingURL=dynamic-fee.js.map