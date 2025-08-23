import { PublicKey, Connection } from '@solana/web3.js';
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
 * Find creator vault PDA based on official pump.fun documentation
 * From: https://github.com/chainstacklabs/pumpfun-bonkfun-bot/blob/main/learning-examples/manual_buy.py
 * def _find_creator_vault(creator: Pubkey) -> Pubkey:
 *     derived_address, _ = Pubkey.find_program_address(
 *         [b"creator-vault", bytes(creator)],
 *         PUMP_PROGRAM,
 *     )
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
 * Get creator address from bonding curve account data
 */
export declare function getCreatorFromBondingCurve(connection: Connection, bondingCurve: PublicKey): Promise<PublicKey>;
/**
 * Calculate all pump.fun addresses needed for a buy instruction
 * @param mint The token mint address
 * @param buyer The buyer's public key
 */
export declare function calculateBuyAddresses(mint: PublicKey, buyer: PublicKey, connection: Connection): Promise<{
    global: PublicKey;
    feeRecipient: PublicKey;
    eventAuthority: PublicKey;
    globalVolumeAccumulator: PublicKey;
    userVolumeAccumulator: PublicKey;
    bondingCurve: PublicKey;
    associatedBondingCurve: PublicKey;
    associatedUser: PublicKey;
    metadata: PublicKey;
    creatorVault: PublicKey;
    mint: PublicKey;
    user: PublicKey;
    systemProgram: PublicKey;
    tokenProgram: PublicKey;
    associatedTokenProgram: PublicKey;
    rent: PublicKey;
    pumpProgram: PublicKey;
}>;
/**
 * Get all required addresses for a buy instruction (compatibility wrapper)
 * @deprecated Use calculateBuyAddresses instead
 */
export declare function getRequiredAddressesForBuy(mint: PublicKey, buyer: PublicKey, creator: PublicKey): {
    global: PublicKey;
    feeRecipient: PublicKey;
    eventAuthority: PublicKey;
    globalVolumeAccumulator: PublicKey;
    userVolumeAccumulator: PublicKey;
    bondingCurve: PublicKey;
    associatedBondingCurve: PublicKey;
    associatedUser: PublicKey;
    metadata: PublicKey;
    creatorVault: PublicKey;
    mint: PublicKey;
    user: PublicKey;
    systemProgram: PublicKey;
    tokenProgram: PublicKey;
    associatedTokenProgram: PublicKey;
    rent: PublicKey;
    pumpProgram: PublicKey;
};
