import { PublicKey } from '@solana/web3.js';
export declare const FEE_RECIPIENT: PublicKey;
export declare const EVENT_AUTHORITY: PublicKey;
export declare const GLOBAL_ACCOUNTS: PublicKey[];
/**
 * Address provider for Pump.fun protocol operations
 */
export declare class PumpFunAddressProvider {
    /**
     * Get all required addresses for a buy operation
     * @param mint Token mint address
     * @param buyer Buyer's wallet public key
     * @returns Object containing all required addresses
     */
    static getRequiredAddressesForBuy(mint: PublicKey, buyer: PublicKey): Promise<{
        mint: PublicKey;
        bondingCurve: PublicKey;
        associatedBondingCurve: PublicKey;
        userTokenAccount: PublicKey;
        buyer: PublicKey;
        global: PublicKey;
        feeRecipient: PublicKey;
        systemProgram: PublicKey;
        tokenProgram: PublicKey;
        associatedTokenProgram: PublicKey;
        eventAuthority: PublicKey;
        program: PublicKey;
    }>;
    /**
     * Get all required addresses for a sell operation
     * @param mint Token mint address
     * @param seller Seller's wallet public key
     * @returns Object containing all required addresses
     */
    static getRequiredAddressesForSell(mint: PublicKey, seller: PublicKey): Promise<{
        mint: PublicKey;
        bondingCurve: PublicKey;
        associatedBondingCurve: PublicKey;
        userTokenAccount: PublicKey;
        buyer: PublicKey;
        global: PublicKey;
        feeRecipient: PublicKey;
        systemProgram: PublicKey;
        tokenProgram: PublicKey;
        associatedTokenProgram: PublicKey;
        eventAuthority: PublicKey;
        program: PublicKey;
    }>;
    /**
     * Find bonding curve address for a mint (legacy method for compatibility)
     * @deprecated Use findBondingCurvePda from core/pubkeys instead
     */
    static findBondingCurveAddress(mint: PublicKey): Promise<PublicKey>;
    /**
     * Find associated bonding curve address (legacy method for compatibility)
     * @deprecated Use findAssociatedBondingCurvePda from core/pubkeys instead
     */
    static findAssociatedBondingCurveAddress(bondingCurve: PublicKey, mint: PublicKey): Promise<PublicKey>;
}
