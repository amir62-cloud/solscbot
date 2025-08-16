import { PublicKey, Transaction } from "@solana/web3.js";
import { Idl } from "@project-serum/anchor";

export interface IdlField {
    name: string;
    type: string;
    index: boolean;
}

// PumpFun Pool and Token Detection Types
export interface PumpFunPool {
    mint: PublicKey;
    bondingCurve: PublicKey;
    associatedBondingCurve: PublicKey;
    creator: PublicKey;
    virtualTokenReserves: bigint;
    virtualSolReserves: bigint;
    realTokenReserves: bigint;
    realSolReserves: bigint;
    tokenTotalSupply: bigint;
    complete: boolean;
}

export interface DetectedToken {
    address: string;
    mint: PublicKey;
    bondingCurve: PublicKey;
    associatedBondingCurve: PublicKey;
    creator: PublicKey;
    virtualTokenReserves: bigint;
    virtualSolReserves: bigint;
    realTokenReserves: bigint;
    realSolReserves: bigint;
    tokenTotalSupply: bigint;
    complete: boolean;
    detectedAt: number;
    slot: number;
}

export interface IdlEvent {
    name: string;
    fields: IdlField[];
}

export interface PumpFunIDL extends Idl {
    version: string;
    name: string;
    instructions: never[];
    accounts: never[];
    events: Array<{
        name: "Create" | "Buy" | "Sell";
        fields: Array<{
            name: "user" | "mint" | "bondingCurve" | "virtualSolReserves" | "virtualTokenReserves";
            type: "publicKey" | "u64";
            index: false;
        }>;
    }>;
}

export interface Config {
    RPC_HTTP_LIST: string[];
    RPC_WSS_LIST: string[];
    RPC_URL: string;
    LOCAL_ONLY: boolean;
    PRIVATE_KEY_ENV_NAME: string;
    BUY_AMOUNT_LAMPORTS: number;
    PRICE_CHANGE_THRESHOLD: number;
    BUY_THRESHOLD: number;
    AUTO_TRADE_ENABLED: boolean;
    WS_RECONNECT_INTERVAL: number;
    MAX_CACHE_SIZE: number;
    CACHE_CLEANUP_INTERVAL: number;
    BASE_POSITION_SIZE: number;
    MAX_POSITION_SIZE: number;
    MAX_TRADES_PER_DAY: number;
    TRADE_AMOUNT: number;
    TAKE_PROFIT_PERCENTAGE: number;
    STOP_LOSS_PERCENTAGE: number;
    MAX_RETRIES: number;
    RETRY_DELAY: number;
    AUTO_SELL_TIMEOUT: number; // Timer for auto-sell if not profitable
}

// Pump.fun Event Interface
export interface PumpEvent {
    tokenMint: PublicKey;
    poolAddress: PublicKey;
    priceChange: number;
    volume: number;
    timestamp: number;
}

export interface PumpFunEvent {
    type: 'create' | 'buy' | 'sell';
    signature: string;
    tokenMint: PublicKey;
    user: PublicKey;
    timestamp: number;
}

export interface PoolState {
    tokenMint: PublicKey;
    bondingCurve: PublicKey;
    virtualSolReserves: bigint;
    virtualTokenReserves: bigint;
    user: PublicKey;
}

export interface SimulationResult {
    success: boolean;
    estimatedProfitSol: number;
    error?: string;
}

export interface BuiltTransaction {
  transaction: Transaction;
  lastValidBlockHeight: number;
}

export interface NetworkConfig {
    MAX_CONNECTIONS: number;
    RECONNECT_DELAY: number;
    BATCH_SIZE: number;
}

export interface TradingConfig {
    MAX_SLIPPAGE: number;
    EXECUTION_TIMEOUT: number;
    MAX_RETRIES: number;
    TAKE_PROFIT: number;
    STOP_LOSS: number;
}

export interface MemoryConfig {
    CACHE_SIZE: number;
    POOL_SIZE: number;
    GC_INTERVAL: number;
}

export interface OrderParams {
    tokenMint: PublicKey;
    size: number;
    price: number;
    type: 'buy' | 'sell';
    timestamp?: number;
    priority?: number;
    callback?: (txId: string) => void;
}

export interface TradeResult {
    success: boolean;
    txId?: string;
    error?: string;
}

// Position interface for real-time monitoring
export interface Position {
    id: string;
    mintAddress: string;
    bondingCurve: string;
    tokenAmount: bigint | number;  // Support both for compatibility
    solAmountPaid: number;
    usdAmountPaid: number;
    buyPrice: number;
    buyPriceUSD: number;
    buyTimestamp: number;
    profitTargetPercent: number;
    stopLossPercent: number;
    status: 'active' | 'closed' | 'pending_sell';
}

export interface TokenInfo {
    mintAddress: string;
    bondingCurve: PublicKey;
    symbol: string;
    name: string;
    image?: string;
    metadata?: any;
}

export interface TradeParameters {
    mintAddress: string;
    bondingCurve: string;
    solAmount: number;
    maxSlippagePercent?: number;
}

export interface ExecutionResult {
    success: boolean;
    signature?: string;
    error?: string;
    executionTime: number;
    tokenAmount?: number;
    solAmount?: number;
}

export interface Alert {
    type: 'info' | 'warning' | 'error' | 'success';
    message: string;
    timestamp: number;
    data?: any;
}

// Priority Queue interface (simple implementation)
export interface PriorityQueue<T> {
    enqueue(item: T): void;
    dequeue(): T | undefined;
    isEmpty(): boolean;
    size(): number;
}

// Simple Priority Queue implementation
export class SimplePriorityQueue<T> implements PriorityQueue<T> {
    private items: T[] = [];
    private compareFn: (a: T, b: T) => number;

    constructor(compareFn: (a: T, b: T) => number) {
        this.compareFn = compareFn;
    }

    enqueue(item: T): void {
        this.items.push(item);
        this.items.sort(this.compareFn);
    }

    dequeue(): T | undefined {
        return this.items.shift();
    }

    isEmpty(): boolean {
        return this.items.length === 0;
    }

    size(): number {
        return this.items.length;
    }
}
