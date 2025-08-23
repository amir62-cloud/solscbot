"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PriorityFeeManager = void 0;
const dynamic_fee_1 = require("./dynamic-fee");
const fixed_fee_1 = require("./fixed-fee");
/**
 * Manager for priority fee calculation and validation.
 */
class PriorityFeeManager {
    connection;
    enableDynamicFee;
    enableFixedFee;
    fixedFee;
    extraFee;
    hardCap;
    dynamicFeePlugin;
    fixedFeePlugin;
    /**
     * Initialize the priority fee manager.
     * @param connection Solana RPC connection for dynamic fee calculation.
     * @param enableDynamicFee Whether to enable dynamic fee calculation.
     * @param enableFixedFee Whether to enable fixed fee.
     * @param fixedFee Fixed priority fee in microlamports.
     * @param extraFee Percentage increase to apply to the base fee.
     * @param hardCap Maximum allowed priority fee in microlamports.
     */
    constructor(connection, enableDynamicFee, enableFixedFee, fixedFee, extraFee, hardCap) {
        this.connection = connection;
        this.enableDynamicFee = enableDynamicFee;
        this.enableFixedFee = enableFixedFee;
        this.fixedFee = fixedFee;
        this.extraFee = extraFee;
        this.hardCap = hardCap;
        // Initialize plugins
        this.dynamicFeePlugin = new dynamic_fee_1.DynamicPriorityFee(connection);
        this.fixedFeePlugin = new fixed_fee_1.FixedPriorityFee(fixedFee);
    }
    /**
     * Calculate the priority fee based on the configuration.
     * @param accounts List of accounts to consider for dynamic fee calculation.
     *                 If undefined, the fee is calculated without specific account constraints.
     * @returns Calculated priority fee in microlamports, or null if no fee should be applied.
     */
    async calculatePriorityFee(accounts) {
        const baseFee = await this.getBaseFee(accounts);
        if (baseFee === null) {
            return null;
        }
        // Apply extra fee (percentage increase)
        const finalFee = Math.floor(baseFee * (1 + this.extraFee));
        // Enforce hard cap
        if (finalFee > this.hardCap) {
            console.warn(`🚨 Calculated priority fee ${finalFee} exceeds hard cap ${this.hardCap}. Applying hard cap.`);
            return this.hardCap;
        }
        console.log(`💰 Final priority fee: ${finalFee} microlamports (base: ${baseFee}, extra: ${this.extraFee * 100}%)`);
        return finalFee;
    }
    /**
     * Determine the base fee based on the configuration.
     * @param accounts List of accounts to consider for dynamic fee calculation.
     * @returns Base fee in microlamports, or null if no fee should be applied.
     */
    async getBaseFee(accounts) {
        // Prefer dynamic fee if both are enabled
        if (this.enableDynamicFee) {
            const dynamicFee = await this.dynamicFeePlugin.getPriorityFee(accounts);
            if (dynamicFee !== null) {
                console.log(`📊 Using dynamic priority fee: ${dynamicFee} microlamports`);
                return dynamicFee;
            }
        }
        // Fall back to fixed fee if enabled
        if (this.enableFixedFee) {
            const fixedFee = await this.fixedFeePlugin.getPriorityFee();
            if (fixedFee !== null) {
                console.log(`🔒 Using fixed priority fee: ${fixedFee} microlamports`);
                return fixedFee;
            }
        }
        // No priority fee if both are disabled
        console.log('🚫 No priority fee configured');
        return null;
    }
}
exports.PriorityFeeManager = PriorityFeeManager;
