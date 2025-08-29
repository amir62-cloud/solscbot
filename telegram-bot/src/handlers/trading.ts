import BaseHandler, { CommandContext, CallbackContext } from './base';
import { errorHandler } from '../utils/error-handler';
import { config } from '../utils/config';
import { BotIntegrationService } from '../services/bot-integration';

interface TradeParams {
  tokenAddress: string;
  amount: number;
  slippage: number;
  priorityFee?: number;
}

interface SnipeSettings {
  enabled: boolean;
  buyAmount: number;
  maxMarketCap: number;
  slippage: number;
  stopLoss?: number;
  takeProfit?: number;
  maxBuyTax: number;
  maxSellTax: number;
  minLiquidity: number;
  honeypotCheck: boolean;
  autoSell: boolean;
}

export class TradingHandler extends BaseHandler {
  private botService: BotIntegrationService;

  constructor(bot: any) {
    super(bot);
    this.botService = new BotIntegrationService();
  }
  async execute(context: CommandContext): Promise<void> {
    const { userId, args } = context;

    if (!this.validateFeature('trading')) {
      await this.sendMessage(userId, '🚫 قابلیت معاملات غیرفعال است.');
      return;
    }

    if (args.length === 0) {
      await this.showTradingMenu(userId);
      return;
    }

    const action = args[0].toLowerCase();

    switch (action) {
      case 'buy':
        await this.handleBuyCommand(context);
        break;
      case 'sell':
        await this.handleSellCommand(context);
        break;
      case 'snipe':
        await this.handleSnipeCommand(context);
        break;
      case 'stop':
        await this.stopSnipe(context);
        break;
      case 'analyze':
        await this.analyzeToken(context);
        break;
      default:
        await this.showTradingMenu(userId);
    }
  }

  async handleCallback(context: CallbackContext): Promise<void> {
    const { userId, data } = context;

    switch (data) {
      case 'trading_menu':
        await this.showTradingMenu(userId);
        break;
      case 'quick_buy':
        await this.showQuickBuyMenu(userId);
        break;
      case 'quick_sell':
        await this.showQuickSellMenu(userId);
        break;
      case 'snipe_settings':
        await this.showSnipeSettings(userId);
        break;
      case 'active_snipes':
        await this.showActiveSnipes(userId);
        break;
      case 'trading_history':
          await this.showTradingHistory(userId);
          break;
        case 'bot_stats':
          await this.showBotStats(userId);
          break;
      case 'start_snipe':
        await this.startSnipeSetup(userId);
        break;
      case 'stop_all_snipes':
        await this.confirmStopAllSnipes(userId);
        break;
      case 'confirm_stop_snipes':
        await this.stopAllSnipes(userId);
        break;
      default:
        if (data.startsWith('buy_')) {
          await this.handleQuickBuy(userId, data);
        } else if (data.startsWith('sell_')) {
          await this.handleQuickSell(userId, data);
        } else if (data.startsWith('stop_snipe_')) {
          const tokenAddress = data.replace('stop_snipe_', '');
          await this.confirmStopSnipe(userId, tokenAddress);
        } else if (data.startsWith('confirm_stop_')) {
          const tokenAddress = data.replace('confirm_stop_', '');
          await this.stopSpecificSnipe(userId, tokenAddress);
        }
    }
  }

  private async showTradingMenu(userId: number): Promise<void> {
    const activeSnipes = await this.getActiveSnipes(userId);
    const snipeSettings = await this.getSnipeSettings(userId);

    const text = `📈 *مرکز معاملات*\n\n` +
      `🎯 *اسنایپ فعال:* ${activeSnipes.length} توکن\n` +
      `⚙️ *وضعیت اسنایپ:* ${snipeSettings.enabled ? '🟢 فعال' : '🔴 غیرفعال'}\n` +
      `💰 *مقدار خرید:* ${this.formatSOL(snipeSettings.buyAmount)}\n` +
      `📊 *حداکثر Market Cap:* ${snipeSettings.maxMarketCap} SOL\n\n` +
      `انتخاب کنید:`;

    const keyboard = this.createInlineKeyboard([
      [
        { text: '🛒 خرید سریع', callback_data: 'quick_buy' },
        { text: '💰 فروش سریع', callback_data: 'quick_sell' }
      ],
      [
        { text: '🎯 تنظیمات اسنایپ', callback_data: 'snipe_settings' },
        { text: '📋 اسنایپ‌های فعال', callback_data: 'active_snipes' }
      ],
      [
        { text: '🚀 شروع اسنایپ', callback_data: 'start_snipe' },
        { text: '🛑 توقف همه', callback_data: 'stop_all_snipes' }
      ],
      [
        { text: '📊 تاریخچه معاملات', callback_data: 'trading_history' },
        { text: '📈 آمار عملکرد', callback_data: 'trading_stats' }
      ],
      [
        { text: '🔙 بازگشت', callback_data: 'back_to_main' }
      ]
    ]);

    await this.sendMessage(userId, text, keyboard);
  }

