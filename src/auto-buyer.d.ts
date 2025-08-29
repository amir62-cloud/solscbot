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
export interface EnhancedBondingCurveState {
    virtualTokenReserves: BN;
    virtualSolReserves: BN;
    realTokenReserves: BN;
    realSolReserves: BN;
    tokenTotalSupply: BN;
    complete: boolean;
    creator: PublicKey;
}
export declare function parseBondingCurveState(data: Buffer): EnhancedBondingCurveState;
export declare function calculatePumpCurvePrice(curveState: EnhancedBondingCurveState): number;
export declare function getEnhancedPumpCurveState(connection: Connection, curveAddress: PublicKey): Promise<EnhancedBondingCurveState>;
export declare function findCreatorVault(mint: PublicKey, creator: PublicKey): PublicKey;
export declare function findGlobalVolumeAccumulator(): PublicKey;
export declare function findUserVolumeAccumulator(user: PublicKey): PublicKey;
export interface ATAMetrics {
    creationCost: number;
    validationTime: number;
    preventedCreations: number;
    totalSaved: number;
}
export interface AutoBuyConfig {
    buyAmountSol: number;
    maxSlippage: number;
    maxRetries: number;
    stabilizationDelay: number;
    usePriorityFee: boolean;
    minLiquidity?: number;
    maxMarketCap?: number;
}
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
    buyTokenEnhanced(mint: PublicKey, bondingCurve: PublicKey, associatedBondingCurve: PublicKey, creator: PublicKey, amount: number, slippage?: number): Promise<AutoBuyResult>;
    private createEnhancedBuyInstruction;
    executeBuy(tokenInfo: TokenInfo): Promise<AutoBuyResult>;
}
//# sourceMappingURL=auto-buyer.d.ts.map