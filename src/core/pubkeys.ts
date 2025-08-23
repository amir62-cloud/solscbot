import { PublicKey, SystemProgram, SYSVAR_RENT_PUBKEY } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID, ASSOCIATED_TOKEN_PROGRAM_ID, getAssociatedTokenAddressSync } from '@solana/spl-token';
import { PUMP_FUN_PROGRAM_ADDRESS } from '../idl';

// Constants
export const LAMPORTS_PER_SOL = 1_000_000_000;
export const TOKEN_DECIMALS = 6;

// Core programs
export const SYSTEM_PROGRAM_ID = SystemProgram.programId;
export const SPL_TOKEN_PROGRAM_ID = TOKEN_PROGRAM_ID;
export const SPL_ASSOCIATED_TOKEN_PROGRAM_ID = ASSOCIATED_TOKEN_PROGRAM_ID;
export const SYSVAR_RENT_ID = SYSVAR_RENT_PUBKEY;

// Pump.fun program
export const PUMP_FUN_PROGRAM_ID = new PublicKey(PUMP_FUN_PROGRAM_ADDRESS);

// Metaplex metadata program
export const METADATA_PROGRAM_ID = new PublicKey('metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s');

// Global Volume Accumulator - ثابت جدید و حیاتی
export const PUMP_GLOBAL_VOLUME_ACCUMULATOR = new PublicKey('Hq2wp8uJ9jCPsYgNHex8RtqdvMPfVGoYwjvF1ATiwn2Y');

// Pump.fun Fixed Addresses (Updated based on real transaction analysis)
export const PUMP_GLOBAL_ACCOUNT = new PublicKey('4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf');  // 🔥 REAL PUMP-OWNED GLOBAL!
export const PUMP_FEE_ACCOUNT = new PublicKey('62qc2CNXwrYqQScmEdiZFFAnJR262PxWEuNQtxfafNgV');  // 🔥 REAL FEE ACCOUNT from successful tx!
export const PUMP_EVENT_AUTHORITY = new PublicKey('Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1');

// Legacy aliases for backward compatibility
export const PUMP_FUN_GLOBAL = PUMP_GLOBAL_ACCOUNT;
export const PUMP_FUN_FEE = PUMP_FEE_ACCOUNT;
export const PUMP_FUN_EVENT_AUTHORITY = PUMP_EVENT_AUTHORITY;

/**
 * Find Event Authority PDA for Pump.fun program (backup method)
 * @returns [PublicKey, bump]
 */
export function findEventAuthorityPda(): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from('__event_authority')], 
    PUMP_FUN_PROGRAM_ID
  );
}

/**
 * Find Bonding Curve PDA for a mint
 * @param mint The mint public key
 * @returns [PublicKey, bump]
 */
export function findBondingCurvePda(mint: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from('bonding-curve'), mint.toBuffer()], 
    PUMP_FUN_PROGRAM_ID
  );
}

/**
 * Find creator vault PDA (based on Chainstack Labs reference)
 * @param creator Creator public key
 * @returns [PublicKey, bump]
 */
export function findCreatorVaultPda(creator: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("creator-vault"), creator.toBuffer()],
    PUMP_FUN_PROGRAM_ID
  );
}

/**
 * Find Associated Bonding Curve (ATA of bonding curve for the token)
 * This is an Associated Token Account (ATA) calculation, not a PDA
 * @param mint The mint public key
 * @param bondingCurve The bonding curve public key
 * @returns [PublicKey, bump]
 */
export function findAssociatedBondingCurvePda(mint: PublicKey, bondingCurve: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [
      bondingCurve.toBuffer(),
      SPL_TOKEN_PROGRAM_ID.toBuffer(),
      mint.toBuffer(),
    ],
    SPL_ASSOCIATED_TOKEN_PROGRAM_ID
  );
}

/**
 * Find Metadata PDA for a mint (Metaplex standard)
 * @param mint The mint public key
 * @returns [PublicKey, bump]
 */
export function findMetadataPda(mint: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [
      Buffer.from('metadata'), 
      METADATA_PROGRAM_ID.toBuffer(), 
      mint.toBuffer()
    ],
    METADATA_PROGRAM_ID
  );
}

/**
 * Get Associated Token Address for mint and owner
 * @param mint The mint public key
 * @param owner The owner public key
 * @returns Associated Token Address
 */
export function getAta(mint: PublicKey, owner: PublicKey): PublicKey {
  return getAssociatedTokenAddressSync(
    mint,
    owner,
    false,
    SPL_TOKEN_PROGRAM_ID,
    SPL_ASSOCIATED_TOKEN_PROGRAM_ID
  );
}

/**
 * System program addresses for common use
 */
export const SystemAddresses = {
  SYSTEM_PROGRAM: SYSTEM_PROGRAM_ID,
  TOKEN_PROGRAM: SPL_TOKEN_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM: SPL_ASSOCIATED_TOKEN_PROGRAM_ID,
  RENT_SYSVAR: SYSVAR_RENT_ID,
  PUMP_FUN_PROGRAM: PUMP_FUN_PROGRAM_ID,
  METADATA_PROGRAM: METADATA_PROGRAM_ID
} as const;

/**
 * Find User Volume Accumulator PDA
 * This appears to be a user-specific account for tracking volume
 */
export function findUserVolumeAccumulatorPda(user: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [
      Buffer.from("volume_accumulator"),
      user.toBuffer()
    ],
    PUMP_FUN_PROGRAM_ID
  );
}

/**
 * Find User Specific Account PDA
 * This appears to be a user-specific account for additional user data
 */
export function findUserSpecificAccountPda(user: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [
      Buffer.from("user_stats"),
      user.toBuffer()
    ],
    PUMP_FUN_PROGRAM_ID
  );
}

/**
 * Get all required addresses for a Pump.fun buy operation
 * This replaces the functionality of PumpFunAddressProvider
 * @param mint Token mint address
 * @param buyer Buyer's wallet public key
 * @param creator Creator public key (needed for creator vault)
 * @returns Object containing all required addresses
 */
export function getRequiredAddressesForBuy(mint: PublicKey, buyer: PublicKey, creator: PublicKey) {
  const [bondingCurve] = findBondingCurvePda(mint);
  const [creatorVault] = findCreatorVaultPda(creator);
  const [associatedBondingCurve] = findAssociatedBondingCurvePda(mint, bondingCurve);
  const [userVolumeAccumulator] = findUserVolumeAccumulatorPda(buyer);
  const [userSpecificAccount] = findUserSpecificAccountPda(buyer);
  const userTokenAccount = getAta(mint, buyer);

  return {
    mint,
    bondingCurve,
    associatedBondingCurve,
    userTokenAccount,
    userVolumeAccumulator, // ✅ اضافه کردن user volume accumulator
    userSpecificAccount,   // ✅ اضافه کردن user specific account
    buyer,
    creator,  // ✅ اضافه کردن creator به خروجی
    global: PUMP_FUN_GLOBAL,
    creatorVault,
    feeRecipient: PUMP_FUN_FEE,
    systemProgram: SYSTEM_PROGRAM_ID,
    tokenProgram: SPL_TOKEN_PROGRAM_ID,
    associatedTokenProgram: SPL_ASSOCIATED_TOKEN_PROGRAM_ID,
    eventAuthority: PUMP_FUN_EVENT_AUTHORITY,
    program: PUMP_FUN_PROGRAM_ID,
  };
}
