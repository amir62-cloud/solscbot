import { PublicKey, SystemProgram, SYSVAR_RENT_PUBKEY, Connection } from '@solana/web3.js';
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

// AMM Program ID for migrated tokens
export const AMM_PROGRAM_ID = new PublicKey('Amg52Np3QWo74twduwc35ZzQH4XYP3x8qSf1yMLUT9WJ');
export const PUMP_PROGRAM_ID = new PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');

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
 * Extract creator from transaction logs dynamically
 * @param connection Solana connection
 * @param txSignature Transaction signature
 * @returns Creator public key
 */
/**
 * Extracts creator from transaction logs with a patient retry
 * mechanism optimized for public RPC nodes.
 * @param connection The Solana connection object.
 * @param txSignature The transaction signature to look up.
 * @returns Creator's PublicKey or null if not found within the retry limit.
 */
export async function getCreatorFromLog(
    connection: Connection,
    txSignature: string,
    // ✅ پارامترهای جدید و بهینه شده برای نود عمومی
    maxRetries: number = 20,     // 20 attempts
    retryInterval: number = 500  // 500ms interval (Total wait: 10 seconds)
): Promise<PublicKey | null> {
    let attempts = 0;
    while (attempts < maxRetries) {
        try {
            const tx = await connection.getParsedTransaction(txSignature, 'confirmed');

            if (tx && tx.meta?.logMessages) {
                const logLine = tx.meta.logMessages.find(log => log.includes('Creator:'));
                if (logLine) {
                    const creatorStr = logLine.split('Creator: ')[1]?.trim();
                    if (creatorStr) {
                        return new PublicKey(creatorStr);
                    }
                }
            }
        } catch (error) {
            // Ignore errors (like "Transaction not found") and retry
        }

        attempts++;
        if (attempts < maxRetries) {
            await new Promise(resolve => setTimeout(resolve, retryInterval));
        }
    }

    console.warn(`[SKIP] Could not find transaction ${txSignature.slice(0, 20)}... after ${maxRetries} attempts.`);
    return null;
}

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
 * Find creator vault PDA for Pump program
 * @param creator Creator public key
 * @returns [PublicKey, bump]
 */
export function getCreatorVaultPdaPump(creator: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from('creator-vault'), creator.toBuffer()],
    PUMP_PROGRAM_ID
  );
}

/**
 * Find creator vault PDA for AMM program (migrated tokens)
 * @param creator Creator public key
 * @returns [PublicKey, bump]
 */
export function getCreatorVaultPdaAmm(creator: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from('creator_vault'), creator.toBuffer()],
    AMM_PROGRAM_ID
  );
}

/**
 * Find creator vault authority PDA for AMM program
 * @param creator Creator public key
 * @returns [PublicKey, bump]
 */
export function getCreatorVaultAuthorityPda(creator: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from('creator_vault_authority'), creator.toBuffer()],
    AMM_PROGRAM_ID
  );
}

/**
 * Get creator vault ATA (Associated Token Account)
 * @param creatorVault Creator vault public key
 * @param mint Token mint public key
 * @returns ATA public key
 */
export function getCreatorVaultAta(creatorVault: PublicKey, mint: PublicKey): PublicKey {
  return getAssociatedTokenAddressSync(mint, creatorVault, true);
}

/**
 * Find creator vault PDA (legacy - for backward compatibility)
 */
export function findCreatorVaultPda(creator: PublicKey): [PublicKey, number] {
  return getCreatorVaultPdaPump(creator);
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
 * @param creator The creator's public key (from token info).
 * @param buyer The buyer's public key.
 * @returns An object containing all necessary public keys for the transaction.
 */
export function getPumpFunBuyAddresses(
  mint: PublicKey,
  creator: PublicKey,
  buyer: PublicKey
) {
  const [bondingCurve] = findBondingCurvePda(mint);
  const associatedBondingCurve = getAssociatedBondingCurve(mint, bondingCurve);
  const associatedUser = getAta(mint, buyer);
  const [creatorVault] = findCreatorVaultPda(creator);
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
export function getRequiredAddressesForBuy(
  mint: PublicKey,
  creator: PublicKey,
  buyer: PublicKey
) {
  return getPumpFunBuyAddresses(mint, creator, buyer);
}
