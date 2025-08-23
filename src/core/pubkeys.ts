import { PublicKey, SystemProgram, SYSVAR_RENT_PUBKEY, Connection } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID, ASSOCIATED_TOKEN_PROGRAM_ID, getAssociatedTokenAddressSync } from '@solana/spl-token';
import { PUMP_FUN_PROGRAM_ADDRESS } from '../idl';
import BN from 'bn.js';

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
 * Find creator vault PDA
 */
export async function getCreatorFromBondingCurve(bondingCurve: PublicKey, connection: Connection): Promise<PublicKey> {
  const accountInfo = await connection.getAccountInfo(bondingCurve);
  if (!accountInfo || !accountInfo.data) {
    throw new Error(`Failed to fetch bonding curve account: ${bondingCurve.toString()}`);
  }
  
  // Creator is stored at byte offset 8 (after 8-byte discriminator)
  const creatorBytes = accountInfo.data.slice(8, 8 + 32);
  return new PublicKey(creatorBytes);
}

export function findCreatorVaultPda(bondingCurve: PublicKey, connection: Connection): Promise<[PublicKey, number]> {
  return getCreatorFromBondingCurve(bondingCurve, connection).then(creator => {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("creator-vault"), creator.toBuffer()],
      PUMP_FUN_PROGRAM_ID
    );
  });
}

/**
 * Find global volume accumulator PDA based on official pump.fun documentation
 * From: https://github.com/chainstacklabs/pumpfun-bonkfun-bot/blob/main/learning-examples/manual_buy.py
 * def _find_global_volume_accumulator() -> Pubkey:
 *     derived_address, _ = Pubkey.find_program_address(
 *         [b"global_volume_accumulator"],
 *         PUMP_PROGRAM,
 *     )
 */
export function findGlobalVolumeAccumulatorPda(): PublicKey {
    const [address] = PublicKey.findProgramAddressSync(
        [Buffer.from('global_volume_accumulator')],
        PUMP_FUN_PROGRAM_ID
    );
    return address;
}

/**
 * Find user volume accumulator PDA based on official pump.fun documentation
 * From: https://github.com/chainstacklabs/pumpfun-bonkfun-bot/blob/main/learning-examples/manual_buy.py
 * def _find_user_volume_accumulator(user: Pubkey) -> Pubkey:
 *     derived_address, _ = Pubkey.find_program_address(
 *         [b"user_volume_accumulator", bytes(user)],
 *         PUMP_PROGRAM,
 *     )
 */
export function findUserVolumeAccumulatorPda(user: PublicKey): PublicKey {
    const [address] = PublicKey.findProgramAddressSync(
        [
            Buffer.from('user_volume_accumulator'),
            user.toBuffer()
        ],
        PUMP_FUN_PROGRAM_ID
    );
    return address;
}

/**
 * Get Associated Bonding Curve (ATA of bonding curve for the token)
 * This is an Associated Token Account (ATA) calculation, not a PDA
 * @param mint The mint public key
 * @param bondingCurve The bonding curve public key
 * @returns The public key of the associated token account
 */
export function getAssociatedBondingCurve(mint: PublicKey, bondingCurve: PublicKey): PublicKey {
  // This is the CORRECT way to get an ATA. The previous implementation was wrong.
  return getAssociatedTokenAddressSync(mint, bondingCurve, true);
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
 * Gets all required addresses for a pump.fun buy instruction based on official documentation.
 * This is the single source of truth for buy-side addresses.
 *
 * @param mint The token mint address.
 * @param buyer The buyer's public key.
 * @param connection The Solana connection.
 * @returns An object containing all necessary public keys for the transaction.
 */
export async function getPumpFunBuyAddresses(
  mint: PublicKey,
  buyer: PublicKey,
  connection: Connection
) {
  const [bondingCurve] = findBondingCurvePda(mint);
  const associatedBondingCurve = getAssociatedBondingCurve(mint, bondingCurve);
  const associatedUser = getAta(mint, buyer);
  const [creatorVault] = await findCreatorVaultPda(bondingCurve, connection);
  const userVolumeAccumulator = findUserVolumeAccumulatorPda(buyer);
  const globalVolumeAccumulator = findGlobalVolumeAccumulatorPda();

  return {
    // Fixed addresses from constants
    global: PUMP_GLOBAL_ACCOUNT,
    feeRecipient: PUMP_FEE_ACCOUNT,
    eventAuthority: PUMP_EVENT_AUTHORITY,

    // Calculated PDAs and ATAs
    bondingCurve,
    associatedBondingCurve,
    associatedUser,
    creatorVault,
    userVolumeAccumulator,
    globalVolumeAccumulator,

    // Direct references
    mint,
    user: buyer,

    // Programs
    systemProgram: SYSTEM_PROGRAM_ID,
    tokenProgram: SPL_TOKEN_PROGRAM_ID,
    rent: SYSVAR_RENT_ID,
    pumpProgram: PUMP_FUN_PROGRAM_ID,
  };
}

/**
 * Get all required addresses for a buy instruction (compatibility wrapper)
 * @deprecated Use getPumpFunBuyAddresses instead
 */
export async function getRequiredAddressesForBuy(
  mint: PublicKey,
  buyer: PublicKey,
  connection: Connection
) {
  return getPumpFunBuyAddresses(mint, buyer, connection);
}
