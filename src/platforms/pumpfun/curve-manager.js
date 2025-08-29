"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PumpFunCurveManager = void 0;
exports.getBondingCurveStatus = getBondingCurveStatus;
const web3_js_1 = require("@solana/web3.js");
const bn_js_1 = __importDefault(require("bn.js"));
class PumpFunCurveManager {
    constructor(connection) {
        this.connection = connection;
    }
    async getBondingCurveState(bondingCurveAddress) {
        try {
            const accountInfo = await this.connection.getAccountInfo(bondingCurveAddress);
            if (!accountInfo || !accountInfo.data) {
                console.warn(`⚠️ Bonding curve account not found: ${bondingCurveAddress.toString()}`);
                return null;
            }
            return this.decodeBondingCurveData(accountInfo.data);
        }
        catch (error) {
            console.error('❌ Failed to get bonding curve state:', error);
            return null;
        }
    }
    decodeBondingCurveData(data) {
        return {
            discriminator: data.subarray(0, 8),
            virtualTokenReserves: new bn_js_1.default(data.subarray(8, 16), 'le'),
            virtualSolReserves: new bn_js_1.default(data.subarray(16, 24), 'le'),
            realTokenReserves: new bn_js_1.default(data.subarray(24, 32), 'le'),
            realSolReserves: new bn_js_1.default(data.subarray(32, 40), 'le'),
            tokenTotalSupply: new bn_js_1.default(data.subarray(40, 48), 'le'),
            complete: data[48] === 1,
            creator: new web3_js_1.PublicKey(data.subarray(49, 81))
        };
    }
    calculatePrice(state) {
        if (state.virtualTokenReserves.isZero()) {
            return 0;
        }
        const priceInLamports = state.virtualSolReserves.toNumber() / state.virtualTokenReserves.toNumber();
        return priceInLamports / 1e9;
    }
    calculateTokensOut(state, solAmount) {
        const numerator = solAmount.mul(state.virtualTokenReserves);
        const denominator = state.virtualSolReserves.add(solAmount);
        if (denominator.isZero()) {
            return new bn_js_1.default(0);
        }
        return numerator.div(denominator);
    }
    calculateSolOut(state, tokenAmount) {
        const numerator = tokenAmount.mul(state.virtualSolReserves);
        const denominator = state.virtualTokenReserves.add(tokenAmount);
        if (denominator.isZero()) {
            return new bn_js_1.default(0);
        }
        return numerator.div(denominator);
    }
    isCurveComplete(state) {
        return state.complete;
    }
    getCurveProgress(state) {
        if (state.complete) {
            return 100;
        }
        const solRaised = state.realSolReserves.toNumber() / 1e9;
        const estimatedTarget = 85;
        return Math.min((solRaised / estimatedTarget) * 100, 100);
    }
    validateState(state) {
        return (state.virtualTokenReserves &&
            state.virtualSolReserves &&
            state.tokenTotalSupply &&
            !state.virtualTokenReserves.isNeg() &&
            !state.virtualSolReserves.isNeg() &&
            !state.tokenTotalSupply.isNeg());
    }
}
exports.PumpFunCurveManager = PumpFunCurveManager;
async function getBondingCurveStatus(connection, bondingCurveAddress) {
    const manager = new PumpFunCurveManager(connection);
    return await manager.getBondingCurveState(bondingCurveAddress);
}
//# sourceMappingURL=curve-manager.js.map