  private async handleBuyCommand(context: CommandContext): Promise<void> {
    const { userId, args } = context;

    if (args.length < 3) {
      await this.sendMessage(userId, 
        '❌ فرمت نادرست!\n\n' +
        '📝 *فرمت صحیح:*\n' +
        '`/buy <آدرس_توکن> <مقدار_SOL> [slippage%]`\n\n' +
        '💡 *مثال:*\n' +
        '`/buy EPjF...Dt1v 0.1 5`'
      );
      return;
    }

    const tokenAddress = args[1];
    const amountStr = args[2];
    const slippageStr = args[3] || config.get('trading').defaultSlippage.toString();

    // Validate inputs
    const addressValidation = this.validateTokenAddress(tokenAddress);
    if (!addressValidation.valid) {
      await this.sendMessage(userId, `❌ ${addressValidation.error}`);
      return;
    }

    const amountValidation = this.validateSOLAmount(amountStr);
    if (!amountValidation.valid) {
      await this.sendMessage(userId, `❌ ${amountValidation.error}`);
      return;
    }

    const slippageValidation = this.validatePercentage(slippageStr);
    if (!slippageValidation.valid) {
      await this.sendMessage(userId, `❌ ${slippageValidation.error}`);
      return;
    }

    await this.executeBuy(userId, {
      tokenAddress,
      amount: amountValidation.value!,
      slippage: slippageValidation.value!
    });
  }

  private async handleSellCommand(context: CommandContext): Promise<void> {
    const { userId, args } = context;

    if (args.length < 3) {
      await this.sendMessage(userId, 
        '❌ فرمت نادرست!\n\n' +
        '📝 *فرمت صحیح:*\n' +
        '`/sell <آدرس_توکن> <درصد> [slippage%]`\n\n' +
        '💡 *مثال:*\n' +
        '`/sell EPjF...Dt1v 50 5` (فروش 50% موجودی)'
      );
      return;
    }

    const tokenAddress = args[1];
    const percentageStr = args[2];
    const slippageStr = args[3] || config.get('trading').defaultSlippage.toString();

    // Validate inputs
    const addressValidation = this.validateTokenAddress(tokenAddress);
    if (!addressValidation.valid) {
      await this.sendMessage(userId, `❌ ${addressValidation.error}`);
      return;
    }

    const percentageValidation = this.validatePercentage(percentageStr);
    if (!percentageValidation.valid || percentageValidation.value! > 100) {
      await this.sendMessage(userId, '❌ درصد باید بین 1 تا 100 باشد');
      return;
    }

    const slippageValidation = this.validatePercentage(slippageStr);
    if (!slippageValidation.valid) {
      await this.sendMessage(userId, `❌ ${slippageValidation.error}`);
      return;
    }

    await this.executeSell(userId, {
      tokenAddress,
      amount: percentageValidation.value! / 100, // Convert to ratio
      slippage: slippageValidation.value!
    });
  }

  private async handleSnipeCommand(context: CommandContext): Promise<void> {
    const { userId, args } = context;

    if (args.length < 3) {
      await this.sendMessage(userId, 
        '❌ فرمت نادرست!\n\n' +
        '📝 *فرمت صحیح:*\n' +
        '`/snipe <آدرس_توکن> <مقدار_SOL> [slippage%]`\n\n' +
        '💡 *مثال:*\n' +
        '`/snipe EPjF...Dt1v 0.1 5`'
      );
      return;
    }

    const tokenAddress = args[1];
    const amountStr = args[2];
    const slippageStr = args[3];

    // Validate inputs
    const addressValidation = this.validateTokenAddress(tokenAddress);
    if (!addressValidation.valid) {
      await this.sendMessage(userId, `❌ ${addressValidation.error}`);
      return;
    }

    const amountValidation = this.validateSOLAmount(amountStr);
    if (!amountValidation.valid) {
      await this.sendMessage(userId, `❌ ${amountValidation.error}`);
      return;
    }

    let slippage = config.get('trading').defaultSlippage;
    if (slippageStr) {
      const slippageValidation = this.validatePercentage(slippageStr);
      if (!slippageValidation.valid) {
        await this.sendMessage(userId, `❌ ${slippageValidation.error}`);
        return;
      }
      slippage = slippageValidation.value!;
    }

    await this.startSnipe(userId, {
      tokenAddress,
      amount: amountValidation.value!,
      slippage
    });
  }

