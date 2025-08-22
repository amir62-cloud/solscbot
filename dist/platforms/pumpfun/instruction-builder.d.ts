import { PublicKey, TransactionInstruction } from '@solana/web3.js';
import BN from 'bn.js';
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
export declare class PumpFunInstructionBuilder {
    /**
     * Create a buy instruction for Pump.fun
     * @param params Buy instruction parameters
     * @returns TransactionInstruction for buying tokens
     */
    static createBuyInstruction(params: BuyInstructionParams): TransactionInstruction;
    /**
     * Create a sell instruction for Pump.fun
     * @param params Sell instruction parameters
     * @returns TransactionInstruction for selling tokens
     */
    static createSellInstruction(params: SellInstructionParams): TransactionInstruction;
    /**
     * Get buy instruction discriminator
     * @returns Buy instruction discriminator buffer
     */
    static getBuyDiscriminator(): Buffer;
    /**
     * Get sell instruction discriminator
     * @returns Sell instruction discriminator buffer
     */
    static getSellDiscriminator(): Buffer;
}
