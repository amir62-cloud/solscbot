import { Connection, PublicKey, Keypair } from '@solana/web3.js';
import BN from 'bn.js';
import { PriorityFeeManager } from './';
import { TradeLogger } from './trade-logger';
/**
 * C    const buyIx = PumpFunInstructionBuilder.createBuyInstruction({
      mint: addresses.mint,
      bondingCurve: addresses.bondingCurve,
      associatedBondingCurve: addresses.associatedBondingCurve,
      userTokenAccount: addresses.userTokenAccount,
      creatorVault: addresses.creatorVault,
      buyer: addresses.buyer,
      solAmount: solToSpend,
      minTokenAmount: expectedTokens
    });ion for automatic buying
 */
export interface AutoBuyConfig {
    /** Amount to spend in SOL */
    buyAmountSol: number;
    /** Maximum slippage tolerance (0.1 = 10%) */
    maxSlippage: number;
    /** Maximum retries on failure */
    maxRetries: number;
    /** Delay after token detection before buying (ms) */
    stabilizationDelay: number;
    /** Use priority fees for faster execution */
    usePriorityFee: boolean;
    /** Minimum liquidity required before buying (in SOL) */
    minLiquidity?: number;
    /** Maximum market cap before buying (in SOL) */
    maxMarketCap?: number;
}
/**
 * Result of an auto-buy attempt
 */
export interface AutoBuyResult {
    success: boolean;
    signature?: string;
    tokensReceived?: BN;
    error?: string;
    executionTimeMs: number;
    finalPrice?: number;
    slippageActual?: number;
}
/**
 * Token information for auto-buying
 */
export interface TokenInfo {
    mint: PublicKey;
    bondingCurve: PublicKey;
    associatedBondingCurve: PublicKey;
    creator: PublicKey;
    name?: string;
    symbol?: string;
    detected_at: number;
}
/**
 * 🚀 Automatic Token Buyer - Chainstack Style
 *
 * This class automatically executes buy orders immediately after token detection
 * with proper risk management, slippage protection, and retry logic.
 */
export declare class AutoBuyer {
    private connection;
    private wallet;
    private config;
    private curveManager;
    private priorityFeeManager?;
    private tradeLogger;
    constructor(connection: Connection, wallet: Keypair, config: AutoBuyConfig, priorityFeeManager?: PriorityFeeManager, tradeLogger?: TradeLogger);
    /**
     * Main entry point: Execute automatic buy for detected token
     * @param tokenInfo Token information from detection
     * @returns Auto-buy result
     */
    executeBuy(tokenInfo: TokenInfo): Promise<AutoBuyResult>;
    /**
     * Pre-flight checks before buying
     */
    private preflightChecks;
    /**
     * Execute single buy attempt
     */
    private executeSingleBuy;
    /**
     * Utility: Sleep for given milliseconds
     */
    private sleep;
    /**
     * Get default auto-buy configuration
     */
    static getDefaultConfig(): AutoBuyConfig;
    /**
     * Create auto-buyer with default configuration
     */
    static createDefault(connection: Connection, wallet: Keypair, priorityFeeManager?: PriorityFeeManager): AutoBuyer;
}
