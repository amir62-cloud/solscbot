import BaseHandler, { CommandContext, CallbackContext } from './base';
import { errorHandler } from '../utils/error-handler';
import { config } from '../utils/config';

interface TokenHolding {
  address: string;
  symbol: string;
  name: string;
  balance: number;
  decimals: number;
  value: number; // in SOL
  valueUSD: number;
  priceSOL: number;
  priceUSD: number;
  change24h: number;
  marketCap: number;
  liquidity: number;
  logo?: string;
  buyPrice?: number;
  pnl?: number;
  pnlPercentage?: number;
}

interface PortfolioStats {
  totalValue: number; // SOL
  totalValueUSD: number;
  totalPnL: number;
  totalPnLPercentage: number;
  totalTokens: number;
  dailyChange: number;
  weeklyChange: number;
  monthlyChange: number;
  totalTrades: number;
  successRate: number;
  bestTrade: number;
  worstTrade: number;
}

export class PortfolioHandler extends BaseHandler {
  async execute(context: CommandContext): Promise<void> {
    const { userId, args } = context;

    if (!this.validateFeature('portfolio')) {
      await this.sendMessage(userId, '🚫 قابلیت پورتفولیو غیرفعال است.');
      return;
    }

    if (args.length === 0) {
      await this.showPortfolioOverview(userId);
      return;
    }

    const action = args[0].toLowerCase();

    switch (action) {
      case 'tokens':
        await this.showTokenHoldings(userId);
        break;
      case 'stats':
        await this.showPortfolioStats(userId);
        break;
      case 'history':
        await this.showTradeHistory(userId);
        break;
      case 'pnl':
        await this.showPnLAnalysis(userId);
        break;
      case 'export':
        await this.exportPortfolio(userId);
        break;
      case 'refresh':
        await this.refreshPortfolio(userId);
        break;
      default:
        await this.showPortfolioOverview(userId);
    }
  }

  async handleCallback(context: CallbackContext): Promise<void> {
    const { userId, data } = context;

    switch (data) {
      case 'portfolio_overview':
        await this.showPortfolioOverview(userId);
        break;
      case 'token_holdings':
        await this.showTokenHoldings(userId);
        break;
      case 'portfolio_stats':
        await this.showPortfolioStats(userId);
        break;
      case 'trade_history':
        await this.showTradeHistory(userId);
        break;
      case 'pnl_analysis':
        await this.showPnLAnalysis(userId);
        break;
      case 'refresh_portfolio':
        await this.refreshPortfolio(userId);
        break;
      case 'export_portfolio':
        await this.exportPortfolio(userId);
        break;
      case 'portfolio_alerts':
        await this.showPortfolioAlerts(userId);
        break;
      default:
        if (data.startsWith('token_details_')) {
          const tokenAddress = data.replace('token_details_', '');
          await this.showTokenDetails(userId, tokenAddress);
        } else if (data.startsWith('sell_token_')) {
          const tokenAddress = data.replace('sell_token_', '');
          await this.showSellTokenMenu(userId, tokenAddress);
        } else if (data.startsWith('buy_more_')) {
          const tokenAddress = data.replace('buy_more_', '');
          await this.showBuyMoreMenu(userId, tokenAddress);
        } else if (data.startsWith('set_alert_')) {
          const tokenAddress = data.replace('set_alert_', '');
          await this.showSetAlertMenu(userId, tokenAddress);
        }
    }
  }

