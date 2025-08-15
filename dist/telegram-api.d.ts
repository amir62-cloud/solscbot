import { BotManager, BotConfig } from './bot-manager';
import { WalletManager } from './wallet-manager';
export interface TelegramCommand {
    command: string;
    description: string;
    handler: (args: string[]) => Promise<string>;
}
export interface TelegramBotAPI {
    initializeBot(config: BotConfig): Promise<string>;
    getStatus(): Promise<string>;
    shutdown(): Promise<string>;
    emergencyStop(): Promise<string>;
    buyToken(tokenAddress: string, amount?: number): Promise<string>;
    sellToken(tokenAddress: string, percentage?: number): Promise<string>;
    sellAll(): Promise<string>;
    startMonitoring(tokenAddress: string, profitTarget?: number, stopLoss?: number): Promise<string>;
    stopMonitoring(tokenAddress: string): Promise<string>;
    getPositions(): Promise<string>;
    updateConfig(config: Partial<BotConfig>): Promise<string>;
    getConfig(): Promise<string>;
    getBalance(): Promise<string>;
    reclaimRent(): Promise<string>;
}
export declare class TelegramBotHandler implements TelegramBotAPI {
    private botManager;
    private walletManager;
    private commands;
    constructor();
    /**
     * 🔑 Set wallet manager for multi-user operations
     */
    setWalletManager(walletManager: WalletManager): void;
    /**
     * 🤖 Set bot manager for bot operations
     */
    setBotManager(botManager: BotManager): void;
    /**
     * 🚀 Start telegram bot (optional implementation)
     */
    start(): Promise<void>;
    private registerCommands;
    private handleStart;
    private handleStatus;
    private handleBuy;
    private handleSell;
    private handleSellAll;
    private handleMonitor;
    private handleStopMonitor;
    private handlePositions;
    private handleBalance;
    private handleConfig;
    private handleSetConfig;
    private handleEmergency;
    private handleHelp;
    initializeBot(config: BotConfig): Promise<string>;
    getStatus(): Promise<string>;
    shutdown(): Promise<string>;
    emergencyStop(): Promise<string>;
    buyToken(tokenAddress: string, amount?: number): Promise<string>;
    sellToken(tokenAddress: string, percentage?: number): Promise<string>;
    sellAll(): Promise<string>;
    startMonitoring(tokenAddress: string, profitTarget?: number, stopLoss?: number): Promise<string>;
    stopMonitoring(tokenAddress: string): Promise<string>;
    getPositions(): Promise<string>;
    updateConfig(config: Partial<BotConfig>): Promise<string>;
    getConfig(): Promise<string>;
    getBalance(): Promise<string>;
    reclaimRent(): Promise<string>;
    /**
     * 🕒 Handle timed buy command
     * Usage: /timedbuy <token_address> <amount> <timeout_seconds> [target_profit] [max_loss]
     */
    private handleTimedBuy;
    /**
     * 📋 Handle orders command
     */
    private handleOrders;
    /**
     * 🚫 Handle cancel order command
     */
    private handleCancelOrder;
    /**
     * 📊 Handle scheduler stats command
     */
    private handleSchedulerStats;
    /**
     * 🔗 Handle RPC status command
     */
    private handleRPCStatus;
    /**
     * 📡 Handle RPC endpoints command
     */
    private handleRPCEndpoints;
    /**
     * ➕ Handle add RPC endpoint command
     */
    private handleAddRPC;
    /**
     * ➖ Handle remove RPC endpoint command
     */
    private handleRemoveRPC;
    /**
     * 🔄 Handle manual RPC reconnection command
     */
    private handleReconnectRPC;
    /**
     * 🧹 Handle cleanup command
     */
    private handleCleanup;
    /**
     * 🔑 Handle create wallet command
     */
    private handleCreateWallet;
    /**
     * 📥 Handle import wallet command
     */
    private handleImportWallet;
    /**
     * 📋 Handle wallet info command
     */
    private handleWalletInfo;
    /**
     * 🔄 Handle switch wallet command (simplified)
     */
    private handleSwitchWallet;
    /**
     * 📜 Handle list wallets command (simplified)
     */
    private handleListWallets;
    /**
     * 🗑️ Handle delete wallet command
     */
    private handleDeleteWallet;
    /**
     * 🚀 Handle concurrent buy command
     */
    private handleConcurrentBuy;
    /**
     * 📊 Handle concurrent stats command
     */
    private handleConcurrentStats;
    /**
     * 📋 Handle active trades command
     */
    private handleActiveTrades;
    /**
     * ❌ Handle cancel trade command
     */
    private handleCancelTrade;
    /**
     * 🟢 Handle start concurrent trading command
     */
    private handleStartConcurrent;
    /**
     * 🔴 Handle stop concurrent trading command
     */
    private handleStopConcurrent;
    processMessage(message: string): Promise<string>;
    getAvailableCommands(): TelegramCommand[];
}
