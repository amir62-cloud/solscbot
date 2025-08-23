"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FixedPriorityFee = void 0;
const dynamic_fee_1 = require("./dynamic-fee");
/**
 * Fixed priority fee plugin.
 */
class FixedPriorityFee extends dynamic_fee_1.PriorityFeePlugin {
    /**
     * Initialize the fixed fee plugin.
     * @param fixedFee Fixed priority fee in microlamports.
     */
    constructor(fixedFee) {
        super();
        this.fixedFee = fixedFee;
    }
    /**
     * Return the fixed priority fee.
     * @returns Fixed priority fee in microlamports, or null if fixedFee is 0.
     */
    async getPriorityFee() {
        if (this.fixedFee === 0) {
            return null;
        }
        return this.fixedFee;
    }
}
exports.FixedPriorityFee = FixedPriorityFee;
//# sourceMappingURL=fixed-fee.js.map