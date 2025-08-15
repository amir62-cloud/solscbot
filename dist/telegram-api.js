"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelegramBotHandler = void 0;
const bot_manager_1 = require("./bot-manager");
class TelegramBotHandler {
    constructor() {
        this.botManager = null;
        this.walletManager = null;
        this.commands = new Map();
        this.registerCommands();
    }
    /**
     * 🔑 Set wallet manager for multi-user operations
     */
    setWalletManager(walletManager) {
        this.walletManager = walletManager;
    }
    /**
     * 🤖 Set bot manager for bot operations
     */
    setBotManager(botManager) {
        this.botManager = botManager;
    }
    /**
     * 🚀 Start telegram bot (optional implementation)
     */
    async start() {
        try {
            console.log('📱 Telegram bot handler ready');
            // اینجا می‌توانید polling یا webhook را راه‌اندازی کنید
        }
        catch (error) {
            console.error('❌ Failed to start telegram bot:', error);
            throw error;
        }
    }
    registerCommands() {
        const commands = [
            {
                command: '/start',
                description: 'Initialize the trading bot',
                handler: this.handleStart.bind(this)
            },
            {
                command: '/status',
                description: 'Get bot status and statistics',
                handler: this.handleStatus.bind(this)
            },
            {
                command: '/buy',
                description: 'Buy a token - /buy <token_address> [amount]',
                handler: this.handleBuy.bind(this)
            },
            {
                command: '/sell',
                description: 'Sell a token - /sell <token_address> [percentage]',
                handler: this.handleSell.bind(this)
            },
            {
                command: '/sellall',
                description: 'Sell all positions',
                handler: this.handleSellAll.bind(this)
            },
            {
                command: '/monitor',
                description: 'Start monitoring - /monitor <token_address> [profit%] [stop%]',
                handler: this.handleMonitor.bind(this)
            },
            {
                command: '/stopmonitor',
                description: 'Stop monitoring - /stopmonitor <token_address>',
                handler: this.handleStopMonitor.bind(this)
            },
            {
                command: '/positions',
                description: 'Show active positions',
                handler: this.handlePositions.bind(this)
            },
            {
                command: '/balance',
                description: 'Show wallet balance',
                handler: this.handleBalance.bind(this)
            },
            {
                command: '/config',
                description: 'Show current configuration',
                handler: this.handleConfig.bind(this)
            },
            {
                command: '/setconfig',
                description: 'Update configuration - /setconfig <key> <value>',
                handler: this.handleSetConfig.bind(this)
            },
            {
                command: '/emergency',
                description: 'Emergency stop all operations',
                handler: this.handleEmergency.bind(this)
            },
            {
                command: '/help',
                description: 'Show all available commands',
                handler: this.handleHelp.bind(this)
            },
            {
                command: '/timedbuy',
                description: '🕒 Buy token with auto-sell timer',
                handler: this.handleTimedBuy.bind(this)
            },
            {
                command: '/orders',
                description: '📋 Show scheduled orders',
                handler: this.handleOrders.bind(this)
            },
            {
                command: '/cancelorder',
                description: '🚫 Cancel scheduled order',
                handler: this.handleCancelOrder.bind(this)
            },
            {
                command: '/schedulerstats',
                description: '📊 Show scheduler statistics',
                handler: this.handleSchedulerStats.bind(this)
            },
            {
                command: '/cleanup',
                description: '🧹 Clean invalid positions and stop orphaned monitoring',
                handler: this.handleCleanup.bind(this)
            },
            {
                command: '/rpcstatus',
                description: '🔗 Show RPC connection status',
                handler: this.handleRPCStatus.bind(this)
            },
            {
                command: '/rpcendpoints',
                description: '📡 Manage RPC endpoints',
                handler: this.handleRPCEndpoints.bind(this)
            },
            {
                command: '/addrpc',
                description: '➕ Add new RPC endpoint',
                handler: this.handleAddRPC.bind(this)
            },
            {
                command: '/removerpc',
                description: '➖ Remove RPC endpoint',
                handler: this.handleRemoveRPC.bind(this)
            },
            {
                command: '/reconnectrpc',
                description: '🔄 Manual RPC reconnection',
                handler: this.handleReconnectRPC.bind(this)
            },
            // 🔑 Wallet Management Commands
            {
                command: '/createwallet',
                description: '🔑 Create new wallet',
                handler: this.handleCreateWallet.bind(this)
            },
            {
                command: '/importwallet',
                description: '📥 Import existing wallet',
                handler: this.handleImportWallet.bind(this)
            },
            {
                command: '/walletinfo',
                description: '📋 Get wallet information',
                handler: this.handleWalletInfo.bind(this)
            },
            {
                command: '/switchwallet',
                description: '🔄 Switch active wallet',
                handler: this.handleSwitchWallet.bind(this)
            },
            {
                command: '/listwallets',
                description: '📜 List all wallets',
                handler: this.handleListWallets.bind(this)
            },
            {
                command: '/deletewallet',
                description: '🗑️ Delete wallet',
                handler: this.handleDeleteWallet.bind(this)
            },
            // 🚀 Concurrent Trading Commands
            {
                command: '/concurrentbuy',
                description: '🚀 Concurrent buy token',
                handler: this.handleConcurrentBuy.bind(this)
            },
            {
                command: '/concurrentstats',
                description: '📊 Concurrent trading stats',
                handler: this.handleConcurrentStats.bind(this)
            },
            {
                command: '/activetrades',
                description: '📋 Active concurrent trades',
                handler: this.handleActiveTrades.bind(this)
            },
            {
                command: '/canceltrade',
                description: '❌ Cancel concurrent trade',
                handler: this.handleCancelTrade.bind(this)
            },
            {
                command: '/startconcurrent',
                description: '🟢 Start concurrent trading',
                handler: this.handleStartConcurrent.bind(this)
            },
            {
                command: '/stopconcurrent',
                description: '🔴 Stop concurrent trading',
                handler: this.handleStopConcurrent.bind(this)
            }
        ];
        commands.forEach(cmd => this.commands.set(cmd.command, cmd));
    }
    async handleStart(args) {
        if (this.botManager) {
            return '🤖 Bot is already initialized!';
        }
        try {
            // Default configuration - should be customized
            const defaultConfig = {
                rpcUrl: process.env.RPC_URL || 'https://api.mainnet-beta.solana.com',
                walletPrivateKey: process.env.WALLET_PRIVATE_KEY || '',
                profitTarget: 50, // 50%
                stopLoss: -20, // -20%
                buyAmount: 0.1, // 0.1 SOL
                slippage: 5, // 5%
                maxRetries: 3,
                retryDelay: 1000,
                monitoringEnabled: true,
                ataReclaimEnabled: true
            };
            const result = await this.initializeBot(defaultConfig);
            return result;
        }
        catch (error) {
            return `❌ Failed to start bot: ${error instanceof Error ? error.message : 'Unknown error'}`;
        }
    }
    async handleStatus(args) {
        return await this.getStatus();
    }
    async handleBuy(args) {
        if (args.length < 1) {
            return '❌ Usage: /buy <token_address> [amount]';
        }
        const tokenAddress = args[0];
        const amount = args[1] ? parseFloat(args[1]) : undefined;
        return await this.buyToken(tokenAddress, amount);
    }
    async handleSell(args) {
        if (args.length < 1) {
            return '❌ Usage: /sell <token_address> [percentage]';
        }
        const tokenAddress = args[0];
        const percentage = args[1] ? parseFloat(args[1]) : undefined;
        return await this.sellToken(tokenAddress, percentage);
    }
    async handleSellAll(args) {
        return await this.sellAll();
    }
    async handleMonitor(args) {
        if (args.length < 1) {
            return '❌ Usage: /monitor <token_address> [profit%] [stop%]';
        }
        const tokenAddress = args[0];
        const profitTarget = args[1] ? parseFloat(args[1]) : undefined;
        const stopLoss = args[2] ? parseFloat(args[2]) : undefined;
        return await this.startMonitoring(tokenAddress, profitTarget, stopLoss);
    }
    async handleStopMonitor(args) {
        if (args.length < 1) {
            return '❌ Usage: /stopmonitor <token_address>';
        }
        const tokenAddress = args[0];
        return await this.stopMonitoring(tokenAddress);
    }
    async handlePositions(args) {
        return await this.getPositions();
    }
    async handleBalance(args) {
        return await this.getBalance();
    }
    async handleConfig(args) {
        return await this.getConfig();
    }
    async handleSetConfig(args) {
        if (args.length < 2) {
            return '❌ Usage: /setconfig <key> <value>\nAvailable keys: profitTarget, stopLoss, buyAmount, slippage, priorityFee, maxRetries';
        }
        const key = args[0];
        const value = args[1];
        const configUpdate = {};
        switch (key) {
            case 'profitTarget':
            case 'stopLoss':
            case 'buyAmount':
            case 'slippage':
            case 'priorityFee':
            case 'maxRetries':
            case 'retryDelay':
                configUpdate[key] = parseFloat(value);
                break;
            case 'monitoringEnabled':
            case 'ataReclaimEnabled':
                configUpdate[key] = value.toLowerCase() === 'true';
                break;
            default:
                return `❌ Unknown configuration key: ${key}`;
        }
        return await this.updateConfig(configUpdate);
    }
    async handleEmergency(args) {
        return await this.emergencyStop();
    }
    async handleHelp(args) {
        let helpText = '🤖 *Pumpfun Sniper Bot Commands*\n\n';
        helpText += '🏠 *اصلی:*\n';
        helpText += '/start - راه‌اندازی ربات\n';
        helpText += '/status - وضعیت ربات\n';
        helpText += '/help - راهنما\n\n';
        helpText += '💰 *معاملات:*\n';
        helpText += '/buy <token> <amount> - خرید توکن\n';
        helpText += '/sell <token> <percent> - فروش توکن\n';
        helpText += '/sellall - فروش همه\n\n';
        helpText += '� *زمان‌بندی سفارشات:*\n';
        helpText += '/timedbuy <token> <amount> <seconds> - خرید با تایمر فروش\n';
        helpText += '/orders - مشاهده سفارشات فعال\n';
        helpText += '/cancelorder <id> - لغو سفارش\n';
        helpText += '/schedulerstats - آمار زمان‌بندی\n\n';
        helpText += '📊 *نظارت:*\n';
        helpText += '/monitor <token> - شروع نظارت\n';
        helpText += '/stopmonitor <token> - توقف نظارت\n';
        helpText += '/positions - موقعیت‌های فعال\n\n';
        helpText += '💳 *کیف پول:*\n';
        helpText += '/balance - موجودی\n';
        helpText += '/config - تنظیمات\n';
        helpText += '/emergency - توقف اضطراری\n\n';
        helpText += '🔗 *مدیریت RPC:*\n';
        helpText += '/rpcstatus - وضعیت اتصال RPC\n';
        helpText += '/rpcendpoints - لیست endpoint ها\n';
        helpText += '/addrpc <name> <url> <priority> - اضافه کردن RPC\n';
        helpText += '/removerpc <name> - حذف RPC endpoint\n';
        helpText += '/reconnectrpc - اتصال مجدد دستی\n\n';
        helpText += '🧹 *نگهداری سیستم:*\n';
        helpText += '/cleanup - پاکسازی position های غیرمعتبر\n\n';
        helpText += '💡 *مثال زمان‌بندی:*\n';
        helpText += '`/timedbuy ABC123... 0.1 300 25 15`\n';
        helpText += '• خرید 0.1 SOL از توکن ABC\n';
        helpText += '• فروش خودکار بعد از 300 ثانیه\n';
        helpText += '• سود هدف: 25%, حد ضرر: 15%\n';
        return helpText;
    }
    // TelegramBotAPI implementation
    async initializeBot(config) {
        try {
            this.botManager = new bot_manager_1.BotManager(config);
            const success = await this.botManager.initialize();
            if (success) {
                return '✅ Bot initialized successfully!\n🚀 Ready for trading operations.';
            }
            else {
                return '❌ Failed to initialize bot. Please check your configuration.';
            }
        }
        catch (error) {
            return `❌ Initialization error: ${error instanceof Error ? error.message : 'Unknown error'}`;
        }
    }
    async getStatus() {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        try {
            const status = await this.botManager.getStatus();
            let statusText = '📊 *Bot Status*\n\n';
            statusText += `🟢 Running: ${status.isRunning ? 'Yes' : 'No'}\n`;
            statusText += `📈 Active Positions: ${status.activePositions}\n`;
            statusText += `📊 Total Trades: ${status.totalTrades}\n`;
            statusText += `💰 Total Profit: ${status.totalProfit.toFixed(4)} SOL\n`;
            statusText += `💳 Wallet Balance: ${status.walletBalance.toFixed(4)} SOL\n`;
            statusText += `👁️ Monitoring: ${status.monitoringActive ? 'Active' : 'Inactive'}\n`;
            return statusText;
        }
        catch (error) {
            return `❌ Error getting status: ${error instanceof Error ? error.message : 'Unknown error'}`;
        }
    }
    async shutdown() {
        if (!this.botManager) {
            return '❌ Bot not initialized.';
        }
        try {
            await this.botManager.shutdown();
            this.botManager = null;
            return '✅ Bot shutdown successfully.';
        }
        catch (error) {
            return `❌ Shutdown error: ${error instanceof Error ? error.message : 'Unknown error'}`;
        }
    }
    async emergencyStop() {
        if (!this.botManager) {
            return '❌ Bot not initialized.';
        }
        try {
            await this.botManager.emergencyStop();
            return '🛑 Emergency stop executed!\n⚠️ All operations have been halted.';
        }
        catch (error) {
            return `❌ Emergency stop failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
        }
    }
    async buyToken(tokenAddress, amount) {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        try {
            const result = await this.botManager.buyToken(tokenAddress, amount);
            if (result.success) {
                let message = `✅ *Buy Order Executed*\n\n`;
                message += `🪙 Token: \`${tokenAddress}\`\n`;
                message += `💰 Amount: ${result.amount} SOL\n`;
                message += `📝 Signature: \`${result.signature}\`\n`;
                if (result.price) {
                    message += `💎 Tokens Received: ${result.price}\n`;
                }
                return message;
            }
            else {
                return `❌ Buy failed: ${result.error}`;
            }
        }
        catch (error) {
            return `❌ Buy error: ${error instanceof Error ? error.message : 'Unknown error'}`;
        }
    }
    async sellToken(tokenAddress, percentage = 100) {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        try {
            const result = await this.botManager.sellToken(tokenAddress, percentage);
            if (result.success) {
                let message = `✅ *Sell Order Executed*\n\n`;
                message += `🪙 Token: \`${tokenAddress}\`\n`;
                message += `📊 Percentage: ${percentage}%\n`;
                message += `💰 SOL Received: ${result.amount} SOL\n`;
                message += `📝 Signature: \`${result.signature}\`\n`;
                if (result.profit !== undefined) {
                    const profitEmoji = result.profit >= 0 ? '📈' : '📉';
                    message += `${profitEmoji} Profit/Loss: ${result.profit.toFixed(4)} SOL\n`;
                }
                return message;
            }
            else {
                return `❌ Sell failed: ${result.error}`;
            }
        }
        catch (error) {
            return `❌ Sell error: ${error instanceof Error ? error.message : 'Unknown error'}`;
        }
    }
    async sellAll() {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        try {
            const results = await this.botManager.sellAllPositions();
            if (results.length === 0) {
                return '📭 No active positions to sell.';
            }
            let message = `🏁 *Sell All Positions*\n\n`;
            let totalProfit = 0;
            let successCount = 0;
            for (const result of results) {
                if (result.success) {
                    successCount++;
                    if (result.profit)
                        totalProfit += result.profit;
                    message += `✅ ${result.tokenAddress?.slice(0, 8)}... - ${result.amount} SOL\n`;
                }
                else {
                    message += `❌ ${result.tokenAddress?.slice(0, 8)}... - ${result.error}\n`;
                }
            }
            message += `\n📊 Summary: ${successCount}/${results.length} successful\n`;
            message += `💰 Total Profit: ${totalProfit.toFixed(4)} SOL\n`;
            return message;
        }
        catch (error) {
            return `❌ Sell all error: ${error instanceof Error ? error.message : 'Unknown error'}`;
        }
    }
    async startMonitoring(tokenAddress, profitTarget, stopLoss) {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        try {
            const success = await this.botManager.startMonitoring(tokenAddress, profitTarget, stopLoss);
            if (success) {
                let message = `👁️ *Monitoring Started*\n\n`;
                message += `🪙 Token: \`${tokenAddress}\`\n`;
                if (profitTarget)
                    message += `📈 Profit Target: ${profitTarget}%\n`;
                if (stopLoss)
                    message += `📉 Stop Loss: ${stopLoss}%\n`;
                message += `\n🔄 Real-time monitoring is now active!`;
                return message;
            }
            else {
                return `❌ Failed to start monitoring for ${tokenAddress}`;
            }
        }
        catch (error) {
            return `❌ Monitoring error: ${error instanceof Error ? error.message : 'Unknown error'}`;
        }
    }
    async stopMonitoring(tokenAddress) {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        try {
            const success = this.botManager.stopMonitoring(tokenAddress);
            if (success) {
                return `⏹️ Monitoring stopped for \`${tokenAddress}\``;
            }
            else {
                return `❌ Failed to stop monitoring for ${tokenAddress}`;
            }
        }
        catch (error) {
            return `❌ Stop monitoring error: ${error instanceof Error ? error.message : 'Unknown error'}`;
        }
    }
    async getPositions() {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        try {
            const positions = this.botManager.getActivePositions();
            if (positions.length === 0) {
                return '📭 No active positions.';
            }
            let message = `📊 *Active Positions (${positions.length})*\n\n`;
            for (const { tokenAddress, position } of positions) {
                message += `🪙 \`${tokenAddress.slice(0, 8)}...\`\n`;
                message += `💰 Buy Amount: ${position.amount} SOL\n`;
                message += `⏰ Time: ${new Date(position.timestamp).toLocaleString()}\n`;
                message += `📝 Signature: \`${position.buySignature.slice(0, 16)}...\`\n\n`;
            }
            return message;
        }
        catch (error) {
            return `❌ Positions error: ${error instanceof Error ? error.message : 'Unknown error'}`;
        }
    }
    async updateConfig(config) {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        try {
            this.botManager.updateConfig(config);
            let message = `⚙️ *Configuration Updated*\n\n`;
            for (const [key, value] of Object.entries(config)) {
                message += `${key}: ${value}\n`;
            }
            return message;
        }
        catch (error) {
            return `❌ Config update error: ${error instanceof Error ? error.message : 'Unknown error'}`;
        }
    }
    async getConfig() {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        try {
            const config = this.botManager.getConfig();
            let message = `⚙️ *Current Configuration*\n\n`;
            message += `🎯 Profit Target: ${config.profitTarget}%\n`;
            message += `🛑 Stop Loss: ${config.stopLoss}%\n`;
            message += `💰 Buy Amount: ${config.buyAmount} SOL\n`;
            message += `⚡ Slippage: ${config.slippage}%\n`;
            message += `� Priority Fee: ${config.priorityFee || 0.001} SOL\n`;
            message += `�🔄 Max Retries: ${config.maxRetries}\n`;
            message += `⏱️ Retry Delay: ${config.retryDelay}ms\n`;
            message += `👁️ Monitoring: ${config.monitoringEnabled ? 'Enabled' : 'Disabled'}\n`;
            message += `💎 ATA Reclaim: ${config.ataReclaimEnabled ? 'Enabled' : 'Disabled'}\n`;
            return message;
        }
        catch (error) {
            return `❌ Config error: ${error instanceof Error ? error.message : 'Unknown error'}`;
        }
    }
    async getBalance() {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        try {
            const balance = await this.botManager.getWalletBalance();
            return `💳 *Wallet Balance*\n\n💰 ${balance.toFixed(4)} SOL`;
        }
        catch (error) {
            return `❌ Balance error: ${error instanceof Error ? error.message : 'Unknown error'}`;
        }
    }
    async reclaimRent() {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        try {
            const success = await this.botManager.reclaimAllATARent();
            if (success) {
                return '✅ ATA rent reclaim completed successfully!';
            }
            else {
                return '❌ ATA rent reclaim failed or not enabled.';
            }
        }
        catch (error) {
            return `❌ Rent reclaim error: ${error instanceof Error ? error.message : 'Unknown error'}`;
        }
    }
    /**
     * 🕒 Handle timed buy command
     * Usage: /timedbuy <token_address> <amount> <timeout_seconds> [target_profit] [max_loss]
     */
    async handleTimedBuy(args) {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        if (args.length < 3) {
            return `❌ Usage: /timedbuy <token_address> <amount> <timeout_seconds> [target_profit%] [max_loss%]

📝 Example:
\`/timedbuy ABC123... 0.1 300 25 15\`

🔹 token_address: آدرس توکن
🔹 amount: مقدار SOL برای خرید  
🔹 timeout_seconds: زمان فروش اتوماتیک (ثانیه)
🔹 target_profit: سود هدف (درصد) - اختیاری
🔹 max_loss: حد ضرر (درصد) - اختیاری`;
        }
        try {
            const tokenAddress = args[0];
            const amount = parseFloat(args[1]);
            const timeoutSeconds = parseInt(args[2]);
            const targetProfit = args[3] ? parseFloat(args[3]) : undefined;
            const maxLoss = args[4] ? parseFloat(args[4]) : undefined;
            if (isNaN(amount) || amount <= 0) {
                return '❌ Invalid amount. Must be a positive number.';
            }
            if (isNaN(timeoutSeconds) || timeoutSeconds <= 0) {
                return '❌ Invalid timeout. Must be a positive number in seconds.';
            }
            if (timeoutSeconds > 3600) {
                return '❌ Maximum timeout is 3600 seconds (1 hour).';
            }
            const result = await this.botManager.scheduleTimedBuy({
                tokenAddress,
                buyAmount: amount,
                sellTimeoutSeconds: timeoutSeconds,
                targetProfit,
                maxLossPercent: maxLoss
            });
            if (result.success) {
                const minutes = Math.floor(timeoutSeconds / 60);
                const seconds = timeoutSeconds % 60;
                const timeStr = minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
                return `✅ *سفارش زمان‌بندی شده ایجاد شد!*

🪙 *توکن:* \`${tokenAddress.slice(0, 8)}...\`
💰 *مقدار خرید:* ${amount} SOL
⏰ *زمان فروش:* ${timeStr}
🎯 *سود هدف:* ${targetProfit || 20}%
🛑 *حد ضرر:* ${maxLoss || 10}%

🆔 *Order ID:* \`${result.orderId}\`

از /orders برای مشاهده سفارشات استفاده کنید.`;
            }
            else {
                return `❌ خطا در ایجاد سفارش: ${result.error}`;
            }
        }
        catch (error) {
            return `❌ خطا: ${error.message}`;
        }
    }
    /**
     * 📋 Handle orders command
     */
    async handleOrders(args) {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        try {
            const activeOrders = this.botManager.getScheduledOrders();
            if (activeOrders.length === 0) {
                return '📭 *هیچ سفارش فعالی موجود نیست*\n\nاز /timedbuy برای ایجاد سفارش زمان‌بندی استفاده کنید.';
            }
            let message = `📋 *سفارشات فعال (${activeOrders.length})*\n\n`;
            activeOrders.forEach((order, index) => {
                const timeLeft = Math.max(0, order.scheduledSellTime.getTime() - Date.now());
                const minutesLeft = Math.floor(timeLeft / 60000);
                const secondsLeft = Math.floor((timeLeft % 60000) / 1000);
                const timeLeftStr = timeLeft > 0 ? `${minutesLeft}m ${secondsLeft}s` : 'منقضی شده';
                message += `${index + 1}. 🪙 \`${order.tokenAddress.slice(0, 8)}...\`
💰 قیمت خرید: ${order.buyPrice.toFixed(6)}
🎯 سود هدف: ${order.targetProfit}%
🛑 حد ضرر: ${order.maxLossPercent}%
⏰ زمان باقی: ${timeLeftStr}
🆔 \`${order.id}\`

`;
            });
            message += `از /cancelorder <order_id> برای لغو استفاده کنید.`;
            return message;
        }
        catch (error) {
            return `❌ خطا در دریافت سفارشات: ${error.message}`;
        }
    }
    /**
     * 🚫 Handle cancel order command
     */
    async handleCancelOrder(args) {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        if (args.length < 1) {
            return '❌ Usage: /cancelorder <order_id>\n\nاز /orders برای مشاهده سفارشات فعال استفاده کنید.';
        }
        try {
            const orderId = args[0];
            const cancelled = this.botManager.cancelScheduledOrder(orderId);
            if (cancelled) {
                return `✅ سفارش \`${orderId}\` با موفقیت لغو شد.`;
            }
            else {
                return `❌ سفارش \`${orderId}\` یافت نشد یا قابل لغو نیست.`;
            }
        }
        catch (error) {
            return `❌ خطا در لغو سفارش: ${error.message}`;
        }
    }
    /**
     * 📊 Handle scheduler stats command
     */
    async handleSchedulerStats(args) {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        try {
            const stats = this.botManager.getSchedulerStats();
            return `📊 *آمار سیستم زمان‌بندی*

🔄 *سفارشات فعال:* ${stats.activeOrders}
✅ *سفارشات موفق:* ${stats.successfulOrders}
❌ *سفارشات ناموفق:* ${stats.failedOrders}

💹 *کل سود:* +${stats.totalProfit.toFixed(2)}%
📉 *کل ضرر:* -${stats.totalLoss.toFixed(2)}%

💡 نرخ موفقیت: ${stats.successfulOrders + stats.failedOrders > 0 ?
                ((stats.successfulOrders / (stats.successfulOrders + stats.failedOrders)) * 100).toFixed(1) : 0}%`;
        }
        catch (error) {
            return `❌ خطا در دریافت آمار: ${error.message}`;
        }
    }
    /**
     * 🔗 Handle RPC status command
     */
    async handleRPCStatus(args) {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        try {
            const status = this.botManager.getRPCStatus();
            const uptime = Math.floor(status.uptime / 1000); // Convert to seconds
            const hours = Math.floor(uptime / 3600);
            const minutes = Math.floor((uptime % 3600) / 60);
            const seconds = uptime % 60;
            const uptimeStr = `${hours}h ${minutes}m ${seconds}s`;
            return `🔗 *وضعیت اتصال RPC*

${status.isConnected ? '🟢' : '🔴'} *وضعیت:* ${status.isConnected ? 'متصل' : 'قطع'}
${status.currentEndpoint ? `📡 *Endpoint فعلی:* ${status.currentEndpoint.name}` : ''}
🔄 *تعداد تلاش مجدد:* ${status.totalRetries}/10
⏰ *مدت زمان فعالیت:* ${uptimeStr}
📅 *زمان شروع:* ${status.startTime.toLocaleString()}

${status.lastError ? `❌ *آخرین خطا:* ${status.lastError}` : ''}

از /rpcendpoints برای مدیریت endpoint ها استفاده کنید.`;
        }
        catch (error) {
            return `❌ خطا در دریافت وضعیت RPC: ${error.message}`;
        }
    }
    /**
     * 📡 Handle RPC endpoints command
     */
    async handleRPCEndpoints(args) {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        try {
            const endpoints = this.botManager.getRPCEndpoints();
            if (endpoints.length === 0) {
                return '📭 *هیچ RPC endpoint موجود نیست*';
            }
            let message = `📡 *لیست RPC Endpoints (${endpoints.length})*\n\n`;
            endpoints.forEach((endpoint, index) => {
                const status = endpoint.isActive ? '🟢' : '🔴';
                const priority = endpoint.priority;
                const responseTime = endpoint.responseTime ? `${endpoint.responseTime}ms` : 'نامشخص';
                const errors = endpoint.errorCount;
                const lastCheck = endpoint.lastChecked ?
                    endpoint.lastChecked.toLocaleTimeString() : 'هرگز';
                message += `${index + 1}. ${status} *${endpoint.name}*
🏆 اولویت: ${priority}
⚡ زمان پاسخ: ${responseTime}
❌ تعداد خطا: ${errors}
🕐 آخرین بررسی: ${lastCheck}
🔗 \`${endpoint.url.substring(0, 50)}...\`

`;
            });
            message += `📝 *دستورات مدیریت:*
/addrpc <name> <url> <priority> - اضافه کردن endpoint
/removerpc <name> - حذف endpoint
/reconnectrpc - اتصال مجدد دستی`;
            return message;
        }
        catch (error) {
            return `❌ خطا در دریافت endpoints: ${error.message}`;
        }
    }
    /**
     * ➕ Handle add RPC endpoint command
     */
    async handleAddRPC(args) {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        if (args.length < 3) {
            return `❌ Usage: /addrpc <name> <url> <priority>

📝 Example:
\`/addrpc "My RPC" "https://my-rpc.com" 1\`

🔹 name: نام endpoint
🔹 url: آدرس RPC  
🔹 priority: اولویت (1 = بالاترین)`;
        }
        try {
            const name = args[0];
            const url = args[1];
            const priority = parseInt(args[2]);
            if (isNaN(priority) || priority < 1) {
                return '❌ اولویت باید عدد مثبت باشد';
            }
            this.botManager.addRPCEndpoint(name, url, priority);
            return `✅ *RPC Endpoint اضافه شد!*

📡 *نام:* ${name}
🔗 *URL:* \`${url}\`
🏆 *اولویت:* ${priority}

از /rpcendpoints برای مشاهده لیست استفاده کنید.`;
        }
        catch (error) {
            return `❌ خطا در اضافه کردن endpoint: ${error.message}`;
        }
    }
    /**
     * ➖ Handle remove RPC endpoint command
     */
    async handleRemoveRPC(args) {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        if (args.length < 1) {
            return '❌ Usage: /removerpc <endpoint_name>\n\nاز /rpcendpoints برای مشاهده نام‌ها استفاده کنید.';
        }
        try {
            const name = args[0];
            const removed = this.botManager.removeRPCEndpoint(name);
            if (removed) {
                return `✅ RPC Endpoint \`${name}\` حذف شد.`;
            }
            else {
                return `❌ RPC Endpoint \`${name}\` یافت نشد.`;
            }
        }
        catch (error) {
            return `❌ خطا در حذف endpoint: ${error.message}`;
        }
    }
    /**
     * 🔄 Handle manual RPC reconnection command
     */
    async handleReconnectRPC(args) {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        try {
            const reconnecting = await this.botManager.manualRPCReconnect();
            if (reconnecting) {
                return `✅ *اتصال مجدد RPC موفق!*

🔗 اتصال به RPC برقرار شد
🎯 ربات آماده کار است

از /rpcstatus برای بررسی وضعیت استفاده کنید.`;
            }
            else {
                return `❌ *اتصال مجدد RPC ناموفق*

🔧 بررسی کنید:
• وضعیت اینترنت
• endpoint های موجود
• صحت URL ها

از /rpcendpoints برای مدیریت endpoint ها استفاده کنید.`;
            }
        }
        catch (error) {
            return `❌ خطا در اتصال مجدد: ${error.message}`;
        }
    }
    /**
     * 🧹 Handle cleanup command
     */
    async handleCleanup(args) {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        try {
            const cleanedCount = this.botManager.validateAndCleanPositions();
            if (cleanedCount === 0) {
                return `✅ *پاکسازی کامل*

🧹 هیچ position غیرقابل اعتماد یافت نشد
📊 تمام positions معتبر هستند
🔄 مانیتورینگ درست کار می‌کند

همه چیز مرتب است! 👌`;
            }
            else {
                return `✅ *پاکسازی انجام شد*

🧹 تعداد position های پاک شده: ${cleanedCount}
🛑 مانیتورینگ های مربوطه متوقف شد
🚫 سفارشات زمان‌بندی شده لغو شد

سیستم حالا تمیز و بهینه است! ✨`;
            }
        }
        catch (error) {
            return `❌ خطا در پاکسازی: ${error.message}`;
        }
    }
    // 🔑 ========== WALLET MANAGEMENT HANDLERS ==========
    /**
     * 🔑 Handle create wallet command
     */
    async handleCreateWallet(args) {
        if (!this.walletManager) {
            return '❌ Wallet manager not initialized';
        }
        const userId = parseInt(args[0]) || 0;
        if (!userId) {
            return '❌ Usage: /createwallet <user_id>';
        }
        try {
            const result = await this.walletManager.createWalletForUser(userId);
            return `✅ *کیف پول جدید ایجاد شد*

👤 User ID: ${userId}
🔑 Wallet ID: ${result.userId}
💼 Address: \`${result.publicKey}\`
📅 Created: ${result.createdAt}

⚠️ کلید خصوصی به صورت رمزگذاری شده ذخیره شد`;
        }
        catch (error) {
            return `❌ خطا در ایجاد کیف پول: ${error.message}`;
        }
    }
    /**
     * 📥 Handle import wallet command
     */
    async handleImportWallet(args) {
        if (!this.walletManager) {
            return '❌ Wallet manager not initialized';
        }
        if (args.length < 2) {
            return '❌ Usage: /importwallet <user_id> <private_key>';
        }
        const userId = parseInt(args[0]);
        const privateKey = args[1];
        if (!userId) {
            return '❌ Invalid user ID';
        }
        try {
            const result = await this.walletManager.importWalletForUser(userId, privateKey);
            return `✅ *کیف پول وارد شد*

👤 User ID: ${userId}
🔑 Wallet ID: ${result.userId}
💼 Address: \`${result.publicKey}\`
📅 Imported: ${result.createdAt}

⚠️ کلید خصوصی به صورت رمزگذاری شده ذخیره شد`;
        }
        catch (error) {
            return `❌ خطا در وارد کردن کیف پول: ${error.message}`;
        }
    }
    /**
     * 📋 Handle wallet info command
     */
    async handleWalletInfo(args) {
        if (!this.walletManager) {
            return '❌ Wallet manager not initialized';
        }
        const userId = parseInt(args[0]) || 0;
        if (!userId) {
            return '❌ Usage: /walletinfo <user_id>';
        }
        try {
            const wallet = this.walletManager.getUserWallet(userId);
            if (!wallet) {
                return `❌ کیف پولی برای این کاربر یافت نشد

از /createwallet ${userId} برای ایجاد استفاده کنید`;
            }
            return `💼 *اطلاعات کیف پول*

👤 User ID: ${userId}
🔑 Wallet ID: ${wallet.userId}
💼 Address: \`${wallet.publicKey}\`
📅 Created: ${wallet.createdAt}
🕐 Last Used: ${wallet.lastUsed}
⭐ Status: ${wallet.isActive ? 'فعال' : 'غیرفعال'}`;
        }
        catch (error) {
            return `❌ ${error.message}`;
        }
    }
    /**
     * 🔄 Handle switch wallet command (simplified)
     */
    async handleSwitchWallet(args) {
        return '🔄 Switch wallet functionality will be available in next version\n\nCurrently each user has one active wallet';
    }
    /**
     * 📜 Handle list wallets command (simplified)
     */
    async handleListWallets(args) {
        if (!this.walletManager) {
            return '❌ Wallet manager not initialized';
        }
        const userId = parseInt(args[0]) || 0;
        if (!userId) {
            return '❌ Usage: /listwallets <user_id>';
        }
        try {
            const wallet = this.walletManager.getUserWallet(userId);
            if (!wallet) {
                return `📜 *فهرست کیف پول‌ها*

👤 User ID: ${userId}
❌ هیچ کیف پولی یافت نشد

از /createwallet ${userId} برای ایجاد استفاده کنید`;
            }
            return `📜 *فهرست کیف پول‌ها*

👤 User ID: ${userId}

1. ⭐ \`${wallet.userId}\`
   💼 \`${wallet.publicKey}\`
   📅 ${wallet.createdAt}
   🕐 ${wallet.lastUsed}`;
        }
        catch (error) {
            return `❌ ${error.message}`;
        }
    }
    /**
     * 🗑️ Handle delete wallet command
     */
    async handleDeleteWallet(args) {
        if (!this.walletManager) {
            return '❌ Wallet manager not initialized';
        }
        const userId = parseInt(args[0]) || 0;
        if (!userId) {
            return '❌ Usage: /deletewallet <user_id>';
        }
        try {
            this.walletManager.deactivateWallet(userId);
            return `✅ *کیف پول غیرفعال شد*

👤 User ID: ${userId}
🗑️ Wallet deactivated

⚠️ کیف پول غیرفعال شد ولی داده‌ها حفظ شدند`;
        }
        catch (error) {
            return `❌ ${error.message}`;
        }
    }
    // 🚀 ========== CONCURRENT TRADING HANDLERS ==========
    /**
     * 🚀 Handle concurrent buy command
     */
    async handleConcurrentBuy(args) {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        if (!this.walletManager) {
            return '❌ Wallet manager not initialized';
        }
        if (args.length < 2) {
            return `❌ Usage: /concurrentbuy <user_id> <token_address> [amount] [profit_target] [stop_loss]

📖 Example:
/concurrentbuy 123456789 EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v 0.1 50 -20`;
        }
        const userId = parseInt(args[0]);
        const tokenAddress = args[1];
        const amount = args[2] ? parseFloat(args[2]) : undefined;
        const profitTarget = args[3] ? parseFloat(args[3]) : undefined;
        const stopLoss = args[4] ? parseFloat(args[4]) : undefined;
        if (!userId) {
            return '❌ Invalid user ID';
        }
        try {
            // دریافت کیف پول کاربر
            const userKeypair = this.walletManager.getUserKeypair(userId);
            if (!userKeypair) {
                return `❌ کیف پولی برای کاربر ${userId} یافت نشد

از /createwallet ${userId} برای ایجاد استفاده کنید`;
            }
            // اضافه کردن به صف معاملات موازی
            const tradeId = await this.botManager.concurrentBuyToken(tokenAddress, userKeypair, userId, amount, profitTarget, stopLoss);
            return `🚀 *معامله موازی ایجاد شد*

👤 User ID: ${userId}
🆔 Trade ID: \`${tradeId}\`
🎯 Token: \`${tokenAddress}\`
💰 Amount: ${amount || 'Default'} SOL
📈 Profit Target: ${profitTarget || 'Default'}%
📉 Stop Loss: ${stopLoss || 'Default'}%

معامله در صف قرار گرفت و به زودی اجرا می‌شود...`;
        }
        catch (error) {
            return `❌ خطا در ایجاد معامله موازی: ${error.message}`;
        }
    }
    /**
     * 📊 Handle concurrent stats command
     */
    async handleConcurrentStats(args) {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        try {
            const stats = this.botManager.getConcurrentTradingStats();
            if (!stats) {
                return '❌ Concurrent trading not initialized';
            }
            return `📊 *آمار معاملات موازی*

🚀 **معاملات کلی:**
• کل معاملات: ${stats.totalTrades}
• معاملات فعال: ${stats.activeTrades}
• موفق: ${stats.completedTrades}
• ناموفق: ${stats.failedTrades}

💰 **عملکرد:**
• کل سود: ${stats.totalProfit.toFixed(4)} SOL
• نرخ موفقیت: ${stats.successRate.toFixed(1)}%
• معاملات/دقیقه: ${stats.tradesPerMinute}
• میانگین زمان: ${stats.averageTradeTime.toFixed(1)}s

از /activetrades برای مشاهده معاملات فعال استفاده کنید`;
        }
        catch (error) {
            return `❌ خطا در دریافت آمار: ${error.message}`;
        }
    }
    /**
     * 📋 Handle active trades command
     */
    async handleActiveTrades(args) {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        try {
            const activeTrades = this.botManager.getConcurrentActiveTrades();
            if (activeTrades.length === 0) {
                return '📋 *معاملات فعال*\n\n❌ هیچ معامله فعالی یافت نشد';
            }
            let message = `📋 *معاملات فعال (${activeTrades.length})*\n\n`;
            activeTrades.forEach((trade, index) => {
                const elapsed = Math.floor((Date.now() - trade.startTime.getTime()) / 1000);
                message += `${index + 1}. **${trade.status.toUpperCase()}**\n`;
                message += `   🆔 \`${trade.id}\`\n`;
                message += `   👤 User: ${trade.userId}\n`;
                message += `   🎯 Token: \`${trade.tokenAddress.slice(0, 8)}...\`\n`;
                message += `   💰 Amount: ${trade.amount} SOL\n`;
                message += `   ⏱️ Elapsed: ${elapsed}s\n`;
                if (trade.buyPrice && trade.currentPrice) {
                    const change = ((trade.currentPrice - trade.buyPrice) / trade.buyPrice * 100);
                    message += `   📈 P&L: ${change > 0 ? '+' : ''}${change.toFixed(2)}%\n`;
                }
                message += '\n';
            });
            return message;
        }
        catch (error) {
            return `❌ خطا در دریافت معاملات فعال: ${error.message}`;
        }
    }
    /**
     * ❌ Handle cancel trade command
     */
    async handleCancelTrade(args) {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        if (args.length < 1) {
            return '❌ Usage: /canceltrade <trade_id>';
        }
        const tradeId = args[0];
        try {
            const success = this.botManager.cancelConcurrentTrade(tradeId);
            if (success) {
                return `✅ *معامله لغو شد*

🆔 Trade ID: \`${tradeId}\`

معامله با موفقیت لغو شد`;
            }
            else {
                return `❌ امکان لغو معامله وجود ندارد

🆔 Trade ID: \`${tradeId}\`

احتمالاً معامله در حال اجرا است یا قبلاً تکمیل شده`;
            }
        }
        catch (error) {
            return `❌ خطا در لغو معامله: ${error.message}`;
        }
    }
    /**
     * 🟢 Handle start concurrent trading command
     */
    async handleStartConcurrent(args) {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        try {
            this.botManager.startConcurrentTrading();
            return `🟢 *سیستم معاملات موازی فعال شد*

✅ حداکثر 25 معامله همزمان
✅ پردازش هر 3 ثانیه
✅ نظارت هر 5 ثانیه

از /concurrentbuy برای شروع معامله استفاده کنید`;
        }
        catch (error) {
            return `❌ خطا در شروع معاملات موازی: ${error.message}`;
        }
    }
    /**
     * 🔴 Handle stop concurrent trading command
     */
    async handleStopConcurrent(args) {
        if (!this.botManager) {
            return '❌ Bot not initialized. Use /start first.';
        }
        try {
            this.botManager.stopConcurrentTrading();
            return `🔴 *سیستم معاملات موازی متوقف شد*

❌ پردازش معاملات جدید متوقف شد
⚠️ معاملات فعال همچنان ادامه دارند
💡 از /activetrades برای بررسی وضعیت استفاده کنید`;
        }
        catch (error) {
            return `❌ خطا در توقف معاملات موازی: ${error.message}`;
        }
    }
    // Process incoming Telegram messages
    async processMessage(message) {
        const parts = message.trim().split(' ');
        const command = parts[0];
        const args = parts.slice(1);
        const commandHandler = this.commands.get(command);
        if (commandHandler) {
            return await commandHandler.handler(args);
        }
        else {
            return `❌ Unknown command: ${command}\nUse /help to see available commands.`;
        }
    }
    // Get all available commands
    getAvailableCommands() {
        return Array.from(this.commands.values());
    }
}
exports.TelegramBotHandler = TelegramBotHandler;
//# sourceMappingURL=telegram-api.js.map