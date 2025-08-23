import { PublicKey, TransactionInstruction, SystemProgram, SYSVAR_RENT_PUBKEY, AccountMeta } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID } from '@solana/spl-token';
import BN from 'bn.js';
import { PUMP_FUN_PROGRAM_ID, PUMP_FEE_ACCOUNT, PUMP_EVENT_AUTHORITY, PUMP_GLOBAL_ACCOUNT, METADATA_PROGRAM_ID, PUMP_GLOBAL_VOLUME_ACCUMULATOR } from '../../core/pubkeys';

/**
 * Parameters for creating a buy instruction
 */
export interface BuyInstructionParams {
  buyer: PublicKey;
  mint: PublicKey;
  creator: PublicKey;  // ✅ حساب جدید: سازنده توکن
  bondingCurve: PublicKey;
  associatedBondingCurve: PublicKey;
  userTokenAccount: PublicKey;
  userVolumeAccumulator: PublicKey;  // User-specific volume accumulator PDA
  userSpecificAccount: PublicKey;    // User-specific account PDA
  solAmount: BN;
  minTokenAmount: BN;
}



/**
 * Instruction builder for Pump.fun protocol operations
 */
export class PumpFunInstructionBuilder {

  /**
   * Builds the buy instruction for the pump.fun program with the correct 14 accounts.
   * This structure is critical and must match the on-chain program's expectations.
   */
  static createBuyInstruction(params: BuyInstructionParams): TransactionInstruction {
    // Pump.fun buy instruction discriminator
    const discriminator = Buffer.from([102, 6, 61, 18, 1, 218, 235, 234]);
    
    // Serialize instruction data
    const data = Buffer.concat([
      discriminator,
      params.solAmount.toArrayLike(Buffer, 'le', 8),      // sol_amount (u64)
      params.minTokenAmount.toArrayLike(Buffer, 'le', 8)   // min_token_amount (u64)
    ]);

    // ✅ CORRECTED 14-ACCOUNT BUY INSTRUCTION - Based on successful transaction analysis
    const keys: AccountMeta[] = [
      { pubkey: PUMP_GLOBAL_ACCOUNT, isSigner: false, isWritable: false },
      { pubkey: PUMP_FEE_ACCOUNT, isSigner: false, isWritable: true },
      { pubkey: params.mint, isSigner: false, isWritable: false },
      { pubkey: params.bondingCurve, isSigner: false, isWritable: true },
      { pubkey: params.associatedBondingCurve, isSigner: false, isWritable: true },
      { pubkey: params.userTokenAccount, isSigner: false, isWritable: true },
      { pubkey: params.buyer, isSigner: true, isWritable: true }, // ✅ USER در جایگاه 7
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
      { pubkey: params.userVolumeAccumulator, isSigner: false, isWritable: false }, // User volume accumulator PDA
      { pubkey: PUMP_EVENT_AUTHORITY, isSigner: false, isWritable: false },
      { pubkey: PUMP_FUN_PROGRAM_ID, isSigner: false, isWritable: false },
      { pubkey: PUMP_GLOBAL_VOLUME_ACCUMULATOR, isSigner: false, isWritable: true }, // ✅ در جایگاه 13
            { pubkey: params.userSpecificAccount, isSigner: false, isWritable: false }, // User specific account PDA
    ];

    return new TransactionInstruction({
      keys,
      programId: PUMP_FUN_PROGRAM_ID,
      data
    });
  }

  

  /**
   * Get buy instruction discriminator
   * @returns Buy instruction discriminator buffer
   */
  static getBuyDiscriminator(): Buffer {
    return Buffer.from([102, 6, 61, 18, 1, 218, 235, 234]);
  }


}