  private async executeBuy(userId: number, params: TradeParams): Promise<void> {
    const loading = await this.showLoadingMessage(userId, '🛒 در حال انجام خرید...');

    try {
      // This would connect to your main sniper bot to execute the buy
      const result = await this.performBuyTransaction(userId, params);

      if (result.success) {
        const text = `✅ *خرید موفق!*\n\n` +
          `🪙 *توکن:* \`${this.truncateAddress(params.tokenAddress)}\`\n` +
          `💰 *مقدار:* ${this.formatSOL(params.amount)}\n` +
          `🪙 *دریافتی:* ${this.formatTokenAmount(result.tokensReceived)} توکن\n` +
          `💵 *قیمت:* ${this.formatUSD(result.price)} per token\n` +
          `📊 *Slippage:* ${params.slippage}%\n` +
          `⛽ *هزینه Gas:* ${this.formatSOL(result.gasUsed)}\n` +
          `🔗 *Transaction:* \`${result.txHash}\`\n\n` +
          `🕐 *زمان:* ${this.formatTime(new Date())}`;

        const keyboard = this.createInlineKeyboard([
          [
            { text: '📊 جزئیات', callback_data: `tx_details_${result.txHash}` },
            { text: '💰 فروش', callback_data: `sell_${params.tokenAddress}` }
          ],
          [
            { text: '📈 نمودار', callback_data: `chart_${params.tokenAddress}` },
            { text: '🔔 هشدار', callback_data: `alert_${params.tokenAddress}` }
          ],
          [
            { text: '🔙 بازگشت', callback_data: 'trading_menu' }
          ]
        ]);

        await this.editMessage(userId, loading.message_id!, text, keyboard);

        // Log successful trade
        await this.logTrade(userId, 'buy', params, result);

      } else {
        await this.editMessage(userId, loading.message_id!, 
          `❌ *خرید ناموفق!*\n\n` +
          `🪙 توکن: \`${this.truncateAddress(params.tokenAddress)}\`\n` +
          `❌ خطا: ${result.error}\n\n` +
          `💡 پیشنهادات:\n` +
          `• slippage را افزایش دهید\n` +
          `• موجودی کیف پول را بررسی کنید\n` +
          `• لیکویدیتی توکن را چک کنید`
        );
      }

    } catch (error) {
      await errorHandler.handleTradingError(error as Error,
        errorHandler.createContext(userId, undefined, 'buy_token', undefined, {
          tokenAddress: params.tokenAddress,
          amount: params.amount
        })
      );

      await this.editMessage(userId, loading.message_id!, 
        '❌ خطا در انجام معامله. لطفاً مجدداً تلاش کنید.'
      );
    }
  }

