import { PublicKey } from '@solana/web3.js';
export declare const LAMPORTS_PER_SOL = 1000000000;
export declare const TOKEN_DECIMALS = 6;
export declare const SYSTEM_PROGRAM_ID: PublicKey;
export declare const SPL_TOKEN_PROGRAM_ID: PublicKey;
export declare const SPL_ASSOCIATED_TOKEN_PROGRAM_ID: PublicKey;
export declare const SYSVAR_RENT_ID: PublicKey;
export declare const PUMP_FUN_PROGRAM_ID: PublicKey;
export declare const METADATA_PROGRAM_ID: PublicKey;
export declare const PUMP_GLOBAL_VOLUME_ACCUMULATOR: PublicKey;
export declare const PUMP_GLOBAL_ACCOUNT: PublicKey;
export declare const PUMP_FEE_ACCOUNT: PublicKey;
export declare const PUMP_EVENT_AUTHORITY: PublicKey;
export declare const PUMP_FUN_GLOBAL: PublicKey;
export declare const PUMP_FUN_FEE: PublicKey;
export declare const PUMP_FUN_EVENT_AUTHORITY: PublicKey;
/**
 * Find Event Authority PDA for Pump.fun program (backup method)
 * @returns [PublicKey, bump]
 */
export declare function findEventAuthorityPda(): [PublicKey, number];
/**
 * Find Bonding Curve PDA for a mint
 * @param mint The mint public key
 * @returns [PublicKey, bump]
 */
export declare function findBondingCurvePda(mint: PublicKey): [PublicKey, number];
/**
 * Find creator vault PDA (based on Chainstack Labs reference)
 * @param creator Creator public key
 * @returns [PublicKey, bump]
 */
export declare function findCreatorVaultPda(creator: PublicKey): [PublicKey, number];
/**
 * Find Associated Bonding Curve (ATA of bonding curve for the token)
 * This is an Associated Token Account (ATA) calculation, not a PDA
 * @param mint The mint public key
 * @param bondingCurve The bonding curve public key
 * @returns [PublicKey, bump]
 */
export declare function findAssociatedBondingCurvePda(mint: PublicKey, bondingCurve: PublicKey): [PublicKey, number];
/**
 * Find Metadata PDA for a mint (Metaplex standard)
 * @param mint The mint public key
 * @returns [PublicKey, bump]
 */
export declare function findMetadataPda(mint: PublicKey): [PublicKey, number];
/**
 * Get Associated Token Address for mint and owner
 * @param mint The mint public key
 * @param owner The owner public key
 * @returns Associated Token Address
 */
export declare function getAta(mint: PublicKey, owner: PublicKey): PublicKey;
/**
 * System program addresses for common use
 */
export declare const SystemAddresses: {
    readonly SYSTEM_PROGRAM: PublicKey;
    readonly TOKEN_PROGRAM: PublicKey;
    readonly ASSOCIATED_TOKEN_PROGRAM: PublicKey;
    readonly RENT_SYSVAR: PublicKey;
    readonly PUMP_FUN_PROGRAM: PublicKey;
    readonly METADATA_PROGRAM: PublicKey;
};
/**
 * Find User Volume Accumulator PDA
 * This appears to be a user-specific account for tracking volume
 */
export declare function findUserVolumeAccumulatorPda(user: PublicKey): [PublicKey, number];
/**
 * Find User Specific Account PDA
 * This appears to be a user-specific account for additional user data
 */
export declare function findUserSpecificAccountPda(user: PublicKey): [PublicKey, number];
/**
 * Get all required addresses for a Pump.fun buy operation
 * This replaces the functionality of PumpFunAddressProvider
 * @param mint Token mint address
 * @param buyer Buyer's wallet public key
 * @param creator Creator public key (needed for creator vault)
 * @returns Object containing all required addresses
 */
export declare function getRequiredAddressesForBuy(mint: PublicKey, buyer: PublicKey, creator: PublicKey): {
    mint: PublicKey;
    bondingCurve: PublicKey;
    associatedBondingCurve: PublicKey;
    userTokenAccount: PublicKey;
    userVolumeAccumulator: PublicKey;
    userSpecificAccount: PublicKey;
    buyer: PublicKey;
    creator: PublicKey;
    global: PublicKey;
    creatorVault: PublicKey;
    feeRecipient: PublicKey;
    systemProgram: PublicKey;
    tokenProgram: PublicKey;
    associatedTokenProgram: PublicKey;
    eventAuthority: PublicKey;
    program: PublicKey;
};
