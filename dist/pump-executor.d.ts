import { Connection, PublicKey, Keypair } from '@solana/web3.js';
import { BN } from '@coral-xyz/anchor';
import { SignatureProvider } from './wallet-manager';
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
     * 💰 Buy tokens from bonding curve (main entry point)
     */
    buyTokens(params: TradeParams): Promise<{
        signature: string;
        tokensReceived: BN;
    }>;
    /**
     * 📊 Get bonding curve state (safe Anchor fetch with fallback)
     */
    private getBondingCurveState;
    /**
     * 🧮 Calculate tokens out for SOL in (real bonding curve math with BN)
     */
    private calculateTokensOut;
    /**
     *  Find bonding curve address for a mint
     */
    findBondingCurveAddress(mint: PublicKey): Promise<PublicKey>;
    /**
     * 🔍 Find associated bonding curve address
     */
    findAssociatedBondingCurveAddress(bondingCurve: PublicKey, mint: PublicKey): Promise<PublicKey>;
}
export { PumpFunTradeExecutor as PumpExecutor };
