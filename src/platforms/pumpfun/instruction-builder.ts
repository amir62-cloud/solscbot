import { PublicKey, TransactionInstruction, SystemProgram, SYSVAR_RENT_PUBKEY, AccountMeta, Connection } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID } from '@solana/spl-token';
import BN from 'bn.js';
import { 
  PUMP_FUN_PROGRAM_ID, 
  PUMP_FEE_ACCOUNT, 
  PUMP_EVENT_AUTHORITY, 
  PUMP_GLOBAL_ACCOUNT, 
  METADATA_PROGRAM_ID, 
  PUMP_PROGRAM_ID,
  AMM_PROGRAM_ID,
  getCreatorFromLog,
  getCreatorVaultPdaPump,
  getCreatorVaultPdaAmm,
  getCreatorVaultAuthorityPda,
  getCreatorVaultAta,
  getGlobalVolumeAccumulatorAddress,
  findCreatorVaultAddress
} from '../../core/pubkeys';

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
   * Builds the buy instruction for the pump.fun program with the correct 15 accounts.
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
        // Account ordering MUST match pump.fun program expectations (15 accounts total)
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
            
            // 8. rent: Sysvar rent program
            { pubkey: SYSVAR_RENT_PUBKEY, isSigner: false, isWritable: false },
            
            // 9. token_program: SPL Token program  
            { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
            
            // 10. creator_vault: Creator vault PDA (writable)
            { pubkey: params.creatorVault, isSigner: false, isWritable: true },
            
            // 11. event_authority: Event authority PDA 
            { pubkey: PUMP_EVENT_AUTHORITY, isSigner: false, isWritable: false },
            
            // 12. program: The pump.fun program itself  
            { pubkey: PUMP_FUN_PROGRAM_ID, isSigner: false, isWritable: false },
            
            // 13. global_volume_accumulator: Global volume tracking PDA (writable)
            { pubkey: getGlobalVolumeAccumulatorAddress(), isSigner: false, isWritable: true },
            
            // 14. user_volume_accumulator: User volume tracking PDA (writable)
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
   * Build buy instruction with dynamic creator and AMM support
   * @param connection Solana connection
   * @param buyer Buyer public key
   * @param mint Token mint public key
   * @param amount SOL amount to spend
   * @param creator Creator public key (from token info or transaction)
   * @param isAmm Whether token has migrated to AMM
   * @param transactionSignature Optional transaction signature for enhanced creator vault finding
   * @returns Buy transaction instruction
   */
  static async buildBuyInstructionWithCreator(
    connection: Connection,
    buyer: PublicKey,
    mint: PublicKey,
    amount: number,
    creator: PublicKey,
    isAmm: boolean = false,
    transactionSignature?: string
  ): Promise<TransactionInstruction> {
    try {
      let creatorVault: PublicKey;
      let additionalAccounts: AccountMeta[] = [];
      let programId = PUMP_PROGRAM_ID;

      if (isAmm) {
        // Token has migrated to AMM - use standard PDA
        programId = AMM_PROGRAM_ID;
        [creatorVault] = getCreatorVaultPdaAmm(creator, mint);
        const [authority] = getCreatorVaultAuthorityPda(creator);
        const ata = getCreatorVaultAta(creatorVault, mint);
        
        additionalAccounts = [
          { pubkey: authority, isSigner: false, isWritable: true },
          { pubkey: ata, isSigner: false, isWritable: true }
        ];
      } else {
        // Token still in pump phase - use enhanced finding
        creatorVault = await findCreatorVaultAddress(
          connection,
          mint,
          creator,
          transactionSignature
        );
      }

      // Convert amount to BN
      const solAmount = new BN(amount * 1_000_000_000); // Convert SOL to lamports
      const estimatedTokenAmount = solAmount.mul(new BN(1000000)); // Estimate tokens
      const maxSolCost = solAmount.mul(new BN(105)).div(new BN(100)); // 5% slippage

      // Create instruction data
      const discriminatorValue = BigInt('16927863322537952870');
      const discriminator = Buffer.alloc(8);
      discriminator.writeBigUInt64LE(discriminatorValue, 0);
      
      const data = Buffer.concat([
        discriminator,
        estimatedTokenAmount.toArrayLike(Buffer, 'le', 8),
        maxSolCost.toArrayLike(Buffer, 'le', 8)
      ]);

      // Create base accounts
      const keys: AccountMeta[] = [
        { pubkey: PUMP_GLOBAL_ACCOUNT, isSigner: false, isWritable: false },
        { pubkey: PUMP_FEE_ACCOUNT, isSigner: false, isWritable: true },
        { pubkey: mint, isSigner: false, isWritable: false },
        // Additional accounts will be added based on pump/AMM mode
        { pubkey: buyer, isSigner: true, isWritable: true },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
        { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
        { pubkey: creatorVault, isSigner: false, isWritable: true },
        ...additionalAccounts
      ];

      return new TransactionInstruction({
        keys,
        programId,
        data
      });
    } catch (error) {
      console.error('Error building buy instruction with creator:', error);
      throw error;
    }
  }

  /**
   * Build buy instruction with dynamic creator extraction and AMM support
   * @param connection Solana connection
   * @param buyer Buyer public key
   * @param mint Token mint public key
   * @param amount SOL amount to spend
   * @param txSignature Transaction signature to extract creator from
   * @param isAmm Whether token has migrated to AMM
   * @returns Buy transaction instruction
   */
  static async buildBuyInstruction(
    connection: Connection,
    buyer: PublicKey,
    mint: PublicKey,
    amount: number,
    txSignature: string,
    isAmm: boolean = false
  ): Promise<TransactionInstruction> {
    try {
      // Extract creator dynamically from transaction logs
      const creator = await getCreatorFromLog(connection, txSignature);
      return await this.buildBuyInstructionWithCreator(connection, buyer, mint, amount, creator, isAmm);
    } catch (error) {
      console.error('Error building buy instruction:', error);
      throw error;
    }
  }

  /**
   * Get buy instruction discriminator
   * @returns Buy instruction discriminator buffer
   */
  static getBuyDiscriminator(): Buffer {
    return Buffer.from([102, 6, 61, 18, 1, 218, 235, 234]);
  }


}
