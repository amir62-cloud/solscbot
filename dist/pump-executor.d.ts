import { Connection, PublicKey, Keypair } from '@solana/web3.js';
import { TradeResult } from './bot-manager';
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
 * 🚀 Real Pump.fun Trade Executor with Bonding Curve Swaps
 */
export declare class PumpFunTradeExecutor {
    private connection;
    private wallet;
    private program;
    constructor(wallet: Keypair, connection: Connection);
    /**
     * Get wallet (for external access)
     */
    get walletKeypair(): Keypair;
    /**
     * Initialize Anchor program
     */
    private initializeProgram;
    /**
     * 💰 Real buy tokens from bonding curve
     */
    buyTokens(params: TradeParams): Promise<{
        signature: string;
        tokensReceived: bigint;
    }>;
    /**
     * 💸 Real sell tokens to bonding curve
     */
    sellTokens(params: TradeParams): Promise<TradeResult>;
    /**
     * 🔧 Execute buy with direct instruction (simplified approach)
     */
    private executeBuyWithDirectInstruction;
    /**
     * 🔧 Execute sell with direct instruction (simplified approach)
     */
    private executeSellWithDirectInstruction;
    /**
     * 🔧 Execute transaction with instructions
     */
    private executeTransaction;
    /**
     * 📊 Get bonding curve state (simplified - reads account data directly)
     */
    private getBondingCurveState;
    /**
     * 🧮 Calculate tokens out for SOL in (bonding curve math)
     */
    private calculateTokensOut;
    /**
     * 🧮 Calculate SOL out for tokens in (bonding curve math)
     */
    private calculateSolOut;
    /**
     * 💰 Get current price (SOL per token)
     */
    getCurrentPrice(bondingCurve: PublicKey): Promise<number>;
    /**
     * 🔍 Find bonding curve address for a mint
     */
    findBondingCurveAddress(mint: PublicKey): Promise<PublicKey>;
    /**
     * 🔍 Find associated bonding curve address
     */
    findAssociatedBondingCurveAddress(bondingCurve: PublicKey, mint: PublicKey): Promise<PublicKey>;
    /**
     * 🔧 Create buy instruction data (simplified)
     */
    private createBuyInstructionData;
    /**
     * 🔧 Create sell instruction data (simplified)
     */
    private createSellInstructionData;
}
export { PumpFunTradeExecutor as PumpExecutor };
