// Type definitions for PumpFun Sniper Bot
import { Keypair, Transaction } from '@solana/web3.js';

/**
 * 🔐 اینترفیس برای ارائه‌دهنده امضای امن
 */
export interface SignatureProvider {
  publicKey: string;
  signTransaction(transaction: Transaction): Promise<Transaction>;
}

/**
 * 🏦 اینترفیس پیکربندی WalletManager
 */
export interface WalletConfig {
  encryptedPrivateKey: string;
  label?: string;
  isActive: boolean;
}

export interface StartupConfig {
    walletPrivateKey: string;
    rpcHttpList: string[];
    rpcWsList: string[];
    rpcHttpIndex: number;
    rpcWsIndex: number;
    tradeAmount: number;
    buySlippage: number;
    sellSlippage: number;
    maxRetries: number;
    profitTarget: number;
    stopLoss: number;
    maxPositions: number;
    tradeTimeout: number;
    monitoringInterval: number;
    telegramBotToken?: string;
    telegramChatId?: string;
    autoTradeEnabled: boolean;
    enableLogs: boolean;
    enableTelegram: boolean;
    // Legacy compatibility
    rpcUrl?: string;
    buyAmount?: number;
    slippage?: number;
    priorityFee?: number;
}

export interface BotConfig {
    rpcUrl: string;
    walletPrivateKey: string;
    profitTarget: number;
    stopLoss: number;
    buyAmount: number;
    slippage: number;
    priorityFee?: number; // Priority fee in SOL
    maxRetries: number;
    retryDelay: number;
    monitoringEnabled: boolean;
    ataReclaimEnabled: boolean;
}

export interface RPCStatus {
    isConnected: boolean;
    totalRetries: number;
    currentEndpoint?: { 
        name: string; 
        url: string; 
    };
}

export interface OrderSchedulerStats {
    scheduled: number;
    executed: number;
    canceled: number;
    avgLatencyMs?: number;
}

export interface ConcurrentTradingStats {
    activeTrades: number;
    totalTrades: number;
    completedTrades: number;
    failedTrades: number;
    totalProfit: number;
    successRate: number;
    tradesPerMinute: number;
    averageTradeTime: number;
}

export interface BotStats {
    isRunning: boolean;
    totalTrades: number;
    successfulTrades: number;
    failedTrades: number;
    totalProfit: number;
    totalLoss: number;
    netProfit: number;
    successRate: number;
    uptime: number;
    currentBalance: number;
    startTime: number;
    lastTradeTime?: number;
    activePositions: number;
    totalVolume: number;
    walletAddress: string;
    rpcStatus: RPCStatus;
    orderScheduler?: OrderSchedulerStats | null;
    concurrentTrading?: ConcurrentTradingStats | null;
    configuration: {
        profitTarget: number;
        stopLoss: number;
        buyAmount: number;
        slippage: number;
        priorityFee?: number;
    };
}

export interface TradeResult {
    success: boolean;
    signature?: string;
    error?: string;
    tokenAddress?: string;
    amount?: number;
    price?: number;
    profit?: number;
}

// Interface contracts for components
export interface IBotManager {
    initialize(): Promise<void>;
    shutdown(): Promise<void>;
    startConcurrentTrading(): void;
    getIsInitialized(): boolean;
    getTotalTrades(): number;
    getTotalProfit(): number;
    getActivePositionsCount(): number;
    getRPCStatus(): RPCStatus;
    getOrderScheduler(): IOrderScheduler | null;
    getConcurrentTradingStats(): ConcurrentTradingStats | null;
}

export interface IOrderScheduler {
    getActiveOrders(): Array<{ id: string; mint: string; dueAt: number }>;
    getStats(): OrderSchedulerStats;
    cancelOrdersByToken(mint: string): Promise<void>;
}

export interface IWalletManager {
    createWallet(userId: string, username: string): Promise<any>;
    getWallet(userId: string): Promise<any>;
    exportWallet(userId: string, password: string): Promise<any>;
    importWallet(userId: string, privateKey: string, password: string): Promise<any>;
    deleteWallet(userId: string): Promise<any>;
    listWallets(): Promise<any[]>;
}

export interface ITelegramBotHandler {
    setWalletManager(walletManager: IWalletManager): void;
    setBotManager?(botManager: IBotManager): void;
    start?(): Promise<void>;
}

// Task Queue interface for concurrency management
export interface ITaskQueue {
    enqueue<T>(task: () => Promise<T>): Promise<T>;
    getQueueSize(): number;
    getRunningTasks(): number;
}

// Configuration service interface
export interface IConfigService {
    getConfig(): StartupConfig;
    updateConfig(newConfig: Partial<StartupConfig>): void;
    validateConfig(): boolean;
}

// Logger interface
export interface ILogger {
    info(message: string, meta?: any): void;
    warn(message: string, meta?: any): void;
    error(message: string, meta?: any): void;
    debug(message: string, meta?: any): void;
}

// Trade Orchestrator states
export enum TradeState {
    NEW = 'NEW',
    BUYING = 'BUYING', 
    HOLDING = 'HOLDING',
    SELLING = 'SELLING',
    CLOSED = 'CLOSED',
    RECLAIMED = 'RECLAIMED',
    FAILED = 'FAILED'
}

export interface Position {
    id: string;
    tokenAddress: string;
    state: TradeState;
    buySignature?: string;
    sellSignature?: string;
    amount: number;
    buyPrice: number;
    sellPrice?: number;
    profit?: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface ITradeOrchestrator {
    createPosition(tokenAddress: string, amount: number): Promise<Position>;
    updatePositionState(positionId: string, newState: TradeState): Promise<void>;
    getPosition(positionId: string): Promise<Position | null>;
    getActivePositions(): Promise<Position[]>;
    executeOrder(positionId: string): Promise<TradeResult>;
}

export interface RetryPolicy {
    maxRetries: number;
    baseDelay: number;
    maxDelay: number;
    backoffMultiplier: number;
}

// 🤖 Bot Manager Interface
export interface IBotManager {
    initialize(config: StartupConfig): Promise<void>;
    start(): Promise<void>;
    stop(): Promise<void>;
    getStats(): BotStats;
    isRunning(): boolean;
}

// 💼 Wallet Manager Interface  
export interface IWalletManager {
    initialize(privateKey: string): Promise<void>;
    getBalance(): Promise<number>;
    getWalletAddress(): string;
    getWallet(): import('@solana/web3.js').Keypair;
}

// 📱 Telegram Bot Interface
export interface ITelegramBotHandler {
    initialize(botToken: string, chatId: string): Promise<void>;
    sendMessage(message: string): Promise<void>;
}

export interface CircuitBreakerConfig {
    failureThreshold: number;
    recoveryTimeout: number;
    monitoringPeriod: number;
}