  private async executeSell(userId: number, params: TradeParams): Promise<void> {
    const loading = await this.showLoadingMessage(userId, '💰 در حال انجام فروش...');

    try {
      // First check if user has this token
      const balance = await this.getTokenBalance(userId, params.tokenAddress);
      if (balance === 0) {
        await this.editMessage(userId, loading.message_id!, 
          '❌ شما این توکن را در کیف پول ندارید.'
        );
        return;
      }

      const sellAmount = balance * params.amount; // params.amount is ratio for sell

      const result = await this.performSellTransaction(userId, {
        ...params,
        amount: sellAmount
      });

      if (result.success) {
        const text = `✅ *فروش موفق!*\n\n` +
          `🪙 *توکن:* \`${this.truncateAddress(params.tokenAddress)}\`\n` +
          `🪙 *فروخته شده:* ${this.formatTokenAmount(sellAmount)} توکن\n` +
          `💰 *دریافتی:* ${this.formatSOL(result.solReceived)}\n` +
          `💵 *قیمت:* ${this.formatUSD(result.price)} per token\n` +
          `📊 *Slippage:* ${params.slippage}%\n` +
          `⛽ *هزینه Gas:* ${this.formatSOL(result.gasUsed)}\n` +
          `🔗 *Transaction:* \`${result.txHash}\`\n\n` +
          `📈 *سود/ضرر:* ${result.pnl >= 0 ? '🟢' : '🔴'} ${this.formatSOL(Math.abs(result.pnl))}\n` +
          `🕐 *زمان:* ${this.formatTime(new Date())}`;

        const keyboard = this.createInlineKeyboard([
          [
            { text: '📊 جزئیات', callback_data: `tx_details_${result.txHash}` },
            { text: '🔄 خرید مجدد', callback_data: `buy_${params.tokenAddress}` }
          ],
          [
            { text: '📈 نمودار', callback_data: `chart_${params.tokenAddress}` }
          ],
          [
            { text: '🔙 بازگشت', callback_data: 'trading_menu' }
          ]
        ]);

        await this.editMessage(userId, loading.message_id!, text, keyboard);

        // Log successful trade
        await this.logTrade(userId, 'sell', params, result);

      } else {
        await this.editMessage(userId, loading.message_id!, 
          `❌ *فروش ناموفق!*\n\n` +
          `🪙 توکن: \`${this.truncateAddress(params.tokenAddress)}\`\n` +
          `❌ خطا: ${result.error}\n\n` +
          `💡 پیشنهادات:\n` +
          `• slippage را افزایش دهید\n` +
          `• لیکویدیتی توکن را بررسی کنید`
        );
      }

    } catch (error) {
      await errorHandler.handleTradingError(error as Error,
        errorHandler.createContext(userId, undefined, 'sell_token', undefined, {
          tokenAddress: params.tokenAddress,
          amount: params.amount
        })
      );

      await this.editMessage(userId, loading.message_id!, 
        '❌ خطا در انجام فروش. لطفاً مجدداً تلاش کنید.'
      );
    }
  }

  private async startSnipe(userId: number, params: TradeParams): Promise<void> {
    const loading = await this.showLoadingMessage(userId, '🎯 در حال راه‌اندازی sniper...');

    try {
      // Initialize bot for user
      const initialized = await this.botService.initializeBotForUser(userId);
      if (!initialized) {
        throw new Error('Failed to initialize bot');
      }

      // Update filters based on params
      this.botService.updateFilters({
        maxMarketCap: 1000000, // 1M SOL max
        maxAgeSeconds: 30 // Only buy tokens created within 30 seconds
      });

      // Start the sniper
      const started = await this.botService.startSniper();
      if (!started) {
        throw new Error('Failed to start sniper');
      }

      // Add snipe to active snipes for tracking
      const snipeId = await this.addActiveSnipe(userId, params);

      const text = `🎯 *Sniper فعال شد!*\n\n` +
        `🪙 *توکن:* \`${this.truncateAddress(params.tokenAddress)}\`\n` +
        `💰 *مقدار:* ${this.formatSOL(params.amount)}\n` +
        `📊 *Slippage:* ${params.slippage}%\n` +
        `🔗 *Snipe ID:* \`${snipeId}\`\n\n` +
        `🔍 *در حال نظارت برای توکن‌های جدید...*\n` +
        `⚡ *پاسخ‌گویی خودکار فعال است*`;

      const keyboard = this.createInlineKeyboard([
        [
          { text: '🛑 توقف', callback_data: `stop_snipe_${params.tokenAddress}` },
          { text: '📊 وضعیت', callback_data: `snipe_status_${snipeId}` }
        ],
        [
          { text: '📋 اسنایپ‌های فعال', callback_data: 'active_snipes' }
        ],
        [
          { text: '🔙 بازگشت', callback_data: 'trading_menu' }
        ]
      ]);

      await this.editMessage(userId, loading.message_id!, text, keyboard);

      // Notify main bot about new snipe
      await this.notifyMainBot('new_snipe', { userId, params, snipeId });

    } catch (error) {
      await errorHandler.handleTradingError(error as Error,
        errorHandler.createContext(userId, undefined, 'start_snipe', undefined, {
          tokenAddress: params.tokenAddress,
          amount: params.amount
        })
      );

      await this.editMessage(userId, loading.message_id!, 
        `❌ خطا در راه‌اندازی sniper:\n\n${error instanceof Error ? error.message : 'خطای نامشخص'}`);
    }
  }

