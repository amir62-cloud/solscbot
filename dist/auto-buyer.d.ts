import { Connection, PublicKey, Keypair } from '@solana/web3.js';
import BN from 'bn.js';
import { PriorityFeeManager } from './core/priority-fee/manager';
import { TradeLogger } from './trade-logger';
export declare const PUMP_PROGRAM: PublicKey;
export declare const PUMP_GLOBAL: PublicKey;
export declare const PUMP_EVENT_AUTHORITY: PublicKey;
export declare const PUMP_FEE: PublicKey;
export declare const SYSTEM_PROGRAM: PublicKey;
export declare const SYSTEM_TOKEN_PROGRAM: PublicKey;
export declare const SOL_MINT: PublicKey;
export declare const LAMPORTS_PER_SOL = 1000000000;
export declare const TOKEN_DECIMALS = 6;
export declare const EXPECTED_DISCRIMINATOR: Buffer<ArrayBuffer>;
/**
 * Enhanced bonding curve state with discriminator validation
 */
export interface EnhancedBondingCurveState {
    virtualTokenReserves: BN;
    virtualSolReserves: BN;
    realTokenReserves: BN;
    realSolReserves: BN;
    tokenTotalSupply: BN;
    complete: boolean;
    creator: PublicKey;
}
/**
 * Parse bonding curve state with discriminator validation (based on Python implementation)
 */
export declare function parseBondingCurveState(data: Buffer): EnhancedBondingCurveState;
/**
 * Enhanced price calculation based on Python implementation
 */
export declare function calculatePumpCurvePrice(curveState: EnhancedBondingCurveState): number;
/**
 * Enhanced curve state fetching with discriminator validation
 */
export declare function getEnhancedPumpCurveState(connection: Connection, curveAddress: PublicKey, retries?: number, delay?: number): Promise<EnhancedBondingCurveState>;
/**
 * Find creator vault address (based on Python implementation)
 */
export declare function findCreatorVault(mint: PublicKey, creator: PublicKey): PublicKey;
/**
 * Find global volume accumulator address
 */
export declare function findGlobalVolumeAccumulator(): PublicKey;
/**
 * Find user volume accumulator address
 */
export declare function findUserVolumeAccumulator(user: PublicKey): PublicKey;
/**
 * ATA Creation metrics and costs tracking
 */
export interface ATAMetrics {
    creationCost: number;
    validationTime: number;
    preventedCreations: number;
    totalSaved: number;
}
/**
 * Configuration for automatic buying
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
    timestamp: number;
    tokenAddress: string;
    solSpent?: number;
    executionTimeMs?: number;
    finalPrice?: number;
    ataMetrics?: ATAMetrics;
}
/**
 * Token information for buying
 */
export interface TokenInfo {
    mint: PublicKey;
    bondingCurve: PublicKey;
    associatedBondingCurve?: PublicKey;
    creator?: PublicKey;
    symbol?: string;
    name?: string;
    uri?: string;
    secondsSinceCreation?: number;
    detected_at?: number;
    createdTimestamp?: number;
    signature?: string;
}
export declare class AutoBuyer {
    private connection;
    private wallet;
    private config;
    private priorityFeeManager;
    private tradeLogger;
    constructor(connection: Connection, wallet: Keypair, config: AutoBuyConfig, priorityFeeManager: PriorityFeeManager, tradeLogger: TradeLogger);
    static getDefaultConfig(): AutoBuyConfig;
    /**
     * Enhanced buy method with improved retry logic and validation (based on Python implementation)
     */
    buyTokenEnhanced(mint: PublicKey, bondingCurve: PublicKey, associatedBondingCurve: PublicKey, creator: PublicKey, amount: number, slippage?: number): Promise<AutoBuyResult>;
    /**
     * Create enhanced buy instruction with all required accounts (based on Python implementation)
     */
    private createEnhancedBuyInstruction;
    executeBuy(tokenInfo: TokenInfo): Promise<AutoBuyResult>;
}
