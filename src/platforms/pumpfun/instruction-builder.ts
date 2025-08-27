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
  creatorVault: PublicKey; // Kept for compatibility with other methods
  solAmount: BN;
  minTokenAmount: BN;
}



/**
 * Instruction builder for Pump.fun protocol operations
 */
export class PumpFunInstructionBuilder {

  /**
   * ✅ FIXED: Builds the buy instruction with the exact 12 accounts required by the IDL.
   * This is the core function for the initial buy and the source of the previous errors.
   */
  static createBuyInstruction(params: BuyInstructionParams): TransactionInstruction {
    const discriminatorValue = BigInt('16927863322537952870');
    const discriminator = Buffer.alloc(8);
    discriminator.writeBigUInt64LE(discriminatorValue, 0);
    
    const maxSolCost = params.solAmount.mul(new BN(105)).div(new BN(100));
    
    const data = Buffer.concat([
      discriminator,
      params.minTokenAmount.toArrayLike(Buffer, 'le', 8),
      maxSolCost.toArrayLike(Buffer, 'le', 8)
    ]);

    // EXACT ACCOUNT ORDER AND COUNT (12) FROM PUMP.FUN IDL
    const keys: AccountMeta[] = [
        { pubkey: PUMP_GLOBAL_ACCOUNT, isSigner: false, isWritable: false },
        { pubkey: PUMP_FEE_ACCOUNT, isSigner: false, isWritable: true },
        { pubkey: params.mint, isSigner: false, isWritable: false },
        { pubkey: params.bondingCurve, isSigner: false, isWritable: true },
        { pubkey: params.associatedBondingCurve, isSigner: false, isWritable: true },
        { pubkey: params.buyer, isSigner: true, isWritable: true },
        { pubkey: params.userTokenAccount, isSigner: false, isWritable: true },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
        { pubkey: SYSVAR_RENT_PUBKEY, isSigner: false, isWritable: false },
        { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
        { pubkey: PUMP_EVENT_AUTHORITY, isSigner: false, isWritable: false },
        { pubkey: PUMP_FUN_PROGRAM_ID, isSigner: false, isWritable: false },
    ];
    
    return new TransactionInstruction({
        keys,
        programId: PUMP_FUN_PROGRAM_ID,
        data
    });
  }

  /**
   * UNCHANGED: Build buy instruction with dynamic creator and AMM support.
   * This function's logic is separate and remains untouched.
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
        programId = AMM_PROGRAM_ID;
        [creatorVault] = getCreatorVaultPdaAmm(creator, mint);
        const [authority] = getCreatorVaultAuthorityPda(creator);
        const ata = getCreatorVaultAta(creatorVault, mint);
        
        additionalAccounts = [
          { pubkey: authority, isSigner: false, isWritable: true },
          { pubkey: ata, isSigner: false, isWritable: true }
        ];
      } else {
        creatorVault = await findCreatorVaultAddress(
          connection,
          mint,
          creator,
          transactionSignature
        );
      }

      const solAmount = new BN(amount * 1_000_000_000);
      const estimatedTokenAmount = solAmount.mul(new BN(1000000));
      const maxSolCost = solAmount.mul(new BN(105)).div(new BN(100));

      const discriminatorValue = BigInt('16927863322537952870');
      const discriminator = Buffer.alloc(8);
      discriminator.writeBigUInt64LE(discriminatorValue, 0);
      
      const data = Buffer.concat([
        discriminator,
        estimatedTokenAmount.toArrayLike(Buffer, 'le', 8),
        maxSolCost.toArrayLike(Buffer, 'le', 8)
      ]);

      const keys: AccountMeta[] = [
        { pubkey: PUMP_GLOBAL_ACCOUNT, isSigner: false, isWritable: false },
        { pubkey: PUMP_FEE_ACCOUNT, isSigner: false, isWritable: true },
        { pubkey: mint, isSigner: false, isWritable: false },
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
   * UNCHANGED: Build buy instruction with dynamic creator extraction.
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
      const creator = await getCreatorFromLog(connection, txSignature);
      return await this.buildBuyInstructionWithCreator(connection, buyer, mint, amount, creator, isAmm);
    } catch (error) {
      console.error('Error building buy instruction:', error);
      throw error;
    }
  }

  /**
   * UNCHANGED: Get buy instruction discriminator.
   */
  static getBuyDiscriminator(): Buffer {
    return Buffer.from([102, 6, 61, 18, 1, 218, 235, 234]);
  }
}
