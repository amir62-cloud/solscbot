import { PublicKey } from '@solana/web3.js';
export declare const PUMP_FUN_PROGRAM: PublicKey;
export declare const PUMP_FUN_PROGRAM_ID: PublicKey;
export declare const PUMP_FUN_ACCOUNT: PublicKey;
export declare const PUMP_FEE_ACCOUNT: PublicKey;
export declare const FEE_RECIPIENT: PublicKey;
export declare const GLOBAL: PublicKey;
export declare const PUMP_GLOBAL_ACCOUNT: PublicKey;
export declare const PUMP_EVENT_AUTHORITY: PublicKey;
export declare const METADATA_PROGRAM_ID: PublicKey;
export declare const PUMP_PROGRAM_ID: PublicKey;
export declare const AMM_PROGRAM_ID: PublicKey;
export declare const PUMP_GLOBAL_VOLUME_ACCUMULATOR: PublicKey;
export declare const CREATOR_VAULT_POOL: PublicKey[];
/**
 * Select creator vault based on creator address hash
 * This mimics pump.fun's deterministic selection algorithm
 */
export declare function selectCreatorVault(creator: PublicKey): PublicKey;
/**
 * Extract creator address from token creation transaction signature
 */
export declare function getCreatorFromLog(connection: any, signature: string): Promise<PublicKey>;
/**
 * Get bonding curve address for a token mint
 */
export declare function getBondingCurveAddress(mint: PublicKey): PublicKey;
/**
 * Get associated bonding curve address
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
};
export declare function getCreatorVaultPdaPump(creator: PublicKey, mint?: PublicKey): [PublicKey];
export declare function getCreatorVaultPdaAmm(creator: PublicKey): [PublicKey];
export declare function getCreatorVaultAuthorityPda(creator?: PublicKey): [PublicKey];
export declare function getCreatorVaultAta(creatorVault: PublicKey, mint?: PublicKey): PublicKey;