  private async showPortfolioOverview(userId: number): Promise<void> {
    const loading = await this.showLoadingMessage(userId, '📊 در حال بارگیری پورتفولیو...');

    try {
      const [holdings, stats] = await Promise.all([
        this.getTokenHoldings(userId),
        this.getPortfolioStats(userId)
      ]);

      const solBalance = await this.getSOLBalance(userId);

      let text = `💼 *پورتفولیو شما*\n\n`;

      // SOL Balance
      text += `💰 *موجودی SOL:* ${this.formatSOL(solBalance)}\n`;
      text += `💵 *ارزش USD:* ${this.formatUSD(solBalance * await this.getSOLPriceUSD())}\n\n`;

      // Portfolio Overview
      text += `📊 *کل پورتفولیو:*\n`;
      text += `🪙 *تعداد توکن‌ها:* ${stats.totalTokens}\n`;
      text += `💰 *ارزش کل:* ${this.formatSOL(stats.totalValue)}\n`;
      text += `💵 *ارزش USD:* ${this.formatUSD(stats.totalValueUSD)}\n`;

      // PnL
      const pnlIcon = stats.totalPnL >= 0 ? '🟢' : '🔴';
      const pnlSign = stats.totalPnL >= 0 ? '+' : '';
      text += `📈 *سود/ضرر:* ${pnlIcon} ${pnlSign}${this.formatSOL(Math.abs(stats.totalPnL))} (${pnlSign}${stats.totalPnLPercentage.toFixed(2)}%)\n\n`;

      // Daily Performance
      const changeIcon = stats.dailyChange >= 0 ? '🟢' : '🔴';
      const changeSign = stats.dailyChange >= 0 ? '+' : '';
      text += `📊 *تغییرات 24h:* ${changeIcon} ${changeSign}${stats.dailyChange.toFixed(2)}%\n\n`;

      // Top Holdings
      const topHoldings = holdings.slice(0, 3);
      if (topHoldings.length > 0) {
        text += `🔝 *برترین دارایی‌ها:*\n`;
        topHoldings.forEach((token, index) => {
          const pnlIcon = (token.pnl || 0) >= 0 ? '🟢' : '🔴';
          text += `${index + 1}. ${token.symbol} - ${this.formatSOL(token.value)} ${pnlIcon}\n`;
        });
        text += '\n';
      }

      // Trading Stats
      text += `📊 *آمار معاملات:*\n`;
      text += `🔄 *کل معاملات:* ${stats.totalTrades}\n`;
      text += `✅ *نرخ موفقیت:* ${stats.successRate.toFixed(1)}%\n`;

      const keyboard = this.createInlineKeyboard([
        [
          { text: '🪙 دارایی‌ها', callback_data: 'token_holdings' },
          { text: '📊 آمار', callback_data: 'portfolio_stats' }
        ],
        [
          { text: '📈 تاریخچه', callback_data: 'trade_history' },
          { text: '💹 تحلیل P&L', callback_data: 'pnl_analysis' }
        ],
        [
          { text: '🔔 هشدارها', callback_data: 'portfolio_alerts' },
          { text: '📤 صادرات', callback_data: 'export_portfolio' }
        ],
        [
          { text: '🔄 تازه‌سازی', callback_data: 'refresh_portfolio' },
          { text: '🔙 بازگشت', callback_data: 'back_to_main' }
        ]
      ]);

      await this.editMessage(userId, loading.message_id!, text, keyboard);

    } catch (error) {
      await errorHandler.handleError(error as Error,
        errorHandler.createContext(userId, undefined, 'portfolio_overview')
      );

      await this.editMessage(userId, loading.message_id!, 
        '❌ خطا در بارگیری پورتفولیو. لطفاً مجدداً تلاش کنید.'
      );
    }
  }

  private async showTokenHoldings(userId: number): Promise<void> {
    const loading = await this.showLoadingMessage(userId, '🪙 در حال بارگیری دارایی‌ها...');

    try {
      const holdings = await this.getTokenHoldings(userId);

      if (holdings.length === 0) {
        await this.editMessage(userId, loading.message_id!, 
          '📭 *هیچ توکنی در پورتفولیو شما یافت نشد*\n\n' +
          'برای خرید توکن از منوی معاملات استفاده کنید.',
          this.createInlineKeyboard([[
            { text: '🛒 شروع معامله', callback_data: 'trading_menu' },
            { text: '🔙 بازگشت', callback_data: 'portfolio_overview' }
          ]])
        );
        return;
      }

      // Sort by value (highest first)
      holdings.sort((a, b) => b.value - a.value);

      let text = `🪙 *دارایی‌های شما* (${holdings.length})\n\n`;

      const keyboard = [];
      
      holdings.slice(0, 10).forEach((token, index) => {
        const pnlIcon = (token.pnl || 0) >= 0 ? '🟢' : '🔴';
        const pnlSign = (token.pnl || 0) >= 0 ? '+' : '';
        
        text += `${index + 1}. *${token.symbol}* (${token.name})\n` +
          `   📊 ${this.formatTokenAmount(token.balance)} توکن\n` +
          `   💰 ${this.formatSOL(token.value)} (${this.formatUSD(token.valueUSD)})\n` +
          `   📈 ${pnlIcon} ${pnlSign}${this.formatSOL(Math.abs(token.pnl || 0))} (${pnlSign}${(token.pnlPercentage || 0).toFixed(2)}%)\n` +
          `   💵 $${token.priceUSD.toFixed(6)} | 24h: ${token.change24h >= 0 ? '🟢' : '🔴'}${token.change24h.toFixed(2)}%\n\n`;

        if (index < 5) {
          keyboard.push([
            { text: `📊 ${token.symbol}`, callback_data: `token_details_${token.address}` },
            { text: `💰 فروش`, callback_data: `sell_token_${token.address}` }
          ]);
        }
      });

      if (holdings.length > 10) {
        text += `... و ${holdings.length - 10} توکن دیگر`;
      }

      keyboard.push([
        { text: '🔄 تازه‌سازی', callback_data: 'token_holdings' },
        { text: '📊 آمار', callback_data: 'portfolio_stats' }
      ]);

      keyboard.push([
        { text: '🔙 بازگشت', callback_data: 'portfolio_overview' }
      ]);

      await this.editMessage(userId, loading.message_id!, text, this.createInlineKeyboard(keyboard));

    } catch (error) {
      await errorHandler.handleError(error as Error,
        errorHandler.createContext(userId, undefined, 'token_holdings')
      );

      await this.editMessage(userId, loading.message_id!, 
        '❌ خطا در بارگیری دارایی‌ها. لطفاً مجدداً تلاش کنید.'
      );
    }
  }

