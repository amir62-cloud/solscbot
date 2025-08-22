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

/**
 * Find Global PDA for Pump.fun program
 * @returns [PublicKey, bump]
 */
export function findGlobalPda(): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from('global')], 
    PUMP_FUN_PROGRAM_ID
  );
}

/**
 * Find Event Authority PDA for Pump.fun program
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
 * Find Associated Bonding Curve PDA for a mint
 * @param mint The mint public key
 * @returns [PublicKey, bump]
 */
export function findAssociatedBondingCurvePda(mint: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [
      Buffer.from('bonding-curve'),
      mint.toBuffer(),
      Buffer.from('associated')
    ], 
    PUMP_FUN_PROGRAM_ID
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
