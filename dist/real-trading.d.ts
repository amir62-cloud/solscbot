import { EventEmitter } from 'events';
export interface RealTradingConfig {
    rpcUrl: string;
    walletPrivateKey: string;
    tradeAmount: number;
    slippage: number;
    maxSlippage: number;
    profitTarget: number;
    stopLoss: number;
    maxPositions: number;
    enableAutoTrading: boolean;
    enableTelegram: boolean;
    telegramConfig?: any;
}
export interface TokenPosition {
    tokenAddress: string;
    entryPrice: number;
    amount: number;
    entryTime: number;
    entrySignature: string;
    currentPrice?: number;
    pnl?: number;
    pnlPercent?: number;
}
export interface TradeExecution {
    signature: string;
    tokenAddress: string;
    type: 'buy' | 'sell';
    amount: number;
    price: number;
    slippage: number;
    timestamp: number;
    success: boolean;
    error?: string;
}
export declare class RealTradingEngine extends EventEmitter {
    private connection;
    private wallet;
    private config;
    private positions;
    private isRunning;
    private timers;
    private stopMonitor;
    private telegramManager?;
    private stats;
    constructor(config: RealTradingConfig);
    private initializeWallet;
    private setupEventHandlers;
    private setupTelegramIntegration;
    /**
     * 🚀 Start real trading engine
     */
    start(): Promise<void>;
    private startMonitoringSystems;
    private startTokenDetection;
    /**
     * 🔍 Scan for new PumpFun tokens
     */
    private scanForNewTokens;
    private processedSignatures;
    private hasProcessedSignature;
    private markSignatureProcessed;
    private shouldExecuteTrade;
    /**
     * 💰 Execute automatic buy
     */
    private executeAutoBuy;
    private parseTokenFromTransaction;
    /**
     * 💸 Execute buy order
     */
    private executeBuyOrder;
    /**
     * 📈 Execute sell order
     */
    private executeSellOrder;
    /**
     * 📊 Check profit targets
     */
    private checkProfitTargets;
    /**
     * 🛑 Check stop loss
     */
    private checkStopLoss;
    /**
     * 🔒 Close position
     */
    private closePosition;
    /**
     * 🔒 Close all positions
     */
    private closeAllPositions;
    /**
     * 💰 Get wallet balance
     */
    private getWalletBalance;
    /**
     * 📊 Get trading statistics
     */
    getStats(): any;
    /**
     * 🛑 Stop trading engine
     */
    stop(): Promise<void>;
    /**
     * 📈 Get performance report
     */
    getPerformanceReport(): string;
}
export default RealTradingEngine;
