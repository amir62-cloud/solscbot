import BaseHandler, { CommandContext } from './base';
import { config } from '../utils/config';

export class CommandHandler extends BaseHandler {
  async execute(context: CommandContext): Promise<void> {
    const { bot, msg, userId, username, isAdmin } = context;

    if (config.isMaintenanceMode() && !config.canUseInMaintenance(userId)) {
      await this.sendMessage(userId, `🔧 *حالت تعمیر*\n\n${config.get('maintenance').message}`);
      return;
    }

    const welcomeText = `🎉 *خوش آمدید به Solana Sniper Bot!*\n\n` +
      `سلام ${msg?.from?.first_name || username || 'کاربر عزیز'}! 👋\n\n` +
      `🚀 *امکانات این ربات:*\n` +
      `• 🎯 اسنایپ خودکار توکن‌های جدید\n` +
      `• 💰 مدیریت کیف پول\n` +
      `• 📊 نمایش پورتفولیو\n` +
      `• 🔔 هشدارهای هوشمند\n` +
      `• 📈 تحلیل‌های بازار\n\n` +
      `🛡️ *امنیت بالا:* کلیدهای شما محلی ذخیره می‌شوند\n` +
      `⚡ *سرعت بالا:* اتصال مستقیم به شبکه سولانا\n\n` +
      `برای شروع، دکمه منو را فشار دهید! 👇`;

    await this.showMainMenu(userId);
    await this.sendMessage(userId, welcomeText);

    // Log new user
    console.log(`📝 New user started bot: ${userId} (${username || 'no username'})`);
  }
}

export class HelpHandler extends BaseHandler {
  async execute(context: CommandContext): Promise<void> {
    const { userId } = context;

    const helpText = `📚 *راهنمای استفاده*\n\n` +
      `🤖 *دستورات اصلی:*\n` +
      `/start - شروع ربات\n` +
      `/help - نمایش راهنما\n` +
      `/wallet - مدیریت کیف پول\n` +
      `/portfolio - نمایش پورتفولیو\n` +
      `/snipe <آدرس> <مقدار> - اسنایپ توکن\n` +
      `/stop - توقف اسنایپ\n` +
      `/balance - موجودی کیف پول\n` +
      `/settings - تنظیمات\n\n` +
      
      `💰 *دستورات معاملاتی:*\n` +
      `/buy <آدرس> <مقدار> - خرید توکن\n` +
      `/sell <آدرس> <درصد> - فروش توکن\n` +
      `/track <آدرس> - ردیابی توکن\n` +
      `/untrack <آدرس> - حذف ردیابی\n\n` +
      
      `📊 *دستورات تحلیل:*\n` +
      `/analyze <آدرس> - تحلیل توکن\n` +
      `/chart <آدرس> - نمودار قیمت\n` +
      `/alerts - مدیریت هشدارها\n\n` +
      
      `⚙️ *نکات مهم:*\n` +
      `• همیشه مقدار کمی برای شروع تست کنید\n` +
      `• slippage را بر اساس شرایط بازار تنظیم کنید\n` +
      `• از stop loss استفاده کنید\n` +
      `• قبل از خرید، پروژه را بررسی کنید\n\n` +
      
      `🔒 *امنیت:*\n` +
      `• هرگز کلید خصوصی خود را به اشتراک نگذارید\n` +
      `• فقط از منابع معتبر توکن خریداری کنید\n` +
      `• همیشه backup از کیف پول داشته باشید`;

    const keyboard = this.createInlineKeyboard([
      [
        { text: '🎯 شروع اسنایپ', callback_data: 'start_snipe' },
        { text: '💰 کیف پول', callback_data: 'wallet_menu' }
      ],
      [
        { text: '📊 پورتفولیو', callback_data: 'portfolio_menu' },
        { text: '⚙️ تنظیمات', callback_data: 'settings_menu' }
      ],
      [
        { text: '🔙 بازگشت به منو اصلی', callback_data: 'back_to_main' }
      ]
    ]);

    await this.sendMessage(userId, helpText, keyboard);
  }
}

