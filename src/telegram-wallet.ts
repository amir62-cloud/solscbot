// 📱 Advanced Telegram Wallet Integration
import TelegramBot from 'node-telegram-bot-api';
import { Keypair, Connection, PublicKey } from '@solana/web3.js';
import { EventEmitter } from 'events';
import { RPCManager } from './rpc-manager';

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

export class TelegramWalletManager extends EventEmitter {
    private bot: TelegramBot;
    private config: TelegramWalletConfig;
    private connection: Connection;
    private rpcManager: RPCManager;
    private wallet: Keypair;
    private commands: Map<string, WalletCommand> = new Map();
    private isInitialized = false;

    constructor(config: TelegramWalletConfig) {
        super();
        this.config = config;
        this.bot = new TelegramBot(config.botToken, { polling: true });
        this.rpcManager = RPCManager.getInstance();
        this.connection = this.rpcManager.getConnection();
        
        // Initialize wallet
        this.initializeWallet();
        
        // Setup commands
        this.setupCommands();
        
        console.log('📱 Telegram Wallet Manager initialized');
    }

    private initializeWallet(): void {
        try {
            // This is a simplified wallet initialization
            // In production, use proper base58 decoding
            const privateKeyBytes = Buffer.from(this.config.walletPrivateKey, 'hex');
            this.wallet = Keypair.fromSecretKey(privateKeyBytes);
            console.log('💼 Wallet loaded:', this.wallet.publicKey.toBase58());
        } catch (error) {
            console.error('❌ Failed to initialize wallet:', error);
        }
    }

    private setupCommands(): void {
        // 💰 Balance command
        this.addCommand({
            command: 'balance',
            description: '💰 Check wallet balance',
            adminOnly: false,
            handler: async (msg) => {
                const balance = await this.getWalletBalance();
                const response = `💼 **Wallet Balance**\n\n` +
                    `🏦 Address: \`${this.wallet.publicKey.toBase58()}\`\n` +
                    `💰 Balance: **${balance.toFixed(4)} SOL**\n` +
                    `💵 USD Value: **$${(balance * 240).toFixed(2)}**\n` +
                    `⏰ Updated: ${new Date().toLocaleString()}`;
                
                await this.sendMessage(response, { parse_mode: 'Markdown' });
            }
        });

        // 📊 Stats command
        this.addCommand({
            command: 'stats',
            description: '📊 Show trading statistics',
            adminOnly: false,
            handler: async (msg) => {
                const stats = await this.getWalletStats();
                const response = `📊 **Trading Statistics**\n\n` +
                    `💼 Wallet: \`${stats.walletAddress}\`\n` +
                    `💰 Balance: **${stats.balance.toFixed(4)} SOL**\n` +
                    `📈 Total Trades: **${stats.totalTrades}**\n` +
                    `💵 Total Profit: **${stats.totalProfit >= 0 ? '+' : ''}${stats.totalProfit.toFixed(4)} SOL**\n` +
                    `⏰ Last Trade: ${stats.lastTransactionTime > 0 ? new Date(stats.lastTransactionTime).toLocaleString() : 'Never'}`;
                
                await this.sendMessage(response, { parse_mode: 'Markdown' });
            }
        });

        // 📋 History command
        this.addCommand({
            command: 'history',
            description: '📋 Show recent transactions',
            adminOnly: false,
            handler: async (msg) => {
                const history = await this.getTransactionHistory(5);
                let response = `📋 **Recent Transactions**\n\n`;
                
                if (history.length === 0) {
                    response += `No recent transactions found.`;
                } else {
                    history.forEach((tx, index) => {
                        response += `${index + 1}. \`${tx.signature.substring(0, 20)}...\`\n`;
                        response += `   💰 Amount: ${tx.amount} SOL\n`;
                        response += `   ⏰ Time: ${new Date(tx.blockTime * 1000).toLocaleString()}\n\n`;
                    });
                }
                
                await this.sendMessage(response, { parse_mode: 'Markdown' });
            }
        });

        // 🔄 Refresh command
        this.addCommand({
            command: 'refresh',
            description: '🔄 Refresh wallet data',
            adminOnly: false,
            handler: async (msg) => {
                await this.sendMessage('🔄 Refreshing wallet data...');
                
                try {
                    const balance = await this.getWalletBalance();
                    const stats = await this.getWalletStats();
                    
                    const response = `✅ **Wallet Refreshed**\n\n` +
                        `💰 Current Balance: **${balance.toFixed(4)} SOL**\n` +
                        `📊 Total Trades: **${stats.totalTrades}**\n` +
                        `💵 Total Profit: **${stats.totalProfit >= 0 ? '+' : ''}${stats.totalProfit.toFixed(4)} SOL**\n` +
                        `⏰ Updated: ${new Date().toLocaleString()}`;
                    
                    await this.sendMessage(response, { parse_mode: 'Markdown' });
                } catch (error) {
                    await this.sendMessage(`❌ Failed to refresh: ${error.message}`);
                }
            }
        });

        // ⚙️ Settings command (Admin only)
        this.addCommand({
            command: 'settings',
            description: '⚙️ Show bot settings',
            adminOnly: true,
            handler: async (msg) => {
                const response = `⚙️ **Bot Settings**\n\n` +
                    `🤖 Bot Token: \`${this.config.botToken.substring(0, 10)}...\`\n` +
                    `💬 Chat ID: \`${this.config.chatId}\`\n` +
                    `👥 Admin Users: **${this.config.adminUsers.length}**\n` +
                    `🔔 Notifications: **${this.config.enableNotifications ? 'Enabled' : 'Disabled'}**\n` +
                    `⌨️ Commands: **${this.config.enableCommands ? 'Enabled' : 'Disabled'}**\n` +
                    `🌐 RPC: \`${this.config.rpcUrl}\``;
                
                await this.sendMessage(response, { parse_mode: 'Markdown' });
            }
        });

        // 🛑 Stop command (Admin only)
        this.addCommand({
            command: 'stop',
            description: '🛑 Emergency stop trading',
            adminOnly: true,
            handler: async (msg) => {
                await this.sendMessage('🛑 **EMERGENCY STOP ACTIVATED**\n\nTrading has been halted.');
                this.emit('emergencyStop', { triggeredBy: msg.from?.username || 'Unknown' });
            }
        });

        // ▶️ Start command (Admin only)
        this.addCommand({
            command: 'start',
            description: '▶️ Start/resume trading',
            adminOnly: true,
            handler: async (msg) => {
                await this.sendMessage('▶️ **TRADING RESUMED**\n\nBot is now active.');
                this.emit('tradingResumed', { triggeredBy: msg.from?.username || 'Unknown' });
            }
        });

        // 📱 Help command
        this.addCommand({
            command: 'help',
            description: '📱 Show available commands',
            adminOnly: false,
            handler: async (msg) => {
                const isAdmin = this.isAdminUser(msg.from?.id?.toString() || '');
                let response = `📱 **Available Commands**\n\n`;
                
                for (const [cmd, info] of this.commands.entries()) {
                    if (!info.adminOnly || isAdmin) {
                        response += `/${cmd} - ${info.description}\n`;
                    }
                }
                
                if (isAdmin) {
                    response += `\n👑 **Admin Commands Available**`;
                } else {
                    response += `\n💡 Contact admin for additional commands`;
                }
                
                await this.sendMessage(response, { parse_mode: 'Markdown' });
            }
        });

        // Register all commands with bot
        this.registerBotCommands();
    }

