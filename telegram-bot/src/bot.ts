import TelegramBot from 'node-telegram-bot-api';
import { config } from './utils/config';
import { errorHandler } from './utils/error-handler';
import { SecurityMiddleware } from './middleware/security';

// Import handlers
import { CommandHandler } from './handlers/commands';
import { WalletHandler } from './handlers/wallet';
import { TradingHandler } from './handlers/trading';
import { PortfolioHandler } from './handlers/portfolio';
import { AlertsHandler } from './handlers/alerts';
import { AdminHandler } from './handlers/admin';

export class TelegramBotServer {
  private bot: TelegramBot;
  private security: SecurityMiddleware;
  
  // Handlers
  private commandHandler: CommandHandler;
  private walletHandler: WalletHandler;
  private tradingHandler: TradingHandler;
  private portfolioHandler: PortfolioHandler;
  private alertsHandler: AlertsHandler;
  private adminHandler: AdminHandler;

  constructor() {
    const token = config.get('token');
    if (!token) {
      throw new Error('Telegram bot token is required');
    }

    this.bot = new TelegramBot(token, { 
      polling: true
    });

    this.security = new SecurityMiddleware();
    
    // Initialize handlers
    this.commandHandler = new CommandHandler(this.bot);
    this.walletHandler = new WalletHandler(this.bot);
    this.tradingHandler = new TradingHandler(this.bot);
    this.portfolioHandler = new PortfolioHandler(this.bot);
    this.alertsHandler = new AlertsHandler(this.bot);
    this.adminHandler = new AdminHandler(this.bot);

    this.setupEventHandlers();
    this.setupErrorHandling();
  }

  private setupEventHandlers(): void {
    // Handle text messages (commands)
    this.bot.on('message', async (msg) => {
      try {
        // Skip non-text messages
        if (!msg.text) return;

        const userId = msg.from?.id;
        if (!userId) return;

        // Security check
        const securityResult = await this.security.checkMessage(msg);
        if (!securityResult.allowed) {
          if (securityResult.reason === 'rate_limit') {
            await this.bot.sendMessage(userId, '⚠️ شما خیلی سریع پیام می‌فرستید. لطفاً کمی صبر کنید.');
          } else if (securityResult.reason === 'banned') {
            await this.bot.sendMessage(userId, '🚫 شما از استفاده از ربات محروم شده‌اید.');
          } else if (securityResult.reason === 'spam') {
            await this.bot.sendMessage(userId, '⚠️ پیام شما به عنوان اسپم شناسایی شد.');
          }
          return;
        }

        // Check maintenance mode (except for admins)
        if (config.get('maintenance').enabled && !this.isAdmin(userId)) {
          await this.bot.sendMessage(userId, 
            '🔧 *ربات در حال تعمیر است*\n\n' +
            'لطفاً بعداً مجدداً تلاش کنید.\n\n' +
            'متشکریم از صبر و شکیبایی شما.',
            { parse_mode: 'Markdown' }
          );
          return;
        }

        // Parse command
        const text = msg.text.trim();
        if (!text.startsWith('/')) {
          // Handle non-command messages
          await this.handleNonCommandMessage(msg);
          return;
        }

        const [command, ...args] = text.slice(1).split(' ');
        const context = {
          userId,
          messageId: msg.message_id,
          chatId: msg.chat.id,
          command: command.toLowerCase(),
          args,
          message: msg
        };

        // Route to appropriate handler
        await this.routeCommand(context);

      } catch (error) {
        await errorHandler.handleError(error as Error,
          errorHandler.createContext(
            msg.from?.id || 0,
            msg.message_id?.toString(),
            'message_handler',
            msg.chat?.id,
            { text: msg.text }
          )
        );
      }
    });

    // Handle callback queries (inline button presses)
    this.bot.on('callback_query', async (query) => {
      try {
        const userId = query.from.id;
        const messageId = query.message?.message_id;
        const chatId = query.message?.chat.id;
        const data = query.data;

        if (!data) return;

        // Security check for callbacks
        const securityResult = await this.security.checkCallback(query);
        if (!securityResult.allowed) {
          await this.bot.answerCallbackQuery(query.id, {
            text: 'دسترسی محدود',
            show_alert: true
          });
          return;
        }

        // Check maintenance mode (except for admins)
        if (config.get('maintenance').enabled && !this.isAdmin(userId)) {
          await this.bot.answerCallbackQuery(query.id, {
            text: 'ربات در حال تعمیر است',
            show_alert: true
          });
          return;
        }

        const context = {
          userId,
          messageId,
          chatId,
          data,
          query
        };

        // Route to appropriate handler
        await this.routeCallback(context);

        // Answer callback query
        await this.bot.answerCallbackQuery(query.id);

      } catch (error) {
        await errorHandler.handleError(error as Error,
          errorHandler.createContext(
            query.from.id,
            query.message?.message_id?.toString(),
            'callback_handler',
            query.message?.chat.id,
            { data: query.data }
          )
        );

        // Answer callback query with error
        await this.bot.answerCallbackQuery(query.id, {
          text: 'خطا در پردازش درخواست',
          show_alert: true
        });
      }
    });

    // Handle polling errors
    this.bot.on('polling_error', (error) => {
      console.error('Polling error:', error);
    });
  }

