import { PublicKey, TransactionInstruction } from '@solana/web3.js';
import BN from 'bn.js';
/**
 * Parameters for creating a buy instruction
 */
export interface BuyInstructionParams {
    buyer: PublicKey;
    mint: PublicKey;
    creator: PublicKey;
    bondingCurve: PublicKey;
    associatedBondingCurve: PublicKey;
    userTokenAccount: PublicKey;
    userVolumeAccumulator: PublicKey;
    userSpecificAccount: PublicKey;
    solAmount: BN;
    minTokenAmount: BN;
}
/**
 * Instruction builder for Pump.fun protocol operations
 */
export declare class PumpFunInstructionBuilder {
    /**
     * Builds the buy instruction for the pump.fun program with the correct 14 accounts.
     * This structure is critical and must match the on-chain program's expectations.
     */
    static createBuyInstruction(params: BuyInstructionParams): TransactionInstruction;
    /**
     * Get buy instruction discriminator
     * @returns Buy instruction discriminator buffer
     */
    static getBuyDiscriminator(): Buffer;
}
