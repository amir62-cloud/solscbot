import { PublicKey } from '@solana/web3.js';
import { getAssociatedTokenAddress } from '@solana/spl-token';
import { 
  PUMP_FUN_PROGRAM_ID,
  findBondingCurvePda,
  findAssociatedBondingCurvePda,
  findGlobalPda,
  findEventAuthorityPda,
  getAta
} from '../../core/pubkeys';

// Pump.fun specific constants
export const FEE_RECIPIENT = new PublicKey("CebN5LaNDWxA1jg7Hwy4W4y8A8w7z1TfmFWEKx2Qr7ZM");
export const EVENT_AUTHORITY = new PublicKey("Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1");

// Alternative global account addresses from pump.fun (backup options)
export const GLOBAL_ACCOUNTS = [
    new PublicKey("4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5db6L6w1CrQnJAv"),
    new PublicKey("7VTLLtL1xP5oQBYnMNdCWqpPBiuwY6bfPiU6VStSW6S2"),
];

/**
 * Address provider for Pump.fun protocol operations
 */
export class PumpFunAddressProvider {
  
  /**
   * Get all required addresses for a buy operation
   * @param mint Token mint address
   * @param buyer Buyer's wallet public key
   * @returns Object containing all required addresses
   */
  static async getRequiredAddressesForBuy(mint: PublicKey, buyer: PublicKey) {
    const [bondingCurve] = findBondingCurvePda(mint);
    const [associatedBondingCurve] = findAssociatedBondingCurvePda(mint);
    const [global] = findGlobalPda();
    const [eventAuthority] = findEventAuthorityPda();
    
    const userTokenAccount = await getAssociatedTokenAddress(mint, buyer);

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
      feeRecipient: FEE_RECIPIENT,
      
      // Program IDs
      pumpFunProgram: PUMP_FUN_PROGRAM_ID
    };
  }

  /**
   * Get all required addresses for a sell operation
   * @param mint Token mint address
   * @param seller Seller's wallet public key
   * @returns Object containing all required addresses
   */
  static async getRequiredAddressesForSell(mint: PublicKey, seller: PublicKey) {
    // Same addresses as buy, but from seller perspective
    return this.getRequiredAddressesForBuy(mint, seller);
  }

  /**
   * Find bonding curve address for a mint (legacy method for compatibility)
   * @deprecated Use findBondingCurvePda from core/pubkeys instead
   */
  static findBondingCurveAddress(mint: PublicKey): Promise<PublicKey> {
    const [bondingCurve] = findBondingCurvePda(mint);
    return Promise.resolve(bondingCurve);
  }

  /**
   * Find associated bonding curve address (legacy method for compatibility)
   * @deprecated Use findAssociatedBondingCurvePda from core/pubkeys instead
   */
  static findAssociatedBondingCurveAddress(bondingCurve: PublicKey, mint: PublicKey): Promise<PublicKey> {
    const [associatedBondingCurve] = findAssociatedBondingCurvePda(mint);
    return Promise.resolve(associatedBondingCurve);
  }
}