export class StatusHandler extends BaseHandler {
  async execute(context: CommandContext): Promise<void> {
    const { userId, isAdmin } = context;

    if (!isAdmin) {
      await this.sendMessage(userId, '🚫 شما دسترسی به این دستور ندارید.');
      return;
    }

    const loading = await this.showLoadingMessage(userId, '📊 در حال بررسی وضعیت سیستم...');

    // Get system status (this would connect to your main bot)
    const systemStatus = await this.getSystemStatus();

    const statusText = `📊 *وضعیت سیستم*\n\n` +
      `🤖 *ربات تلگرام:* ${systemStatus.telegramBot ? '🟢 فعال' : '🔴 غیرفعال'}\n` +
      `🎯 *اسنایپر بات:* ${systemStatus.sniperBot ? '🟢 فعال' : '🔴 غیرفعال'}\n` +
      `🌐 *اتصال RPC:* ${systemStatus.rpcConnection ? '🟢 متصل' : '🔴 قطع'}\n` +
      `💰 *سرویس کیف پول:* ${systemStatus.walletService ? '🟢 فعال' : '🔴 غیرفعال'}\n\n` +
      
      `📈 *آمار:*\n` +
      `👥 کاربران فعال: ${systemStatus.stats.activeUsers}\n` +
      `💹 معاملات امروز: ${systemStatus.stats.todayTrades}\n` +
      `💰 حجم معاملات: ${this.formatSOL(systemStatus.stats.volumeToday)}\n` +
      `🎯 توکن‌های ردیابی شده: ${systemStatus.stats.trackedTokens}\n\n` +
      
      `⚡ *عملکرد:*\n` +
      `🖥️ CPU: ${systemStatus.performance.cpu}%\n` +
      `💾 RAM: ${systemStatus.performance.memory}%\n` +
      `💿 Storage: ${systemStatus.performance.disk}%\n` +
      `🌐 Network: ${systemStatus.performance.network} ms\n\n` +
      
      `🕐 *آخرین بروزرسانی:* ${this.formatTime(new Date())}`;

    const keyboard = this.createInlineKeyboard([
      [
        { text: '🔄 تازه‌سازی', callback_data: 'refresh_status' },
        { text: '📊 گزارش کامل', callback_data: 'full_report' }
      ],
      [
        { text: '⚙️ تنظیمات سیستم', callback_data: 'system_settings' },
        { text: '📋 لاگ‌ها', callback_data: 'view_logs' }
      ],
      [
        { text: '🔙 بازگشت', callback_data: 'back_to_main' }
      ]
    ]);

    await this.editMessage(userId, loading.message_id!, statusText, keyboard);
  }

  private async getSystemStatus() {
    // This would connect to your main sniper bot and get real status
    // For now, we'll return mock data
    return {
      telegramBot: true,
      sniperBot: true, // This would check if your main bot is running
      rpcConnection: true,
      walletService: true,
      stats: {
        activeUsers: 156,
        todayTrades: 23,
        volumeToday: 45.67,
        trackedTokens: 89
      },
      performance: {
        cpu: 23,
        memory: 67,
        disk: 45,
        network: 120
      }
    };
  }
}

export class StatsHandler extends BaseHandler {
  async execute(context: CommandContext): Promise<void> {
    const { userId } = context;

    const loading = await this.showLoadingMessage(userId, '📊 در حال آماده‌سازی آمار...');

    // Get user stats (this would connect to your database)
    const userStats = await this.getUserStats(userId);

    const statsText = `📊 *آمار شخصی شما*\n\n` +
      `💹 *معاملات:*\n` +
      `📈 کل معاملات: ${userStats.totalTrades}\n` +
      `✅ موفق: ${userStats.successfulTrades} (${userStats.successRate}%)\n` +
      `❌ ناموفق: ${userStats.failedTrades}\n` +
      `💰 حجم کل: ${this.formatSOL(userStats.totalVolume)}\n\n` +
      
      `🎯 *اسنایپ:*\n` +
      `🚀 اسنایپ‌های موفق: ${userStats.successfulSnipes}\n` +
      `⏱️ میانگین زمان: ${userStats.avgExecutionTime}ms\n` +
      `🏆 بهترین سود: ${this.formatPercentage(userStats.bestProfit)}\n` +
      `📉 بدترین ضرر: ${this.formatPercentage(userStats.worstLoss)}\n\n` +
      
      `💰 *سودآوری:*\n` +
      `💵 کل سود/ضرر: ${this.formatSOL(userStats.totalPnL)}\n` +
      `📊 ROI: ${this.formatPercentage(userStats.roi)}\n` +
      `💎 دارایی فعلی: ${this.formatSOL(userStats.currentValue)}\n\n` +
      
      `📅 *امروز:*\n` +
      `💹 معاملات: ${userStats.todayTrades}\n` +
      `💰 حجم: ${this.formatSOL(userStats.todayVolume)}\n` +
      `📈 سود/ضرر: ${this.formatSOL(userStats.todayPnL)}\n\n` +
      
      `🕐 *عضو شده:* ${this.formatTime(userStats.joinDate)}\n` +
      `🔥 *روزهای فعال:* ${userStats.activeDays}`;

    const keyboard = this.createInlineKeyboard([
      [
        { text: '📈 نمودار عملکرد', callback_data: 'performance_chart' },
        { text: '📊 آمار تفصیلی', callback_data: 'detailed_stats' }
      ],
      [
        { text: '💼 پورتفولیو', callback_data: 'portfolio_menu' },
        { text: '📋 تاریخچه', callback_data: 'history_menu' }
      ],
      [
        { text: '🔙 بازگشت', callback_data: 'back_to_main' }
      ]
    ]);

    await this.editMessage(userId, loading.message_id!, statsText, keyboard);
  }

  private async getUserStats(userId: number) {
    // This would fetch real user stats from database
    return {
      totalTrades: 156,
      successfulTrades: 89,
      failedTrades: 67,
      successRate: 57.1,
      totalVolume: 234.56,
      successfulSnipes: 34,
      avgExecutionTime: 1250,
      bestProfit: 156.7,
      worstLoss: -45.2,
      totalPnL: 67.89,
      roi: 28.9,
      currentValue: 345.67,
      todayTrades: 8,
      todayVolume: 12.34,
      todayPnL: 4.56,
      joinDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
      activeDays: 25
    };
  }
}
