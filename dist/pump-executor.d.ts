import { Connection, Keypair, PublicKey, Transaction } from '@solana/web3.js';
import BN from 'bn.js';
export interface SignatureProvider {
    publicKey: string;
    signTransaction: (transaction: Transaction) => Promise<Transaction>;
}
export interface BondingCurveState {
    virtualTokenReserves: BN;
    virtualSolReserves: BN;
    realTokenReserves: BN;
    realSolReserves: BN;
    tokenTotalSupply: BN;
    complete: boolean;
}
export interface TradeParams {
    mint: PublicKey;
    amount: BN;
    slippagePercent: number;
    signatureProvider?: SignatureProvider;
}
/**
 * 🚀 Pump.fun Buy-Only Trade Executor (No Selling)
 */
export declare class PumpExecutor {
    private connection;
    private wallet;
    constructor(wallet: Keypair, connection: Connection);
    /**
     * Get wallet (for external access)
     */
    get walletKeypair(): Keypair;
    /**
     * 💰 Buy tokens from bonding curve (main entry point)
     */
    buyTokens(params: TradeParams): Promise<{
        signature: string;
        tokensReceived: BN;
    }>;
    /**
     * Find bonding curve address for a mint
     */
    findBondingCurveAddress(mint: PublicKey): Promise<PublicKey>;
    /**
     * 🔍 Find associated bonding curve address
     */
    findAssociatedBondingCurveAddress(bondingCurve: PublicKey, mint: PublicKey): Promise<PublicKey>;
    /**
     * 🔨 Create buy instruction manually (raw instruction building)
     */
    private createBuyInstruction;
}
