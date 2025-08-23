import { PublicKey, TransactionInstruction, SystemProgram, SYSVAR_RENT_PUBKEY, AccountMeta } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID } from '@solana/spl-token';
import BN from 'bn.js';
import { PUMP_FUN_PROGRAM_ID, PUMP_FEE_ACCOUNT, PUMP_EVENT_AUTHORITY, PUMP_GLOBAL_ACCOUNT, METADATA_PROGRAM_ID } from '../../core/pubkeys';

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

    // ✅ COMPLETE 14-ACCOUNT BUY INSTRUCTION - Based on research analysis
    const keys: AccountMeta[] = [
      { pubkey: PUMP_GLOBAL_ACCOUNT, isSigner: false, isWritable: false },
      { pubkey: PUMP_FEE_ACCOUNT, isSigner: false, isWritable: true },
      { pubkey: params.mint, isSigner: false, isWritable: false },
      { pubkey: params.bondingCurve, isSigner: false, isWritable: true },
      { pubkey: params.associatedBondingCurve, isSigner: false, isWritable: true },
      { pubkey: params.userTokenAccount, isSigner: false, isWritable: true },
      { pubkey: params.buyer, isSigner: true, isWritable: true },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
      { pubkey: SYSVAR_RENT_PUBKEY, isSigner: false, isWritable: false },
      { pubkey: PUMP_EVENT_AUTHORITY, isSigner: false, isWritable: false },
      { pubkey: METADATA_PROGRAM_ID, isSigner: false, isWritable: false }, // ✅ حساب جدید
      { pubkey: params.creator, isSigner: false, isWritable: false },       // ✅ حساب جدید
      { pubkey: PUMP_FUN_PROGRAM_ID, isSigner: false, isWritable: false },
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
