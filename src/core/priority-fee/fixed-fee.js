"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FixedPriorityFee = void 0;
const dynamic_fee_1 = require("./dynamic-fee");
class FixedPriorityFee extends dynamic_fee_1.PriorityFeePlugin {
    constructor(fixedFee) {
        super();
        this.fixedFee = fixedFee;
    }
    async getPriorityFee() {
        if (this.fixedFee === 0) {
            return null;
        }
        return this.fixedFee;
    }
}
exports.FixedPriorityFee = FixedPriorityFee;
//# sourceMappingURL=fixed-fee.js.map