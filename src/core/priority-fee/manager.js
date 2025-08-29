"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PriorityFeeManager = void 0;
const dynamic_fee_1 = require("./dynamic-fee");
const fixed_fee_1 = require("./fixed-fee");
class PriorityFeeManager {
    constructor(connection, enableDynamicFee, enableFixedFee, fixedFee, extraFee, hardCap) {
        this.connection = connection;
        this.enableDynamicFee = enableDynamicFee;
        this.enableFixedFee = enableFixedFee;
        this.fixedFee = fixedFee;
        this.extraFee = extraFee;
        this.hardCap = hardCap;
        this.dynamicFeePlugin = new dynamic_fee_1.DynamicPriorityFee(connection);
        this.fixedFeePlugin = new fixed_fee_1.FixedPriorityFee(fixedFee);
    }
    async calculatePriorityFee(accounts) {
        const baseFee = await this.getBaseFee(accounts);
        if (baseFee === null) {
            return null;
        }
        const finalFee = Math.floor(baseFee * (1 + this.extraFee));
        if (finalFee > this.hardCap) {
            console.warn(`🚨 Calculated priority fee ${finalFee} exceeds hard cap ${this.hardCap}. Applying hard cap.`);
            return this.hardCap;
        }
        console.log(`💰 Final priority fee: ${finalFee} microlamports (base: ${baseFee}, extra: ${this.extraFee * 100}%)`);
        return finalFee;
    }
    async getBaseFee(accounts) {
        if (this.enableDynamicFee) {
            const dynamicFee = await this.dynamicFeePlugin.getPriorityFee(accounts);
            if (dynamicFee !== null) {
                console.log(`📊 Using dynamic priority fee: ${dynamicFee} microlamports`);
                return dynamicFee;
            }
        }
        if (this.enableFixedFee) {
            const fixedFee = await this.fixedFeePlugin.getPriorityFee();
            if (fixedFee !== null) {
                console.log(`🔒 Using fixed priority fee: ${fixedFee} microlamports`);
                return fixedFee;
            }
        }
        console.log('🚫 No priority fee configured');
        return null;
    }
}
exports.PriorityFeeManager = PriorityFeeManager;
//# sourceMappingURL=manager.js.map