  private async showPortfolioStats(userId: number): Promise<void> {
    const loading = await this.showLoadingMessage(userId, '📊 در حال بارگیری آمار...');

    try {
      const stats = await this.getPortfolioStats(userId);
      const detailedStats = await this.getDetailedStats(userId);

      let text = `📊 *آمار کامل پورتفولیو*\n\n`;

      // Portfolio Value
      text += `💼 *ارزش پورتفولیو:*\n`;
      text += `💰 ${this.formatSOL(stats.totalValue)}\n`;
      text += `💵 ${this.formatUSD(stats.totalValueUSD)}\n\n`;

      // Performance
      text += `📈 *عملکرد:*\n`;
      const pnlIcon = stats.totalPnL >= 0 ? '🟢' : '🔴';
      const pnlSign = stats.totalPnL >= 0 ? '+' : '';
      text += `💹 کل P&L: ${pnlIcon} ${pnlSign}${this.formatSOL(Math.abs(stats.totalPnL))} (${pnlSign}${stats.totalPnLPercentage.toFixed(2)}%)\n`;
      text += `📅 24h: ${stats.dailyChange >= 0 ? '🟢' : '🔴'}${stats.dailyChange.toFixed(2)}%\n`;
      text += `📅 7d: ${stats.weeklyChange >= 0 ? '🟢' : '🔴'}${stats.weeklyChange.toFixed(2)}%\n`;
      text += `📅 30d: ${stats.monthlyChange >= 0 ? '🟢' : '🔴'}${stats.monthlyChange.toFixed(2)}%\n\n`;

      // Trading Stats
      text += `🔄 *آمار معاملات:*\n`;
      text += `📊 کل معاملات: ${stats.totalTrades}\n`;
      text += `✅ نرخ موفقیت: ${stats.successRate.toFixed(1)}%\n`;
      text += `🎯 بهترین معامله: ${this.formatSOL(stats.bestTrade)}\n`;
      text += `💔 بدترین معامله: ${this.formatSOL(Math.abs(stats.worstTrade))}\n\n`;

      // Holdings Distribution
      text += `🪙 *توزیع دارایی:*\n`;
      text += `🔢 تعداد توکن‌ها: ${stats.totalTokens}\n`;
      text += `💰 میانگین ارزش توکن: ${this.formatSOL(stats.totalValue / (stats.totalTokens || 1))}\n\n`;

      // Additional Stats
      if (detailedStats) {
        text += `📈 *آمار تکمیلی:*\n`;
        text += `🕐 میانگین مدت نگهداری: ${detailedStats.avgHoldTime} روز\n`;
        text += `🔄 معاملات روزانه: ${detailedStats.dailyTrades.toFixed(1)}\n`;
        text += `💎 بزرگترین دارایی: ${detailedStats.largestHolding}%\n`;
        text += `📊 شارپ ریشو: ${detailedStats.sharpeRatio.toFixed(2)}\n`;
      }

      const keyboard = this.createInlineKeyboard([
        [
          { text: '🪙 دارایی‌ها', callback_data: 'token_holdings' },
          { text: '💹 تحلیل P&L', callback_data: 'pnl_analysis' }
        ],
        [
          { text: '📈 تاریخچه', callback_data: 'trade_history' },
          { text: '📤 صادرات گزارش', callback_data: 'export_portfolio' }
        ],
        [
          { text: '🔄 تازه‌سازی', callback_data: 'portfolio_stats' },
          { text: '🔙 بازگشت', callback_data: 'portfolio_overview' }
        ]
      ]);

      await this.editMessage(userId, loading.message_id!, text, keyboard);

    } catch (error) {
      await errorHandler.handleError(error as Error,
        errorHandler.createContext(userId, undefined, 'portfolio_stats')
      );

      await this.editMessage(userId, loading.message_id!, 
        '❌ خطا در بارگیری آمار. لطفاً مجدداً تلاش کنید.'
      );
    }
  }