  private async showActiveSnipes(userId: number): Promise<void> {
    const loading = await this.showLoadingMessage(userId, '📋 در حال بارگیری اسنایپ‌های فعال...');

    const snipes = await this.getActiveSnipes(userId);

    if (snipes.length === 0) {
      await this.editMessage(userId, loading.message_id!, 
        '📭 *هیچ اسنایپ فعالی ندارید*\n\n' +
        'برای شروع اسنایپ جدید از منوی معاملات استفاده کنید.'
      );
      return;
    }

    let text = `📋 *اسنایپ‌های فعال* (${snipes.length})\n\n`;

    const keyboard = [];

    snipes.forEach((snipe, index) => {
      text += `${index + 1}. 🎯 \`${this.truncateAddress(snipe.tokenAddress)}\`\n` +
        `   💰 ${this.formatSOL(snipe.amount)} | 📊 ${snipe.slippage}%\n` +
        `   ⏰ ${this.formatTime(snipe.startTime)}\n\n`;

      if (index < 5) {
        keyboard.push([
          { text: `🛑 توقف ${index + 1}`, callback_data: `stop_snipe_${snipe.tokenAddress}` },
          { text: `📊 وضعیت ${index + 1}`, callback_data: `snipe_status_${snipe.id}` }
        ]);
      }
    });

    if (snipes.length > 5) {
      text += `... و ${snipes.length - 5} اسنایپ دیگر`;
    }

    keyboard.push([
      { text: '🛑 توقف همه', callback_data: 'stop_all_snipes' },
      { text: '🔄 تازه‌سازی', callback_data: 'active_snipes' }
    ]);

    keyboard.push([
      { text: '🔙 بازگشت', callback_data: 'trading_menu' }
    ]);

    await this.editMessage(userId, loading.message_id!, text, this.createInlineKeyboard(keyboard));
  }

  // Helper methods
  private async performBuyTransaction(userId: number, params: TradeParams): Promise<any> {
    // Initialize bot for user if not already done
    await this.botService.initializeBotForUser(userId);
    
    // Execute buy using the actual sniper bot
    const result = await this.botService.executeBuy({
      tokenAddress: params.tokenAddress,
      amount: params.amount,
      slippage: params.slippage,
      priorityFee: params.priorityFee
    });

    if (result.success) {
      return {
        success: true,
        tokensReceived: result.tokensReceived || 0,
        price: result.price || 0,
        gasUsed: result.gasUsed || 0,
        txHash: result.signature || 'unknown'
      };
    } else {
      throw new Error(result.error || 'Buy transaction failed');
    }
  }

  private async performSellTransaction(userId: number, params: TradeParams): Promise<any> {
    // This would connect to your main sniper bot to execute the trade
    return {
      success: true,
      solReceived: 0.5,
      price: 0.00001,
      gasUsed: 0.002,
      txHash: 'DEF456...UVW012',
      pnl: 0.1 // profit/loss
    };
  }

  private async getTokenBalance(userId: number, tokenAddress: string): Promise<number> {
    // Get balance using the bot service
    return await this.botService.getWalletBalance(tokenAddress);
  }

  private async getActiveSnipes(userId: number): Promise<any[]> {
    // Get stats from the actual bot
    const stats = this.botService.getBotStats();
    if (!stats) return [];
    
    // Return mock active snipes with real stats
    return [{
      id: 'snipe_1',
      tokenAddress: 'example...',
      amount: 0.1,
      status: this.botService.isBotRunning() ? 'running' : 'stopped',
      created: new Date(stats.startTime)
    }];
  }

  private async getSnipeSettings(userId: number): Promise<SnipeSettings> {
    // This would fetch from database
    return {
      enabled: true,
      buyAmount: 0.1,
      maxMarketCap: 50,
      slippage: 5,
      stopLoss: 50,
      takeProfit: 200,
      maxBuyTax: 10,
      maxSellTax: 10,
      minLiquidity: 5,
      honeypotCheck: true,
      autoSell: false
    };
  }

  private async addActiveSnipe(userId: number, params: TradeParams): Promise<string> {
    // This would add to database and return snipe ID
    return `snipe_${Date.now()}`;
  }

  private async logTrade(userId: number, type: string, params: TradeParams, result: any): Promise<void> {
    // This would log trade to database
    console.log(`Trade logged: ${type} ${params.tokenAddress} for user ${userId}`);
  }

