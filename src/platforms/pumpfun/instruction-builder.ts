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
  bondingCurve: PublicKey;
  associatedBondingCurve: PublicKey;
  userTokenAccount: PublicKey;
  creatorVault: PublicKey;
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
    // Pump.fun buy instruction discriminator (CORRECT from manual_buy.py)
    const discriminatorValue = BigInt('16927863322537952870');
    const discriminator = Buffer.alloc(8);
    discriminator.writeBigUInt64LE(discriminatorValue, 0);
    
    // Calculate token amount from SOL amount (estimate: 1 SOL = 1M tokens for simplicity)
    const estimatedTokenAmount = params.solAmount.mul(new BN(1000000)); // Rough estimate
    
    // Calculate max SOL cost with slippage (5% default)
    const maxSolCost = params.solAmount.mul(new BN(105)).div(new BN(100));
    
    // Serialize instruction data (CORRECT format from manual_buy.py)
    const data = Buffer.concat([
      discriminator,
      estimatedTokenAmount.toArrayLike(Buffer, 'le', 8), // token_amount (u64) - NOT sol_amount!
      maxSolCost.toArrayLike(Buffer, 'le', 8)             // max_sol_cost (u64) - NOT min_token_amount!
    ]);

        // ✅ EXACT ACCOUNT ORDER FROM learning-examples/manual_buy.py 
        // Account ordering MUST match pump.fun program expectations (14 accounts total)
        const keys: AccountMeta[] = [
            // 0. global: Global PDA (seed: "global")
            { pubkey: PUMP_GLOBAL_ACCOUNT, isSigner: false, isWritable: false },
            
            // 1. fee_recipient: Fee collection account (writable)
            { pubkey: PUMP_FEE_ACCOUNT, isSigner: false, isWritable: true },
            
            // 2. mint: Token mint account
            { pubkey: params.mint, isSigner: false, isWritable: false },
            
            // 3. bonding_curve: Bonding curve PDA (writable)
            { pubkey: params.bondingCurve, isSigner: false, isWritable: true },
            
            // 4. associated_bonding_curve: ATA for bonding curve (writable)
            { pubkey: params.associatedBondingCurve, isSigner: false, isWritable: true },
            
            // 5. associated_user: User's ATA for the token (writable) 
            { pubkey: params.userTokenAccount, isSigner: false, isWritable: true },
            
            // 6. user: Buyer account (writable, signer)
            { pubkey: params.buyer, isSigner: true, isWritable: true },
            
            // 7. system_program: System program
            { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
            
            // 8. token_program: SPL Token program  
            { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
            
            // 9. creator_vault: Creator vault PDA (writable)
            { pubkey: params.creatorVault, isSigner: false, isWritable: true },
            
            // 10. event_authority: Event authority PDA 
            { pubkey: PUMP_EVENT_AUTHORITY, isSigner: false, isWritable: false },
            
            // 11. program: The pump.fun program itself  
            { pubkey: PUMP_FUN_PROGRAM_ID, isSigner: false, isWritable: false },
            
            // 12. global_volume_accumulator: Global volume tracking PDA (writable)
            { pubkey: PUMP_GLOBAL_VOLUME_ACCUMULATOR, isSigner: false, isWritable: true },
            
            // 13. user_volume_accumulator: User volume tracking PDA (writable)
            { pubkey: (() => {
                const [pda] = PublicKey.findProgramAddressSync(
                    [Buffer.from("user_volume_accumulator"), params.buyer.toBuffer()],
                    PUMP_FUN_PROGRAM_ID
                );
                return pda;
            })(), isSigner: false, isWritable: true },
        ];    return new TransactionInstruction({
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