  private async showTokenDetails(userId: number, tokenAddress: string): Promise<void> {
    const loading = await this.showLoadingMessage(userId, '📊 در حال بارگیری جزئیات توکن...');

    try {
      const tokenData = await this.getTokenDetails(userId, tokenAddress);
      
      if (!tokenData) {
        await this.editMessage(userId, loading.message_id!, 
          '❌ اطلاعات توکن یافت نشد.'
        );
        return;
      }

      const pnlIcon = (tokenData.pnl || 0) >= 0 ? '🟢' : '🔴';
      const pnlSign = (tokenData.pnl || 0) >= 0 ? '+' : '';

      let text = `🪙 *${tokenData.symbol}* (${tokenData.name})\n\n`;

      // Basic Info
      text += `📍 *آدرس:* \`${this.truncateAddress(tokenData.address)}\`\n`;
      text += `📊 *موجودی:* ${this.formatTokenAmount(tokenData.balance)} توکن\n\n`;

      // Value
      text += `💰 *ارزش:*\n`;
      text += `💎 ${this.formatSOL(tokenData.value)}\n`;
      text += `💵 ${this.formatUSD(tokenData.valueUSD)}\n\n`;

      // Price
      text += `💵 *قیمت فعلی:*\n`;
      text += `🪙 ${tokenData.priceSOL.toFixed(8)} SOL\n`;
      text += `💵 $${tokenData.priceUSD.toFixed(6)}\n\n`;

      // Performance
      text += `📈 *عملکرد:*\n`;
      text += `💹 P&L: ${pnlIcon} ${pnlSign}${this.formatSOL(Math.abs(tokenData.pnl || 0))} (${pnlSign}${(tokenData.pnlPercentage || 0).toFixed(2)}%)\n`;
      text += `📅 24h: ${tokenData.change24h >= 0 ? '🟢' : '🔴'}${tokenData.change24h.toFixed(2)}%\n\n`;

      // Market Data
      text += `📊 *داده‌های بازار:*\n`;
      text += `🏦 Market Cap: ${this.formatSOL(tokenData.marketCap)}\n`;
      text += `💧 لیکویدیتی: ${this.formatSOL(tokenData.liquidity)}\n\n`;

      if (tokenData.buyPrice) {
        text += `🛒 *قیمت خرید:* $${tokenData.buyPrice.toFixed(6)}\n`;
      }

      const keyboard = this.createInlineKeyboard([
        [
          { text: '💰 فروش', callback_data: `sell_token_${tokenAddress}` },
          { text: '🛒 خرید بیشتر', callback_data: `buy_more_${tokenAddress}` }
        ],
        [
          { text: '📈 نمودار', callback_data: `chart_${tokenAddress}` },
          { text: '🔔 هشدار', callback_data: `set_alert_${tokenAddress}` }
        ],
        [
          { text: '📋 کپی آدرس', callback_data: `copy_address_${tokenAddress}` },
          { text: '🌐 DEXScreener', callback_data: `dexscreener_${tokenAddress}` }
        ],
        [
          { text: '🔄 تازه‌سازی', callback_data: `token_details_${tokenAddress}` },
          { text: '🔙 بازگشت', callback_data: 'token_holdings' }
        ]
      ]);

      await this.editMessage(userId, loading.message_id!, text, keyboard);

    } catch (error) {
      await errorHandler.handleError(error as Error,
        errorHandler.createContext(userId, undefined, 'token_details', undefined, { tokenAddress })
      );

      await this.editMessage(userId, loading.message_id!, 
        '❌ خطا در بارگیری جزئیات توکن. لطفاً مجدداً تلاش کنید.'
      );
    }
  }