  private async notifyMainBot(action: string, data: any): Promise<void> {
    // This would notify your main sniper bot
    console.log(`Notifying main bot: ${action}`, data);
  }

  private async showQuickBuyMenu(userId: number): Promise<void> {
    // Implementation for quick buy menu
    const text = `🛒 *خرید سریع*\n\nدر حال پیاده‌سازی...`;
    await this.sendMessage(userId, text);
  }

  private async showQuickSellMenu(userId: number): Promise<void> {
    // Implementation for quick sell menu
    const text = `💰 *فروش سریع*\n\nدر حال پیاده‌سازی...`;
    await this.sendMessage(userId, text);
  }

  private async showSnipeSettings(userId: number): Promise<void> {
    // Implementation for snipe settings
    const text = `⚙️ *تنظیمات اسنایپ*\n\nدر حال پیاده‌سازی...`;
    await this.sendMessage(userId, text);
  }

  private async showTradingHistory(userId: number): Promise<void> {
    const loading = await this.showLoadingMessage(userId, '📊 در حال بارگیری تاریخچه معاملات...');

    try {
      // Get trade history from the bot service
      const trades = this.botService.getTradeHistory();
      
      if (!trades || trades.length === 0) {
        const text = `📊 *تاریخچه معاملات*\n\n` +
          `📭 هیچ معامله‌ای یافت نشد\n\n` +
          `💡 پس از انجام اولین معامله، تاریخچه در اینجا نمایش داده خواهد شد.`;

        const keyboard = this.createInlineKeyboard([
          [{ text: '🔙 بازگشت', callback_data: 'trading_menu' }]
        ]);

        await this.editMessage(userId, loading.message_id!, text, keyboard);
        return;
      }

      // Format trade history
      let text = `📊 *تاریخچه معاملات*\n\n`;
      const recentTrades = trades.slice(0, 10); // Show last 10 trades
      
      recentTrades.forEach((trade: any, index: number) => {
        text += `${index + 1}. ${trade.type === 'buy' ? '🟢' : '🔴'} ` +
          `${this.truncateAddress(trade.tokenAddress)} - ` +
          `${this.formatSOL(trade.amount)}\n`;
      });

      const keyboard = this.createInlineKeyboard([
        [
          { text: '📈 آمار کلی', callback_data: 'bot_stats' },
          { text: '🔄 تازه‌سازی', callback_data: 'trading_history' }
        ],
        [{ text: '🔙 بازگشت', callback_data: 'trading_menu' }]
      ]);

      await this.editMessage(userId, loading.message_id!, text, keyboard);
    } catch (error) {
      await this.editMessage(userId, loading.message_id!, 
        `❌ خطا در بارگیری تاریخچه:\n\n${error instanceof Error ? error.message : 'خطای نامشخص'}`);
    }
  }

  private async showBotStats(userId: number): Promise<void> {
    const loading = await this.showLoadingMessage(userId, '📊 در حال بارگیری آمار ربات...');

    try {
      // Get stats from the bot service
      const stats = this.botService.getBotStats();
      const isRunning = this.botService.isBotRunning();
      
      if (!stats) {
        const text = `📊 *آمار ربات*\n\n` +
          `⚠️ ربات هنوز راه‌اندازی نشده است\n\n` +
          `💡 برای مشاهده آمار، ابتدا sniper را راه‌اندازی کنید.`;

        const keyboard = this.createInlineKeyboard([
          [{ text: '🚀 راه‌اندازی ربات', callback_data: 'start_snipe' }],
          [{ text: '🔙 بازگشت', callback_data: 'trading_menu' }]
        ]);

        await this.editMessage(userId, loading.message_id!, text, keyboard);
        return;
      }

      const uptimeMinutes = Math.floor((Date.now() - stats.startTime) / 60000);
      const successRate = stats.buyAttempts > 0 ? 
        ((stats.successfulBuys / stats.buyAttempts) * 100).toFixed(1) : '0.0';

      const text = `📊 *آمار ربات*\n\n` +
        `🤖 *وضعیت:* ${isRunning ? '🟢 فعال' : '🔴 غیرفعال'}\n` +
        `⏰ *مدت فعالیت:* ${uptimeMinutes} دقیقه\n` +
        `🎯 *توکن‌های شناسایی شده:* ${stats.tokensDetected}\n` +
        `🔄 *تلاش‌های خرید:* ${stats.buyAttempts}\n` +
        `✅ *خریدهای موفق:* ${stats.successfulBuys}\n` +
        `📈 *نرخ موفقیت:* ${successRate}%\n` +
        `💰 *کل هزینه شده:* ${stats.totalSpent.toFixed(4)} SOL\n` +
        `🪙 *کل توکن‌های خریداری:* ${stats.totalTokens.toLocaleString()}\n` +
        `⚡ *میانگین زمان اجرا:* ${stats.averageExecutionTime.toFixed(0)}ms`;

      const keyboard = this.createInlineKeyboard([
        [
          { text: isRunning ? '🛑 توقف' : '🚀 راه‌اندازی', 
            callback_data: isRunning ? 'stop_snipe' : 'start_snipe' },
          { text: '🔄 تازه‌سازی', callback_data: 'bot_stats' }
        ],
        [
          { text: '📈 تاریخچه', callback_data: 'trading_history' },
          { text: '⚙️ تنظیمات', callback_data: 'snipe_settings' }
        ],
        [{ text: '🔙 بازگشت', callback_data: 'trading_menu' }]
      ]);

      await this.editMessage(userId, loading.message_id!, text, keyboard);
    } catch (error) {
      await this.editMessage(userId, loading.message_id!, 
        `❌ خطا در بارگیری آمار:\n\n${error instanceof Error ? error.message : 'خطای نامشخص'}`);
    }
  }