  private async routeCommand(context: any): Promise<void> {
    const { command } = context;

    switch (command) {
      // Basic commands
      case 'start':
      case 'help':
      case 'status':
      case 'stats':
        await this.commandHandler.execute(context);
        break;

      // Wallet commands
      case 'wallet':
      case 'balance':
      case 'address':
      case 'import':
      case 'export':
      case 'create':
        await this.walletHandler.execute(context);
        break;

      // Trading commands
      case 'buy':
      case 'sell':
      case 'snipe':
      case 'trade':
      case 'trading':
        await this.tradingHandler.execute(context);
        break;

      // Portfolio commands
      case 'portfolio':
      case 'holdings':
      case 'tokens':
      case 'pnl':
        await this.portfolioHandler.execute(context);
        break;

      // Alert commands
      case 'alert':
      case 'alerts':
      case 'notify':
        await this.alertsHandler.execute(context);
        break;

      // Admin commands
      case 'admin':
      case 'system':
      case 'users':
      case 'config':
      case 'logs':
      case 'maintenance':
      case 'restart':
      case 'broadcast':
      case 'ban':
      case 'unban':
      case 'backup':
        await this.adminHandler.execute(context);
        break;

      default:
        await this.handleUnknownCommand(context);
    }
  }

  private async routeCallback(context: any): Promise<void> {
    const { data } = context;

    // Determine which handler should process this callback
    if (data.startsWith('wallet_') || 
        data.includes('balance') || 
        data.includes('address') ||
        data.includes('import') ||
        data.includes('export') ||
        data.includes('create_wallet')) {
      await this.walletHandler.handleCallback(context);
    }
    else if (data.startsWith('trading_') || 
             data.includes('buy') || 
             data.includes('sell') ||
             data.includes('snipe') ||
             data.includes('trade')) {
      await this.tradingHandler.handleCallback(context);
    }
    else if (data.startsWith('portfolio_') || 
             data.includes('holdings') ||
             data.includes('tokens') ||
             data.includes('pnl')) {
      await this.portfolioHandler.handleCallback(context);
    }
    else if (data.startsWith('alert') || 
             data.includes('notify')) {
      await this.alertsHandler.handleCallback(context);
    }
    else if (data.startsWith('admin_') || 
             data.includes('system') ||
             data.includes('users') ||
             data.includes('config') ||
             data.includes('maintenance') ||
             this.isAdmin(context.userId)) {
      await this.adminHandler.handleCallback(context);
    }
    else {
      // Default to help for unknown callbacks
      console.log(`Unknown callback data: ${data}`);
    }
  }

  private async handleNonCommandMessage(msg: TelegramBot.Message): Promise<void> {
    const userId = msg.from?.id;
    if (!userId) return;

    // Check if user is in a conversation state (waiting for input)
    const userState = await this.getUserState(userId);
    
    if (userState) {
      // Route to appropriate handler based on state
      await this.handleStateMessage(msg, userState);
    } else {
      // Send help message for non-command text
      await this.bot.sendMessage(userId,
        '❓ برای مشاهده دستورات موجود از /help استفاده کنید.',
        {
          reply_markup: {
            inline_keyboard: [[
              { text: '📋 منوی اصلی', callback_data: 'main_menu' },
              { text: '❓ راهنما', callback_data: 'help' }
            ]]
          }
        }
      );
    }
  }

  private async handleStateMessage(msg: TelegramBot.Message, userState: any): Promise<void> {
    const context = {
      userId: msg.from?.id || 0,
      messageId: msg.message_id,
      chatId: msg.chat.id,
      text: msg.text,
      message: msg,
      state: userState
    };

    // Route based on state type
    switch (userState.type) {
      case 'wallet_import':
        console.log('Wallet import state message');
        break;
      case 'trading_input':
        console.log('Trading input state message');
        break;
      case 'alert_setup':
        console.log('Alert setup state message');
        break;
      case 'admin_input':
        console.log('Admin input state message');
        break;
      default:
        await this.clearUserState(context.userId);
        await this.bot.sendMessage(context.userId, 'حالت ورودی لغو شد.');
    }
  }