    private addCommand(command: WalletCommand): void {
        this.commands.set(command.command, command);
    }

    private registerBotCommands(): void {
        for (const [command, info] of this.commands.entries()) {
            this.bot.onText(new RegExp(`/${command}(?:\\s+(.+))?`), async (msg, match) => {
                const userId = msg.from?.id?.toString() || '';
                
                // Check admin permissions
                if (info.adminOnly && !this.isAdminUser(userId)) {
                    await this.sendMessage('❌ This command requires admin permissions.');
                    return;
                }

                try {
                    await info.handler(msg, match);
                } catch (error) {
                    console.error(`❌ Command ${command} failed:`, error);
                    await this.sendMessage(`❌ Command failed: ${error.message}`);
                }
            });
        }

        console.log(`📱 Registered ${this.commands.size} Telegram commands`);
    }

    private isAdminUser(userId: string): boolean {
        return this.config.adminUsers.includes(userId);
    }

    private async getWalletBalance(): Promise<number> {
        try {
            const balance = await this.connection.getBalance(this.wallet.publicKey);
            return balance / 1000000000; // Convert lamports to SOL
        } catch (error) {
            console.error('❌ Failed to get balance:', error);
            return 0;
        }
    }

    private async getWalletStats(): Promise<WalletStats> {
        const balance = await this.getWalletBalance();
        
        // Mock stats - in production, get from database/tracking system
        return {
            balance,
            totalTrades: 0,
            totalProfit: 0,
            lastTransactionTime: 0,
            walletAddress: this.wallet.publicKey.toBase58()
        };
    }

    private async getTransactionHistory(limit: number = 10): Promise<any[]> {
        try {
            const signatures = await this.connection.getSignaturesForAddress(
                this.wallet.publicKey,
                { limit }
            );

            return signatures.map(sig => ({
                signature: sig.signature,
                blockTime: sig.blockTime,
                amount: 0, // Would need to parse transaction for actual amount
                type: 'unknown'
            }));
        } catch (error) {
            console.error('❌ Failed to get transaction history:', error);
            return [];
        }
    }

    /**
     * 📤 Send message to configured chat
     */
    async sendMessage(text: string, options: any = {}): Promise<void> {
        try {
            await this.bot.sendMessage(this.config.chatId, text, options);
        } catch (error) {
            console.error('❌ Failed to send Telegram message:', error);
        }
    }

