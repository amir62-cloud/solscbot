import { PublicKey, TransactionInstruction, SystemProgram, SYSVAR_RENT_PUBKEY } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID } from '@solana/spl-token';
import BN from 'bn.js';
import { PUMP_FUN_PROGRAM_ID } from '../../core/pubkeys';
import { EVENT_AUTHORITY } from './address-provider';

/**
 * Parameters for creating a buy instruction
 */
export interface BuyInstructionParams {
  mint: PublicKey;
  bondingCurve: PublicKey;
  associatedBondingCurve: PublicKey;
  userTokenAccount: PublicKey;
  buyer: PublicKey;
  global: PublicKey;
  amount: BN;
  maxSolCost: BN;
}

/**
 * Parameters for creating a sell instruction
 */
export interface SellInstructionParams {
  mint: PublicKey;
  bondingCurve: PublicKey;
  associatedBondingCurve: PublicKey;
  userTokenAccount: PublicKey;
  seller: PublicKey;
  global: PublicKey;
  tokenAmount: BN;
  minSolOutput: BN;
}

/**
 * Instruction builder for Pump.fun protocol operations
 */
export class PumpFunInstructionBuilder {

  /**
   * Create a buy instruction for Pump.fun
   * @param params Buy instruction parameters
   * @returns TransactionInstruction for buying tokens
   */
  static createBuyInstruction(params: BuyInstructionParams): TransactionInstruction {
    // Pump.fun buy instruction discriminator
    const discriminator = Buffer.from([102, 6, 61, 18, 1, 218, 235, 234]);
    
    // Serialize instruction data
    const data = Buffer.concat([
      discriminator,
      params.amount.toArrayLike(Buffer, 'le', 8),      // amount (u64)
      params.maxSolCost.toArrayLike(Buffer, 'le', 8)   // max_sol_cost (u64)
    ]);

    // Account metas for buy instruction - order is critical!
    const keys = [
      { pubkey: params.buyer, isSigner: true, isWritable: true },               // user
      { pubkey: params.mint, isSigner: false, isWritable: false },              // mint
      { pubkey: params.bondingCurve, isSigner: false, isWritable: true },       // bondingCurve
      { pubkey: params.associatedBondingCurve, isSigner: false, isWritable: true }, // associatedBondingCurve
      { pubkey: params.userTokenAccount, isSigner: false, isWritable: true },   // associatedUser
      { pubkey: params.global, isSigner: false, isWritable: false },            // globalAccount
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },  // systemProgram
      { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },         // tokenProgram
      { pubkey: SYSVAR_RENT_PUBKEY, isSigner: false, isWritable: false },       // rent
      { pubkey: EVENT_AUTHORITY, isSigner: false, isWritable: false },          // eventAuthority
      { pubkey: PUMP_FUN_PROGRAM_ID, isSigner: false, isWritable: false }       // program
    ];

    return new TransactionInstruction({
      keys,
      programId: PUMP_FUN_PROGRAM_ID,
      data
    });
  }

  /**
   * Create a sell instruction for Pump.fun
   * @param params Sell instruction parameters
   * @returns TransactionInstruction for selling tokens
   */
  static createSellInstruction(params: SellInstructionParams): TransactionInstruction {
    // Pump.fun sell instruction discriminator
    const discriminator = Buffer.from([51, 230, 133, 164, 1, 127, 131, 173]);
    
    // Serialize instruction data
    const data = Buffer.concat([
      discriminator,
      params.tokenAmount.toArrayLike(Buffer, 'le', 8),    // token_amount (u64)
      params.minSolOutput.toArrayLike(Buffer, 'le', 8)    // min_sol_output (u64)
    ]);

    // Account metas for sell instruction - order is critical!
    const keys = [
      { pubkey: params.seller, isSigner: true, isWritable: true },              // user
      { pubkey: params.mint, isSigner: false, isWritable: false },              // mint
      { pubkey: params.bondingCurve, isSigner: false, isWritable: true },       // bondingCurve
      { pubkey: params.associatedBondingCurve, isSigner: false, isWritable: true }, // associatedBondingCurve
      { pubkey: params.userTokenAccount, isSigner: false, isWritable: true },   // associatedUser
      { pubkey: params.global, isSigner: false, isWritable: false },            // globalAccount
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },  // systemProgram
      { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },         // tokenProgram
      { pubkey: EVENT_AUTHORITY, isSigner: false, isWritable: false },          // eventAuthority
      { pubkey: PUMP_FUN_PROGRAM_ID, isSigner: false, isWritable: false }       // program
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

  /**
   * Get sell instruction discriminator
   * @returns Sell instruction discriminator buffer
   */
  static getSellDiscriminator(): Buffer {
    return Buffer.from([51, 230, 133, 164, 1, 127, 131, 173]);
  }
}
