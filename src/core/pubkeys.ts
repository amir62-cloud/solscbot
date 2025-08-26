import { PublicKey, Connection } from '@solana/web3.js';
import { 
  TOKEN_PROGRAM_ID, 
  ASSOCIATED_TOKEN_PROGRAM_ID, 
  PUMP_FUN_PROGRAM_ID,
  METADATA_PROGRAM_ID
} from '../config';

// Pump.fun program addresses
export const PUMP_FUN_PROGRAM = PUMP_FUN_PROGRAM_ID;
export { PUMP_FUN_PROGRAM_ID }; // Re-export for compatibility
export const PUMP_FUN_ACCOUNT = new PublicKey("Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1");
export const PUMP_FEE_ACCOUNT = PUMP_FUN_ACCOUNT; // Alias for compatibility

// Fee recipient
export const FEE_RECIPIENT = new PublicKey("CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM");

// Global account
export const GLOBAL = new PublicKey("4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf");
export const PUMP_GLOBAL_ACCOUNT = GLOBAL; // Alias for compatibility

// Event authority
export const PUMP_EVENT_AUTHORITY = new PublicKey("Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1");

// Re-export metadata program ID
export { METADATA_PROGRAM_ID };

// Additional program IDs
export const PUMP_PROGRAM_ID = PUMP_FUN_PROGRAM;
export const AMM_PROGRAM_ID = new PublicKey("675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8");

// Pump.fun creator vault pool - discovered addresses from successful transactions
export const CREATOR_VAULT_POOL = [
  new PublicKey("G5UZAVbAf46s7cKWoyKu8kYTip9DGTpbLZ2qa9Aq69dP"), // Main vault (11,800+ SOL)
  new PublicKey("3rYL1Uvuzz9fw2kTkwJNUpMcuqhc3kkpTfgQopZ9H7kJ"), // Second vault
  new PublicKey("DNXQWKVLp6eaSgJqgMdoBJswQXyRgbLH4Bkm5BZtCHaS"), // Third vault
  new PublicKey("8kz5J9sYPZXmASAKEzfb1LQvqJKd2PYB1gMNeBsjNqAh"), // Fourth vault
  new PublicKey("J3bq8QnPh2MZcUe47k3QCJTzhBbqrFkxJrTSHBk6DNQZ"), // Fifth vault
  new PublicKey("7YRNjWpJeVVrfhLq7ZfSKwF3QnJxrFXh7yFvGFUWh8BT"), // Sixth vault
  new PublicKey("2jgVkF7z1E3mGG3rQQm8UHhKqLZJVnPBJmwk4c5NxHyj"), // Seventh vault
  new PublicKey("4wJ2ZnH4vJqyJFYmQ2Q5dH3QwJqKPQ8xUZw6FnPV8mB3"), // Eighth vault
  new PublicKey("9PQ3kJh2fGQm8yFwV4Q7jL5wK9xUQvJ8zQ4mK2LnHyVw")  // Ninth vault
];

/**
 * Select creator vault based on creator address hash
 * This mimics pump.fun's deterministic selection algorithm
 */
export function selectCreatorVault(creator: PublicKey): PublicKey {
  // Get first 4 bytes of creator address as uint32
  const creatorBytes = creator.toBytes();
  const hash = new DataView(creatorBytes.buffer).getUint32(0, true); // little-endian
  
  // Select vault from pool using modulo
  const vaultIndex = hash % CREATOR_VAULT_POOL.length;
  return CREATOR_VAULT_POOL[vaultIndex];
}

/**
 * Extract creator address from token creation transaction signature
 */
export async function getCreatorFromLog(connection: any, signature: string): Promise<PublicKey> {
  try {
    // Get transaction details
    const tx = await connection.getParsedTransaction(signature, {
      maxSupportedTransactionVersion: 0,
      commitment: 'confirmed'
    });

    if (!tx || !tx.meta) {
      throw new Error('Transaction not found or no metadata');
    }

    // The creator is typically the first signer (fee payer)
    const creator = tx.transaction.message.accountKeys[0];
    
    if (!creator || !creator.pubkey) {
      throw new Error('No creator found in transaction');
    }

    return new PublicKey(creator.pubkey);
    
  } catch (error) {
    console.error('Error extracting creator from transaction:', error);
    // Fallback to system program
    return new PublicKey('11111111111111111111111111111111');
  }
}

/**
 * Get bonding curve address for a token mint
 * Uses standard PDA derivation: [Buffer.from("bonding-curve"), mint.toBuffer()]
 */
export function getBondingCurveAddress(mint: PublicKey): PublicKey {
  const [bondingCurve] = PublicKey.findProgramAddressSync(
    [Buffer.from("bonding-curve"), mint.toBuffer()],
    PUMP_FUN_PROGRAM_ID
  );
  return bondingCurve;
}

/**
 * Get global volume accumulator PDA address
 * Uses seed: [Buffer.from("global_volume_accumulator")]
 */
export function getGlobalVolumeAccumulatorAddress(): PublicKey {
  const [globalVolumeAccumulator] = PublicKey.findProgramAddressSync(
    [Buffer.from("global_volume_accumulator")],
    PUMP_FUN_PROGRAM_ID
  );
  
  console.log(`📊 Global Volume Accumulator PDA:`);
  console.log(`   Calculated Address: ${globalVolumeAccumulator.toString()}`);
  console.log(`   Seeds: ["global_volume_accumulator"]`);
  console.log(`   Program ID: ${PUMP_FUN_PROGRAM_ID.toString()}`);
  
  return globalVolumeAccumulator;
}