    /**
     * 🔔 Send trading notification
     */
    async sendTradingNotification(type: 'buy' | 'sell' | 'profit' | 'loss', data: any): Promise<void> {
        if (!this.config.enableNotifications) return;

        let message = '';
        let emoji = '';

        switch (type) {
            case 'buy':
                emoji = '💰';
                message = `${emoji} **BUY EXECUTED**\n\n` +
                    `🎯 Token: \`${data.tokenAddress}\`\n` +
                    `💵 Amount: **${data.amount} SOL**\n` +
                    `💲 Price: **${data.price}**\n` +
                    `⏰ Time: ${new Date().toLocaleString()}`;
                break;

            case 'sell':
                emoji = '📈';
                message = `${emoji} **SELL EXECUTED**\n\n` +
                    `🎯 Token: \`${data.tokenAddress}\`\n` +
                    `💵 Amount: **${data.amount} SOL**\n` +
                    `💲 Price: **${data.price}**\n` +
                    `💰 Profit: **${data.profit >= 0 ? '+' : ''}${data.profit.toFixed(4)} SOL**\n` +
                    `⏰ Time: ${new Date().toLocaleString()}`;
                break;

            case 'profit':
                emoji = '🎉';
                message = `${emoji} **PROFIT TARGET HIT**\n\n` +
                    `💰 Profit: **+${data.profit.toFixed(4)} SOL**\n` +
                    `📊 Total Profit: **+${data.totalProfit.toFixed(4)} SOL**\n` +
                    `⏰ Time: ${new Date().toLocaleString()}`;
                break;

            case 'loss':
                emoji = '⚠️';
                message = `${emoji} **STOP LOSS TRIGGERED**\n\n` +
                    `💸 Loss: **${data.loss.toFixed(4)} SOL**\n` +
                    `📊 Total P&L: **${data.totalProfit >= 0 ? '+' : ''}${data.totalProfit.toFixed(4)} SOL**\n` +
                    `⏰ Time: ${new Date().toLocaleString()}`;
                break;
        }

        await this.sendMessage(message, { parse_mode: 'Markdown' });
    }

    /**
     * 📊 Send status update
     */
    async sendStatusUpdate(stats: any): Promise<void> {
        if (!this.config.enableNotifications) return;

        const message = `📊 **Status Update**\n\n` +
            `⚡ Status: **${stats.isRunning ? 'Running' : 'Stopped'}**\n` +
            `💰 Balance: **${stats.balance?.toFixed(4) || '0.0000'} SOL**\n` +
            `📈 Total Trades: **${stats.totalTrades || 0}**\n` +
            `💵 Total Profit: **${stats.totalProfit >= 0 ? '+' : ''}${(stats.totalProfit || 0).toFixed(4)} SOL**\n` +
            `🔄 Success Rate: **${((stats.successRate || 0) * 100).toFixed(1)}%**\n` +
            `⏰ Uptime: **${Math.floor((stats.uptime || 0) / 60000)} minutes**`;

        await this.sendMessage(message, { parse_mode: 'Markdown' });
    }

    /**
     * 🚨 Send alert
     */
    async sendAlert(title: string, message: string, priority: 'low' | 'medium' | 'high' | 'critical' = 'medium'): Promise<void> {
        const emoji = {
            low: '💡',
            medium: '⚠️',
            high: '🚨',
            critical: '🔴'
        };

        const alertMessage = `${emoji[priority]} **${title}**\n\n${message}\n\n⏰ ${new Date().toLocaleString()}`;
        
        await this.sendMessage(alertMessage, { parse_mode: 'Markdown' });
    }

    /**
     * ⚙️ Update configuration
     */
    updateConfig(newConfig: Partial<TelegramWalletConfig>): void {
        this.config = { ...this.config, ...newConfig };
        console.log('⚙️ Telegram wallet configuration updated');
    }

    /**
     * 📱 Get bot info
     */
    async getBotInfo(): Promise<any> {
        try {
            return await this.bot.getMe();
        } catch (error) {
            console.error('❌ Failed to get bot info:', error);
            return null;
        }
    }

    /**
     * 🛑 Stop bot
     */
    stop(): void {
        this.bot.stopPolling();
        console.log('📱 Telegram bot stopped');
    }

    /**
     * 📊 Get usage statistics
     */
    getUsageStats(): {
        totalCommands: number;
        enabledFeatures: string[];
        adminUsers: number;
    } {
        return {
            totalCommands: this.commands.size,
            enabledFeatures: [
                this.config.enableNotifications ? 'Notifications' : null,
                this.config.enableCommands ? 'Commands' : null
            ].filter(Boolean) as string[],
            adminUsers: this.config.adminUsers.length
        };
    }
}

export default TelegramWalletManager;
