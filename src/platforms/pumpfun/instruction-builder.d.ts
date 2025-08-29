import { PublicKey, TransactionInstruction, Connection } from '@solana/web3.js';
import BN from 'bn.js';
export interface BuyInstructionParams {
    buyer: PublicKey;
    mint: PublicKey;
    bondingCurve: PublicKey;
    associatedBondingCurve: PublicKey;
    userTokenAccount: PublicKey;
    creatorVault: PublicKey;
    solAmount: BN;
    minTokenAmount: BN;
    orderedAccounts?: PublicKey[];
}
export declare class PumpFunInstructionBuilder {
    static createBuyInstruction(params: BuyInstructionParams): TransactionInstruction;
    static buildBuyInstructionWithCreator(connection: Connection, buyer: PublicKey, mint: PublicKey, amount: number, creator: PublicKey, isAmm?: boolean, transactionSignature?: string): Promise<TransactionInstruction>;
    static buildBuyInstruction(connection: Connection, buyer: PublicKey, mint: PublicKey, amount: number, txSignature: string, isAmm?: boolean): Promise<TransactionInstruction>;
    static getBuyDiscriminator(): Buffer;
}
//# sourceMappingURL=instruction-builder.d.ts.map