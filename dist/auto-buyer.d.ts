import { Connection, PublicKey, Keypair } from '@solana/web3.js';
import BN from 'bn.js';
import { PriorityFeeManager } from './core/priority-fee/manager';
import { TradeLogger } from './trade-logger';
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
    executeBuy(tokenInfo: TokenInfo): Promise<AutoBuyResult>;
}