  private async refreshPortfolio(userId: number): Promise<void> {
    const loading = await this.showLoadingMessage(userId, '🔄 در حال تازه‌سازی پورتفولیو...');

    try {
      // Force refresh portfolio data
      await this.forceRefreshPortfolioData(userId);

      await this.editMessage(userId, loading.message_id!, 
        '✅ *پورتفولیو تازه‌سازی شد*\n\n' +
        'آخرین قیمت‌ها و موجودی‌ها بروزرسانی شدند.',
        this.createInlineKeyboard([[
          { text: '📊 مشاهده پورتفولیو', callback_data: 'portfolio_overview' }
        ]])
      );

    } catch (error) {
      await errorHandler.handleError(error as Error,
        errorHandler.createContext(userId, undefined, 'refresh_portfolio')
      );

      await this.editMessage(userId, loading.message_id!, 
        '❌ خطا در تازه‌سازی پورتفولیو. لطفاً مجدداً تلاش کنید.'
      );
    }
  }

  // Helper methods
  private async getTokenHoldings(userId: number): Promise<TokenHolding[]> {
    // This would fetch actual token holdings from wallet/database
    // Mock data for now
    return [
      {
        address: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
        symbol: 'USDC',
        name: 'USD Coin',
        balance: 1000,
        decimals: 6,
        value: 10.5,
        valueUSD: 1000,
        priceSOL: 0.0105,
        priceUSD: 1,
        change24h: 0.1,
        marketCap: 1000000,
        liquidity: 50000,
        buyPrice: 0.95,
        pnl: 0.5,
        pnlPercentage: 5.26
      }
    ];
  }

  private async getPortfolioStats(userId: number): Promise<PortfolioStats> {
    // This would calculate actual portfolio statistics
    return {
      totalValue: 10.5,
      totalValueUSD: 1000,
      totalPnL: 0.5,
      totalPnLPercentage: 5,
      totalTokens: 5,
      dailyChange: 2.5,
      weeklyChange: 8.3,
      monthlyChange: 15.7,
      totalTrades: 25,
      successRate: 72.5,
      bestTrade: 2.5,
      worstTrade: -0.8
    };
  }

  private async getDetailedStats(userId: number): Promise<any> {
    // This would fetch detailed analytics
    return {
      avgHoldTime: 12.5,
      dailyTrades: 1.2,
      largestHolding: 35.5,
      sharpeRatio: 1.85
    };
  }

  private async getTokenDetails(userId: number, tokenAddress: string): Promise<TokenHolding | null> {
    // This would fetch specific token details
    const holdings = await this.getTokenHoldings(userId);
    return holdings.find(h => h.address === tokenAddress) || null;
  }

  private async getSOLBalance(userId: number): Promise<number> {
    // This would fetch actual SOL balance
    return 5.25;
  }

  private async getSOLPriceUSD(): Promise<number> {
    // This would fetch current SOL price
    return 95.50;
  }

  private async forceRefreshPortfolioData(userId: number): Promise<void> {
    // This would trigger a full refresh of portfolio data
    console.log(`Refreshing portfolio data for user ${userId}`);
  }

  // Additional methods to implement
  private async showTradeHistory(userId: number): Promise<void> {
    const text = `📈 *تاریخچه معاملات*\n\nدر حال پیاده‌سازی...`;
    await this.sendMessage(userId, text);
  }

  private async showPnLAnalysis(userId: number): Promise<void> {
    const text = `💹 *تحلیل سود و ضرر*\n\nدر حال پیاده‌سازی...`;
    await this.sendMessage(userId, text);
  }

  private async exportPortfolio(userId: number): Promise<void> {
    const text = `📤 *صادرات پورتفولیو*\n\nدر حال پیاده‌سازی...`;
    await this.sendMessage(userId, text);
  }

  private async showPortfolioAlerts(userId: number): Promise<void> {
    const text = `🔔 *هشدارهای پورتفولیو*\n\nدر حال پیاده‌سازی...`;
    await this.sendMessage(userId, text);
  }

  private async showSellTokenMenu(userId: number, tokenAddress: string): Promise<void> {
    const text = `💰 *فروش توکن*\n\nدر حال پیاده‌سازی...`;
    await this.sendMessage(userId, text);
  }

  private async showBuyMoreMenu(userId: number, tokenAddress: string): Promise<void> {
    const text = `🛒 *خرید بیشتر*\n\nدر حال پیاده‌سازی...`;
    await this.sendMessage(userId, text);
  }

  private async showSetAlertMenu(userId: number, tokenAddress: string): Promise<void> {
    const text = `🔔 *تنظیم هشدار*\n\nدر حال پیاده‌سازی...`;
    await this.sendMessage(userId, text);
  }
}