  private async handleUnknownCommand(context: any): Promise<void> {
    const suggestions = this.getSimilarCommands(context.command);
    
    let text = `❓ *دستور ناشناخته:* \`/${context.command}\`\n\n`;
    
    if (suggestions.length > 0) {
      text += `💡 *شاید منظورتان یکی از اینها بود:*\n`;
      suggestions.forEach(cmd => {
        text += `• /${cmd}\n`;
      });
      text += '\n';
    }
    
    text += `برای مشاهده لیست کامل دستورات از /help استفاده کنید.`;

    await this.bot.sendMessage(context.userId, text, {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [[
          { text: '📋 منوی اصلی', callback_data: 'main_menu' },
          { text: '❓ راهنما', callback_data: 'help' }
        ]]
      }
    });
  }

  private getSimilarCommands(command: string): string[] {
    const allCommands = [
      'start', 'help', 'wallet', 'balance', 'trading', 'buy', 'sell', 'snipe',
      'portfolio', 'holdings', 'alert', 'alerts', 'admin', 'status'
    ];

    // Simple similarity check based on common prefixes
    return allCommands.filter(cmd => 
      cmd.includes(command) || 
      command.includes(cmd) ||
      this.levenshteinDistance(command, cmd) <= 2
    ).slice(0, 3);
  }

  private levenshteinDistance(str1: string, str2: string): number {
    const matrix = [];
    const n = str2.length;
    const m = str1.length;

    if (n === 0) return m;
    if (m === 0) return n;

    for (let i = 0; i <= n; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= m; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    return matrix[n][m];
  }

  private setupErrorHandling(): void {
    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      console.error('Uncaught Exception:', error);
      errorHandler.handleError(error, {
        timestamp: new Date().toISOString(),
        errorType: 'uncaught_exception',
        severity: 'critical'
      });
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      console.error('Unhandled Rejection at:', promise, 'reason:', reason);
      errorHandler.handleError(new Error(String(reason)), {
        timestamp: new Date().toISOString(),
        errorType: 'unhandled_rejection',
        severity: 'critical'
      });
    });

    // Handle SIGINT (Ctrl+C)
    process.on('SIGINT', async () => {
      console.log('Received SIGINT. Gracefully shutting down...');
      await this.shutdown();
      process.exit(0);
    });

    // Handle SIGTERM
    process.on('SIGTERM', async () => {
      console.log('Received SIGTERM. Gracefully shutting down...');
      await this.shutdown();
      process.exit(0);
    });
  }

  private async shutdown(): Promise<void> {
    try {
      console.log('Stopping Telegram bot polling...');
      await this.bot.stopPolling();
      
      console.log('Saving user states...');
      await this.saveAllUserStates();
      
      console.log('Telegram bot shutdown complete.');
    } catch (error) {
      console.error('Error during shutdown:', error);
    }
  }

  private isAdmin(userId: number): boolean {
    const adminIds = config.get('adminIds') || [];
    return adminIds.includes(userId);
  }

  private async getUserState(userId: number): Promise<any> {
    // This would fetch user conversation state from cache/database
    // For now, return null (no state)
    return null;
  }

  private async clearUserState(userId: number): Promise<void> {
    // This would clear user conversation state
    console.log(`Clearing state for user ${userId}`);
  }

  private async saveAllUserStates(): Promise<void> {
    // This would save all active user states before shutdown
    console.log('Saving all user states...');
  }

  public async start(): Promise<void> {
    try {
      console.log('🤖 Starting Telegram Bot Server...');
      
      // Test bot token
      const botInfo = await this.bot.getMe();
      console.log(`✅ Bot connected: @${botInfo.username} (${botInfo.first_name})`);
      
      console.log('✅ Security middleware initialized');
      
      // Set bot commands
      await this.setBotCommands();
      console.log('✅ Bot commands configured');
      
      console.log('🚀 Telegram bot is running and ready to receive messages!');
      console.log(`📊 Config: ${process.env.NODE_ENV || 'production'} environment`);
      console.log(`🔧 Maintenance mode: ${config.get('maintenance').enabled ? 'ON' : 'OFF'}`);
      
    } catch (error) {
      console.error('❌ Failed to start Telegram bot:', error);
      throw error;
    }
  }

  private async setBotCommands(): Promise<void> {
    const commands = [
      { command: 'start', description: 'شروع کار با ربات' },
      { command: 'help', description: 'راهنمای استفاده' },
      { command: 'wallet', description: 'مدیریت کیف پول' },
      { command: 'trading', description: 'مرکز معاملات' },
      { command: 'portfolio', description: 'مشاهده پورتفولیو' },
      { command: 'alerts', description: 'مدیریت هشدارها' },
      { command: 'status', description: 'وضعیت سیستم' }
    ];

    await this.bot.setMyCommands(commands);
  }
}

// Export for direct usage
export { TelegramBotServer as default };
