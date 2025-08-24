"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PumpFunCurveManager = void 0;
exports.getBondingCurveStatus = getBondingCurveStatus;
const web3_js_1 = require("@solana/web3.js");
const bn_js_1 = __importDefault(require("bn.js"));
/**
 * Curve manager for Pump.fun bonding curve operations
 */
class PumpFunCurveManager {
    constructor(connection) {
        this.connection = connection;
    }
    /**
     * Get bonding curve state from on-chain account
     * @param bondingCurveAddress Address of the bonding curve
     * @returns BondingCurveState or null if not found
     */
    async getBondingCurveState(bondingCurveAddress) {
        try {
            const accountInfo = await this.connection.getAccountInfo(bondingCurveAddress);
            if (!accountInfo || !accountInfo.data) {
                console.warn(`⚠️ Bonding curve account not found: ${bondingCurveAddress.toString()}`);
                return null;
            }
            // Decode using IDL structure
            const decoded = this.decodeBondingCurveData(accountInfo.data);
            return {
                virtualTokenReserves: decoded.virtualTokenReserves,
                virtualSolReserves: decoded.virtualSolReserves,
                realTokenReserves: decoded.realTokenReserves,
                realSolReserves: decoded.realSolReserves,
                tokenTotalSupply: decoded.tokenTotalSupply,
                complete: decoded.complete
            };
        }
        catch (error) {
            console.error('❌ Failed to get bonding curve state:', error);
            return null;
        }
    }
    /**
     * Decode bonding curve account data
     * @param data Raw account data
     * @returns Decoded bonding curve data
     */
    decodeBondingCurveData(data) {
        // Skip discriminator (8 bytes)
        let offset = 8;
        return {
            discriminator: data.subarray(0, 8),
            virtualTokenReserves: new bn_js_1.default(data.subarray(offset, offset + 8), 'le'),
            virtualSolReserves: new bn_js_1.default(data.subarray(offset + 8, offset + 16), 'le'),
            realTokenReserves: new bn_js_1.default(data.subarray(offset + 16, offset + 24), 'le'),
            realSolReserves: new bn_js_1.default(data.subarray(offset + 24, offset + 32), 'le'),
            tokenTotalSupply: new bn_js_1.default(data.subarray(offset + 32, offset + 40), 'le'),
            complete: data[offset + 40] === 1,
            creator: new web3_js_1.PublicKey(data.subarray(offset + 41, offset + 73))
        };
    }
    /**
     * Calculate current token price from bonding curve
     * @param state Bonding curve state
     * @returns Price in SOL per token (as decimal)
     */
    calculatePrice(state) {
        if (state.virtualTokenReserves.isZero()) {
            return 0;
        }
        // Price = virtual_sol_reserves / virtual_token_reserves
        const priceInLamports = state.virtualSolReserves.toNumber() / state.virtualTokenReserves.toNumber();
        return priceInLamports / 1e9; // Convert lamports to SOL
    }
    /**
     * Calculate expected tokens received for SOL input
     * @param state Bonding curve state
     * @param solAmount Amount of SOL to spend (in lamports)
     * @returns Expected tokens to receive
     */
    calculateTokensOut(state, solAmount) {
        // Bonding curve formula: tokens_out = (sol_in * virtual_token_reserves) / (virtual_sol_reserves + sol_in)
        const numerator = solAmount.mul(state.virtualTokenReserves);
        const denominator = state.virtualSolReserves.add(solAmount);
        if (denominator.isZero()) {
            return new bn_js_1.default(0);
        }
        return numerator.div(denominator);
    }
    /**
     * Calculate expected SOL received for token input
     * @param state Bonding curve state
     * @param tokenAmount Amount of tokens
     * @returns Expected SOL to receive (in lamports)
     */
    calculateSolOut(state, tokenAmount) {
        // Bonding curve formula: sol_out = (token_in * virtual_sol_reserves) / (virtual_token_reserves + token_in)
        const numerator = tokenAmount.mul(state.virtualSolReserves);
        const denominator = state.virtualTokenReserves.add(tokenAmount);
        if (denominator.isZero()) {
            return new bn_js_1.default(0);
        }
        return numerator.div(denominator);
    }
    /**
     * Check if bonding curve is complete (migrated to Raydium)
     * @param state Bonding curve state
     * @returns True if curve is complete
     */
    isCurveComplete(state) {
        return state.complete;
    }
    /**
     * Get curve progress percentage
     * @param state Bonding curve state
     * @returns Progress percentage (0-100)
     */
    getCurveProgress(state) {
        if (state.complete) {
            return 100;
        }
        // Estimate progress based on SOL raised vs typical graduation target
        const solRaised = state.realSolReserves.toNumber() / 1e9; // Convert to SOL
        const estimatedTarget = 85; // Typical pump.fun graduation target in SOL
        return Math.min((solRaised / estimatedTarget) * 100, 100);
    }
    /**
     * Validate bonding curve state structure
     * @param state Bonding curve state
     * @returns True if state is valid
     */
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
/**
 * Get bonding curve status for migration check
 * @param connection Solana connection
 * @param bondingCurveAddress Bonding curve address
 * @returns Bonding curve state or null
 */
async function getBondingCurveStatus(connection, bondingCurveAddress) {
    const manager = new PumpFunCurveManager(connection);
    return await manager.getBondingCurveState(bondingCurveAddress);
}
//# sourceMappingURL=curve-manager.js.map