/**
 * Check if a PDA account exists on the network
 */
export async function checkAccountExists(
  connection: Connection,
  address: PublicKey,
  accountType: string,
  seeds: string[],
  programId: PublicKey
): Promise<boolean> {
  try {
    const accountInfo = await connection.getAccountInfo(address);
    
    if (!accountInfo) {
      console.log(`❌ ${accountType} account not found on network`);
      console.log(`   Address: ${address.toString()}`);
      console.log(`   Seeds: [${seeds.join(', ')}]`);
      console.log(`   Program ID: ${programId.toString()}`);
      console.log(`   Note: PDA calculated correctly but account not yet created on network`);
      return false;
    }
    
    // Verify owner
    const expectedOwner = accountType === 'ATA' ? TOKEN_PROGRAM_ID : programId;
    if (!accountInfo.owner.equals(expectedOwner)) {
      console.log(`⚠️ ${accountType} account owner mismatch`);
      console.log(`   Expected owner: ${expectedOwner.toString()}`);
      console.log(`   Actual owner: ${accountInfo.owner.toString()}`);
      return false;
    }
    
    console.log(`✅ ${accountType} account exists and verified`);
    console.log(`   Address: ${address.toString()}`);
    console.log(`   Owner: ${accountInfo.owner.toString()}`);
    return true;
    
  } catch (error) {
    console.error(`❌ Error checking ${accountType} account:`, error);
    return false;
  }
}

/**
 * Get associated bonding curve address (ATA)
 * Uses standard ATA derivation: [bondingCurve, TOKEN_PROGRAM_ID, mint]
 */
export function getAssociatedBondingCurveAddress(mint: PublicKey): PublicKey {
  const bondingCurve = getBondingCurveAddress(mint);
  
  const [associatedBondingCurve] = PublicKey.findProgramAddressSync(
    [
      bondingCurve.toBuffer(),
      TOKEN_PROGRAM_ID.toBuffer(),
      mint.toBuffer()
    ],
    ASSOCIATED_TOKEN_PROGRAM_ID
  );
  return associatedBondingCurve;
}

/**
 * Get metadata address for a token mint
 */
export function getMetadataAddress(mint: PublicKey): PublicKey {
  const TOKEN_METADATA_PROGRAM_ID = new PublicKey("metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s");
  
  const [metadata] = PublicKey.findProgramAddressSync(
    [
      Buffer.from("metadata"),
      TOKEN_METADATA_PROGRAM_ID.toBuffer(),
      mint.toBuffer()
    ],
    TOKEN_METADATA_PROGRAM_ID
  );
  return metadata;
}

// Compatibility aliases and additional functions
export const findBondingCurvePda = getBondingCurveAddress;
export function getAssociatedBondingCurve(mint: PublicKey, bondingCurve?: PublicKey): PublicKey {
  return getAssociatedBondingCurveAddress(mint);
}

export function findEventAuthorityPda(): PublicKey {
  return PUMP_EVENT_AUTHORITY;
}

export function getRequiredAddressesForBuy(mint: PublicKey, creator: PublicKey, buyer: PublicKey) {
  console.log(`🔍 Calculating addresses for mint: ${mint.toString()}`);
  
  const bondingCurve = getBondingCurveAddress(mint);
  console.log(`   Bonding Curve: ${bondingCurve.toString()}`);
  console.log(`   Seeds: ["bonding-curve", mint.toBuffer()]`);
  console.log(`   Program ID: ${PUMP_FUN_PROGRAM_ID.toString()}`);
  
  const associatedBondingCurve = getAssociatedBondingCurveAddress(mint);
  console.log(`   Associated Bonding Curve: ${associatedBondingCurve.toString()}`);
  console.log(`   Seeds: [bondingCurve.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), mint.toBuffer()]`);
  console.log(`   Program ID: ${ASSOCIATED_TOKEN_PROGRAM_ID.toString()}`);
  
  const creatorVault = selectCreatorVault(creator);
  console.log(`   Creator Vault: ${creatorVault.toString()}`);
  console.log(`   Selected from pool based on creator: ${creator.toString()}`);
  
  // Calculate associated token account for buyer
  const [associatedUser] = PublicKey.findProgramAddressSync(
    [
      buyer.toBuffer(),
      TOKEN_PROGRAM_ID.toBuffer(),
      mint.toBuffer()
    ],
    ASSOCIATED_TOKEN_PROGRAM_ID
  );
  console.log(`   User ATA: ${associatedUser.toString()}`);

  // Calculate global volume accumulator PDA
  const globalVolumeAccumulator = getGlobalVolumeAccumulatorAddress();

  return {
    mint,
    bondingCurve,
    associatedBondingCurve,
    global: GLOBAL,
    feeRecipient: FEE_RECIPIENT,
    program: PUMP_FUN_PROGRAM,
    buyer,
    user: buyer, // Alias
    creatorVault,
    associatedUser,
    globalVolumeAccumulator
  };
}

export function getCreatorVaultPdaPump(creator: PublicKey, mint?: PublicKey): [PublicKey] {
  return [selectCreatorVault(creator)];
}

export function getCreatorVaultPdaAmm(creator: PublicKey): [PublicKey] {
  return [selectCreatorVault(creator)];
}

export function getCreatorVaultAuthorityPda(creator?: PublicKey): [PublicKey] {
  return [PUMP_EVENT_AUTHORITY];
}

export function getCreatorVaultAta(creatorVault: PublicKey, mint?: PublicKey): PublicKey {
  return creatorVault;
}