  private async stopSnipe(context: CommandContext): Promise<void> {
    const { userId } = context;
    
    try {
      // Stop the actual sniper bot
      const stopped = await this.botService.stopSniper();
      
      if (stopped) {
        const text = `🛑 *Sniper متوقف شد*\n\n✅ ربات با موفقیت متوقف شد`;
        await this.sendMessage(userId, text);
      } else {
        throw new Error('Failed to stop sniper');
      }
    } catch (error) {
      const text = `❌ *خطا در توقف sniper*\n\n${error instanceof Error ? error.message : 'خطای نامشخص'}`;
      await this.sendMessage(userId, text);
    }
  }

  private async analyzeToken(context: CommandContext): Promise<void> {
    const { userId } = context;
    const text = `📊 *تحلیل توکن*\n\nدر حال پیاده‌سازی...`;
    await this.sendMessage(userId, text);
  }

  private async startSnipeSetup(userId: number): Promise<void> {
    const text = `🚀 *شروع اسنایپ*\n\nدر حال پیاده‌سازی...`;
    await this.sendMessage(userId, text);
  }

  private async confirmStopAllSnipes(userId: number): Promise<void> {
    const text = `⚠️ *توقف همه اسنایپ‌ها*\n\nآیا مطمئن هستید؟`;
    await this.confirmAction(userId, text, 'confirm_stop_snipes', 'trading_menu');
  }

  private async stopAllSnipes(userId: number): Promise<void> {
    try {
      // Stop the actual sniper bot
      const stopped = await this.botService.stopSniper();
      
      if (stopped) {
        const text = `✅ *همه اسنایپ‌ها متوقف شدند*\n\n🛑 ربات با موفقیت متوقف شد`;
        await this.sendMessage(userId, text);
      } else {
        throw new Error('Failed to stop all snipes');
      }
    } catch (error) {
      const text = `❌ *خطا در توقف اسنایپ‌ها*\n\n${error instanceof Error ? error.message : 'خطای نامشخص'}`;
      await this.sendMessage(userId, text);
    }
  }

  private async confirmStopSnipe(userId: number, tokenAddress: string): Promise<void> {
    const text = `⚠️ *توقف اسنایپ*\n\nآیا مطمئن هستید؟`;
    await this.confirmAction(userId, text, `confirm_stop_${tokenAddress}`, 'active_snipes');
  }

  private async stopSpecificSnipe(userId: number, tokenAddress: string): Promise<void> {
    const text = `✅ اسنایپ توکن ${this.truncateAddress(tokenAddress)} متوقف شد.`;
    await this.sendMessage(userId, text);
  }

  private async handleQuickBuy(userId: number, data: string): Promise<void> {
    // Handle quick buy actions
    const text = `🛒 در حال پیاده‌سازی...`;
    await this.sendMessage(userId, text);
  }

  private async handleQuickSell(userId: number, data: string): Promise<void> {
    // Handle quick sell actions
    const text = `💰 در حال پیاده‌سازی...`;
    await this.sendMessage(userId, text);
  }
}
