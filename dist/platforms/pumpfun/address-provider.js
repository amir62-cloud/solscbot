"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PumpFunAddressProvider = exports.GLOBAL_ACCOUNTS = exports.EVENT_AUTHORITY = exports.FEE_RECIPIENT = void 0;
const web3_js_1 = require("@solana/web3.js");
const spl_token_1 = require("@solana/spl-token");
const pubkeys_1 = require("../../core/pubkeys");
// Pump.fun specific constants
exports.FEE_RECIPIENT = new web3_js_1.PublicKey("CebN5LaNDWxA1jg7Hwy4W4y8A8w7z1TfmFWEKx2Qr7ZM");
exports.EVENT_AUTHORITY = new web3_js_1.PublicKey("Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1");
// Alternative global account addresses from pump.fun (backup options)
exports.GLOBAL_ACCOUNTS = [
    new web3_js_1.PublicKey("4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5db6L6w1CrQnJAv"),
    new web3_js_1.PublicKey("7VTLLtL1xP5oQBYnMNdCWqpPBiuwY6bfPiU6VStSW6S2"),
];
/**
 * Address provider for Pump.fun protocol operations
 */
class PumpFunAddressProvider {
    /**
     * Get all required addresses for a buy operation
     * @param mint Token mint address
     * @param buyer Buyer's wallet public key
     * @returns Object containing all required addresses
     */
    static async getRequiredAddressesForBuy(mint, buyer) {
        const [bondingCurve] = (0, pubkeys_1.findBondingCurvePda)(mint);
        const [associatedBondingCurve] = (0, pubkeys_1.findAssociatedBondingCurvePda)(mint);
        const [global] = (0, pubkeys_1.findGlobalPda)();
        const [eventAuthority] = (0, pubkeys_1.findEventAuthorityPda)();
        const userTokenAccount = await (0, spl_token_1.getAssociatedTokenAddress)(mint, buyer);
        return {
            // Core accounts
            mint,
            buyer,
            // PDAs
            bondingCurve,
            associatedBondingCurve,
            global,
            eventAuthority,
            // Token accounts
            userTokenAccount,
            // System accounts
            feeRecipient: exports.FEE_RECIPIENT,
            // Program IDs
            pumpFunProgram: pubkeys_1.PUMP_FUN_PROGRAM_ID
        };
    }
    /**
     * Get all required addresses for a sell operation
     * @param mint Token mint address
     * @param seller Seller's wallet public key
     * @returns Object containing all required addresses
     */
    static async getRequiredAddressesForSell(mint, seller) {
        // Same addresses as buy, but from seller perspective
        return this.getRequiredAddressesForBuy(mint, seller);
    }
    /**
     * Find bonding curve address for a mint (legacy method for compatibility)
     * @deprecated Use findBondingCurvePda from core/pubkeys instead
     */
    static findBondingCurveAddress(mint) {
        const [bondingCurve] = (0, pubkeys_1.findBondingCurvePda)(mint);
        return Promise.resolve(bondingCurve);
    }
    /**
     * Find associated bonding curve address (legacy method for compatibility)
     * @deprecated Use findAssociatedBondingCurvePda from core/pubkeys instead
     */
    static findAssociatedBondingCurveAddress(bondingCurve, mint) {
        const [associatedBondingCurve] = (0, pubkeys_1.findAssociatedBondingCurvePda)(mint);
        return Promise.resolve(associatedBondingCurve);
    }
}
exports.PumpFunAddressProvider = PumpFunAddressProvider;
//# sourceMappingURL=address-provider.js.map