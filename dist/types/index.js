"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TradeState = void 0;
// Trade Orchestrator states
var TradeState;
(function (TradeState) {
    TradeState["NEW"] = "NEW";
    TradeState["BUYING"] = "BUYING";
    TradeState["HOLDING"] = "HOLDING";
    TradeState["SELLING"] = "SELLING";
    TradeState["CLOSED"] = "CLOSED";
    TradeState["RECLAIMED"] = "RECLAIMED";
    TradeState["FAILED"] = "FAILED";
})(TradeState || (exports.TradeState = TradeState = {}));
//# sourceMappingURL=index.js.map