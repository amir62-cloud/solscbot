"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PriorityFeeManager = exports.FixedPriorityFee = exports.DynamicPriorityFee = exports.PriorityFeePlugin = void 0;
/**
 * Base abstract class for priority fee calculation plugins.
 */
class PriorityFeePlugin {
}
exports.PriorityFeePlugin = PriorityFeePlugin;
// Re-exports
var dynamic_fee_1 = require("./dynamic-fee");
Object.defineProperty(exports, "DynamicPriorityFee", { enumerable: true, get: function () { return dynamic_fee_1.DynamicPriorityFee; } });
var fixed_fee_1 = require("./fixed-fee");
Object.defineProperty(exports, "FixedPriorityFee", { enumerable: true, get: function () { return fixed_fee_1.FixedPriorityFee; } });
var manager_1 = require("./manager");
Object.defineProperty(exports, "PriorityFeeManager", { enumerable: true, get: function () { return manager_1.PriorityFeeManager; } });
//# sourceMappingURL=index.js.map