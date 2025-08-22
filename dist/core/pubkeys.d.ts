import { PublicKey } from '@solana/web3.js';
export declare const LAMPORTS_PER_SOL = 1000000000;
export declare const TOKEN_DECIMALS = 6;
export declare const SYSTEM_PROGRAM_ID: PublicKey;
export declare const SPL_TOKEN_PROGRAM_ID: PublicKey;
export declare const SPL_ASSOCIATED_TOKEN_PROGRAM_ID: PublicKey;
export declare const SYSVAR_RENT_ID: PublicKey;
export declare const PUMP_FUN_PROGRAM_ID: PublicKey;
export declare const METADATA_PROGRAM_ID: PublicKey;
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
