import { PublicKey, Connection } from '@solana/web3.js';
export declare const LAMPORTS_PER_SOL = 1000000000;
export declare const TOKEN_DECIMALS = 6;
export declare const SYSTEM_PROGRAM_ID: PublicKey;
export declare const SPL_TOKEN_PROGRAM_ID: PublicKey;
export declare const SPL_ASSOCIATED_TOKEN_PROGRAM_ID: PublicKey;
export declare const SYSVAR_RENT_ID: PublicKey;
export declare const PUMP_FUN_PROGRAM_ID: PublicKey;
export declare function getCreatorVaultPda(creator: PublicKey): [PublicKey, number];
export declare const AMM_PROGRAM_ID: PublicKey;
export declare const PUMP_PROGRAM_ID: PublicKey;
export declare const METADATA_PROGRAM_ID: PublicKey;
export declare const PUMP_GLOBAL_VOLUME_ACCUMULATOR: PublicKey;
export declare const PUMP_GLOBAL_ACCOUNT: PublicKey;
export declare const PUMP_FEE_ACCOUNT: PublicKey;
export declare const PUMP_EVENT_AUTHORITY: PublicKey;
export declare const PUMP_FUN_GLOBAL: PublicKey;
export declare const PUMP_FUN_FEE: PublicKey;
export declare const PUMP_FUN_EVENT_AUTHORITY: PublicKey;
/**
 * Extract creator from transaction logs dynamically
 * @param connection Solana connection
 * @param txSignature Transaction signature
 * @returns Creator public key
 */
/**
 * Simple creator extraction from transaction logs (single attempt)
 * @param connection The Solana connection object.
 * @param txSignature The transaction signature to look up.
 * @returns Creator's PublicKey or null if not found.
 */
export declare function getCreatorFromLog(connection: Connection, txSignature: string): Promise<PublicKey | null>;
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
 * Find creator vault PDA for Pump program
 * @param creator Creator public key
 * @returns [PublicKey, bump]
 */
export declare function getCreatorVaultPdaPump(creator: PublicKey): [PublicKey, number];
/**
 * Find creator vault PDA for AMM program (migrated tokens)
 * @param creator Creator public key
 * @returns [PublicKey, bump]
 */
export declare function getCreatorVaultPdaAmm(creator: PublicKey): [PublicKey, number];
/**
 * Find creator vault authority PDA for AMM program
 * @param creator Creator public key
 * @returns [PublicKey, bump]
 */
export declare function getCreatorVaultAuthorityPda(creator: PublicKey): [PublicKey, number];
/**
 * Get creator vault ATA (Associated Token Account)
 * @param creatorVault Creator vault public key
 * @param mint Token mint public key
 * @returns ATA public key
 */
export declare function getCreatorVaultAta(creatorVault: PublicKey, mint: PublicKey): PublicKey;
/**
 * Find creator vault PDA (legacy - for backward compatibility)
 */
export declare function findCreatorVaultPda(creator: PublicKey): [PublicKey, number];
/**
 * Find global volume accumulator PDA based on official pump.fun documentation
 * From: https://github.com/chainstacklabs/pumpfun-bonkfun-bot/blob/main/learning-examples/manual_buy.py
 * def _find_global_volume_accumulator() -> Pubkey:
 *     derived_address, _ = Pubkey.find_program_address(
 *         [b"global_volume_accumulator"],
 *         PUMP_PROGRAM,
 *     )
 */
export declare function findGlobalVolumeAccumulatorPda(): PublicKey;
/**
 * Find user volume accumulator PDA based on official pump.fun documentation
 * From: https://github.com/chainstacklabs/pumpfun-bonkfun-bot/blob/main/learning-examples/manual_buy.py
 * def _find_user_volume_accumulator(user: Pubkey) -> Pubkey:
 *     derived_address, _ = Pubkey.find_program_address(
 *         [b"user_volume_accumulator", bytes(user)],
 *         PUMP_PROGRAM,
 *     )
 */
export declare function findUserVolumeAccumulatorPda(user: PublicKey): PublicKey;
/**
 * Get Associated Bonding Curve (ATA of bonding curve for the token)
 * This is an Associated Token Account (ATA) calculation, not a PDA
 * @param mint The mint public key
 * @param bondingCurve The bonding curve public key
 * @returns The public key of the associated token account
 */
export declare function getAssociatedBondingCurve(mint: PublicKey, bondingCurve: PublicKey): PublicKey;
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
 * Gets all required addresses for a pump.fun buy instruction based on official documentation.
 * This is the single source of truth for buy-side addresses.
 *
 * @param mint The token mint address.
 * @param creator The creator's public key (from token info).
 * @param buyer The buyer's public key.
 * @returns An object containing all necessary public keys for the transaction.
 */
export declare function getPumpFunBuyAddresses(mint: PublicKey, creator: PublicKey, buyer: PublicKey): {
    global: PublicKey;
    feeRecipient: PublicKey;
    eventAuthority: PublicKey;
    bondingCurve: PublicKey;
    associatedBondingCurve: PublicKey;
    associatedUser: PublicKey;
    creatorVault: PublicKey;
    userVolumeAccumulator: PublicKey;
    globalVolumeAccumulator: PublicKey;
    mint: PublicKey;
    user: PublicKey;
    systemProgram: PublicKey;
    tokenProgram: PublicKey;
    rent: PublicKey;
    pumpProgram: PublicKey;
};
/**
 * Get all required addresses for a buy instruction (compatibility wrapper)
 * @deprecated Use getPumpFunBuyAddresses instead
 */
export declare function getRequiredAddressesForBuy(mint: PublicKey, creator: PublicKey, buyer: PublicKey): {
    global: PublicKey;
    feeRecipient: PublicKey;
    eventAuthority: PublicKey;
    bondingCurve: PublicKey;
    associatedBondingCurve: PublicKey;
    associatedUser: PublicKey;
    creatorVault: PublicKey;
    userVolumeAccumulator: PublicKey;
    globalVolumeAccumulator: PublicKey;
    mint: PublicKey;
    user: PublicKey;
    systemProgram: PublicKey;
    tokenProgram: PublicKey;
    rent: PublicKey;
    pumpProgram: PublicKey;
};
