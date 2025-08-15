import { Connection, PublicKey, Keypair } from '@solana/web3.js';
export interface BondingCurveState {
    virtualTokenReserves: bigint;
    virtualSolReserves: bigint;
    realTokenReserves: bigint;
    realSolReserves: bigint;
    tokenTotalSupply: bigint;
    complete: boolean;
}
export interface TradeParams {
    mint: PublicKey;
    bondingCurve: PublicKey;
    associatedBondingCurve: PublicKey;
    amount: bigint;
    slippagePercent: number;
}
/**
 * Simplified Pump.fun Trade Executor for testing
 */
export declare class PumpFunTradeExecutor {
    private connection;
    private wallet;
    constructor(wallet: Keypair, connection: Connection);
    /**
     * Get wallet (for external access)
     */
    get walletKeypair(): Keypair;
    /**
     * Mock buy function for testing
     */
    buyTokens(params: TradeParams): Promise<{
        signature: string;
        tokensReceived: bigint;
    }>;
    /**
     * Mock sell function for testing
     */
    sellTokens(params: TradeParams): Promise<{
        signature: string;
        solReceived: bigint;
    }>;
    /**
     * Mock price function
     */
    getCurrentPrice(bondingCurve: PublicKey): Promise<number>;
}
export { PumpFunTradeExecutor as PumpExecutor };
