import { PublicKey, Connection } from '@solana/web3.js';
import { PUMP_FUN_PROGRAM_ID, METADATA_PROGRAM_ID } from '../config';
export declare const PUMP_FUN_PROGRAM: PublicKey;
export { PUMP_FUN_PROGRAM_ID };
export declare const PUMP_FUN_ACCOUNT: PublicKey;
export declare const PUMP_FEE_ACCOUNT: PublicKey;
export declare const FEE_RECIPIENT: PublicKey;
export declare const GLOBAL: PublicKey;
export declare const PUMP_GLOBAL_ACCOUNT: PublicKey;
export declare const PUMP_EVENT_AUTHORITY: PublicKey;
export { METADATA_PROGRAM_ID };
export declare const PUMP_PROGRAM_ID: PublicKey;
export declare const AMM_PROGRAM_ID: PublicKey;
export declare const CREATOR_VAULT_POOL: PublicKey[];
/**
 * Calculate creator vault PDA using proper seeds
 * This matches pump.fun's actual PDA derivation
 */
export declare function getCreatorVaultPDA(mint: PublicKey, creator: PublicKey): PublicKey;
/**
 * Enhanced creator vault finding with fallback to transaction analysis
 * Tries PDA first, then looks for actual account in transaction if available
 */
export declare function findCreatorVaultAddress(connection: any, mint: PublicKey, creator: PublicKey, transactionSignature?: string): Promise<PublicKey>;
/**
 * Extract creator address from token creation transaction signature
 */
export declare function getCreatorFromLog(connection: any, signature: string): Promise<PublicKey>;
/**
 * Get bonding curve address for a token mint
 * Uses standard PDA derivation: [Buffer.from("bonding-curve"), mint.toBuffer()]
 */
export declare function getBondingCurveAddress(mint: PublicKey): PublicKey;
/**
 * Get global volume accumulator PDA address
 * Uses seed: [Buffer.from("global_volume_accumulator")]
 */
export declare function getGlobalVolumeAccumulatorAddress(): PublicKey;
/**
 * Check if a PDA account exists on the network
 */
export declare function checkAccountExists(connection: Connection, address: PublicKey, accountType: string, seeds: string[], programId: PublicKey): Promise<boolean>;
/**
 * Get associated bonding curve address (ATA)
 * Uses standard ATA derivation: [bondingCurve, TOKEN_PROGRAM_ID, mint]
 */
export declare function getAssociatedBondingCurveAddress(mint: PublicKey): PublicKey;
/**
 * Get metadata address for a token mint
 */
export declare function getMetadataAddress(mint: PublicKey): PublicKey;
export declare const findBondingCurvePda: typeof getBondingCurveAddress;
export declare function getAssociatedBondingCurve(mint: PublicKey, bondingCurve?: PublicKey): PublicKey;
export declare function findEventAuthorityPda(): PublicKey;
export declare function getRequiredAddressesForBuy(mint: PublicKey, creator: PublicKey, buyer: PublicKey): {
    mint: PublicKey;
    bondingCurve: PublicKey;
    associatedBondingCurve: PublicKey;
    global: PublicKey;
    feeRecipient: PublicKey;
    program: PublicKey;
    buyer: PublicKey;
    user: PublicKey;
    creatorVault: PublicKey;
    associatedUser: PublicKey;
    globalVolumeAccumulator: PublicKey;
};
/**
 * Enhanced version with fallback creator vault finding
 */
export declare function getRequiredAddressesForBuyEnhanced(connection: any, mint: PublicKey, creator: PublicKey, buyer: PublicKey, transactionSignature?: string): Promise<{
    mint: PublicKey;
    bondingCurve: PublicKey;
    associatedBondingCurve: PublicKey;
    global: PublicKey;
    feeRecipient: PublicKey;
    program: PublicKey;
    buyer: PublicKey;
    user: PublicKey;
    creatorVault: PublicKey;
    associatedUser: PublicKey;
    globalVolumeAccumulator: PublicKey;
}>;
export declare function getCreatorVaultPdaPump(creator: PublicKey, mint: PublicKey): [PublicKey];
export declare function getCreatorVaultPdaAmm(creator: PublicKey, mint: PublicKey): [PublicKey];
export declare function getCreatorVaultAuthorityPda(creator?: PublicKey): [PublicKey];
export declare function getCreatorVaultAta(creatorVault: PublicKey, mint?: PublicKey): PublicKey;
