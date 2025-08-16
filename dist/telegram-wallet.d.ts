import { EventEmitter } from 'events';
export interface WalletCommand {
    command: string;
    description: string;
    adminOnly: boolean;
    handler: (msg: any, match: any) => Promise<void>;
}
export interface TelegramWalletConfig {
    botToken: string;
    chatId: string;
    adminUsers: string[];
    enableNotifications: boolean;
    enableCommands: boolean;
    walletPrivateKey: string;
    rpcUrl: string;
}
export interface WalletStats {
    balance: number;
    totalTrades: number;
    totalProfit: number;
    lastTransactionTime: number;
    walletAddress: string;
}
export declare class TelegramWalletManager extends EventEmitter {
    private bot;
    private config;
    private connection;
    private rpcManager;
    private wallet;
    private commands;
    private isInitialized;
    constructor(config: TelegramWalletConfig);
    private initializeWallet;
    private setupCommands;
    private addCommand;
    private registerBotCommands;
    private isAdminUser;
    private getWalletBalance;
    private getWalletStats;
    private getTransactionHistory;
    /**
     * 📤 Send message to configured chat
     */
    sendMessage(text: string, options?: any): Promise<void>;
    /**
     * 🔔 Send trading notification
     */
    sendTradingNotification(type: 'buy' | 'sell' | 'profit' | 'loss', data: any): Promise<void>;
    /**
     * 📊 Send status update
     */
    sendStatusUpdate(stats: any): Promise<void>;
    /**
     * 🚨 Send alert
     */
    sendAlert(title: string, message: string, priority?: 'low' | 'medium' | 'high' | 'critical'): Promise<void>;
    /**
     * ⚙️ Update configuration
     */
    updateConfig(newConfig: Partial<TelegramWalletConfig>): void;
    /**
     * 📱 Get bot info
     */
    getBotInfo(): Promise<any>;
    /**
     * 🛑 Stop bot
     */
    stop(): void;
    /**
     * 📊 Get usage statistics
     */
    getUsageStats(): {
        totalCommands: number;
        enabledFeatures: string[];
        adminUsers: number;
    };
}
export default TelegramWalletManager;
