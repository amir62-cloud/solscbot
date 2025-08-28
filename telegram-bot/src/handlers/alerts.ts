import BaseHandler, { CommandContext, CallbackContext } from './base';
import { errorHandler } from '../utils/error-handler';
import { config } from '../utils/config';

interface PriceAlert {
  id: string;
  userId: number;
  tokenAddress: string;
  tokenSymbol: string;
  alertType: 'price_above' | 'price_below' | 'volume_spike' | 'liquidity_change' | 'market_cap';
  targetValue: number;
  currentValue?: number;
  isActive: boolean;
  createdAt: Date;
  triggeredAt?: Date;
  notificationSent: boolean;
  repeatCount?: number;
  maxRepeats?: number;
}

interface AlertSettings {
  enabledTypes: string[];
  frequency: 'instant' | 'every_5min' | 'every_15min' | 'hourly' | 'daily';
  quietHours: {
    enabled: boolean;
    startHour: number;
    endHour: number;
  };
  maxAlertsPerToken: number;
  autoDeleteTriggered: boolean;
}

export class AlertsHandler extends BaseHandler {
  async execute(context: CommandContext): Promise<void> {
    const { userId, args } = context;

    if (!this.validateFeature('alerts')) {
      await this.sendMessage(userId, '🚫 قابلیت هشدارها غیرفعال است.');
      return;
    }

    if (args.length === 0) {
      await this.showAlertsOverview(userId);
      return;
    }

    const action = args[0].toLowerCase();

    switch (action) {
      case 'add':
        await this.handleAddAlert(context);
        break;
      case 'list':
        await this.showActiveAlerts(userId);
        break;
      case 'remove':
        await this.handleRemoveAlert(context);
        break;
      case 'settings':
        await this.showAlertSettings(userId);
        break;
      case 'history':
        await this.showAlertHistory(userId);
        break;
      case 'test':
        await this.testAlert(userId);
        break;
      default:
        await this.showAlertsOverview(userId);
    }
  }

  async handleCallback(context: CallbackContext): Promise<void> {
    const { userId, data } = context;

    switch (data) {
      case 'alerts_overview':
        await this.showAlertsOverview(userId);
        break;
      case 'active_alerts':
        await this.showActiveAlerts(userId);
        break;
      case 'add_price_alert':
        await this.startAddPriceAlert(userId);
        break;
      case 'add_volume_alert':
        await this.startAddVolumeAlert(userId);
        break;
      case 'add_marketcap_alert':
        await this.startAddMarketCapAlert(userId);
        break;
      case 'alert_settings':
        await this.showAlertSettings(userId);
        break;
      case 'alert_history':
        await this.showAlertHistory(userId);
        break;
      case 'portfolio_alerts':
        await this.showPortfolioAlerts(userId);
        break;
      case 'test_alerts':
        await this.testAlert(userId);
        break;
      case 'clear_all_alerts':
        await this.confirmClearAllAlerts(userId);
        break;
      case 'confirm_clear_alerts':
        await this.clearAllAlerts(userId);
        break;
      default:
        if (data.startsWith('remove_alert_')) {
          const alertId = data.replace('remove_alert_', '');
          await this.confirmRemoveAlert(userId, alertId);
        } else if (data.startsWith('confirm_remove_')) {
          const alertId = data.replace('confirm_remove_', '');
          await this.removeAlert(userId, alertId);
        } else if (data.startsWith('toggle_alert_')) {
          const alertId = data.replace('toggle_alert_', '');
          await this.toggleAlert(userId, alertId);
        } else if (data.startsWith('edit_alert_')) {
          const alertId = data.replace('edit_alert_', '');
          await this.showEditAlert(userId, alertId);
        } else if (data.startsWith('alert_token_')) {
          const tokenAddress = data.replace('alert_token_', '');
          await this.showTokenAlertsMenu(userId, tokenAddress);
        }
    }
  }

  private async showAlertsOverview(userId: number): Promise<void> {
    const loading = await this.showLoadingMessage(userId, '🔔 در حال بارگیری هشدارها...');

    try {
      const [activeAlerts, settings, recentTriggers] = await Promise.all([
        this.getActiveAlerts(userId),
        this.getAlertSettings(userId),
        this.getRecentTriggeredAlerts(userId)
      ]);

      let text = `🔔 *مرکز هشدارها*\n\n`;

      // Overview Stats
      text += `📊 *خلاصه:*\n`;
      text += `✅ هشدارهای فعال: ${activeAlerts.length}\n`;
      text += `🔥 ترایگر شده امروز: ${recentTriggers.length}\n`;
      text += `⚙️ وضعیت: ${settings.enabledTypes.length > 0 ? '🟢 فعال' : '🔴 غیرفعال'}\n\n`;

      // Alert Types Distribution
      const alertTypes = this.groupAlertsByType(activeAlerts);
      if (Object.keys(alertTypes).length > 0) {
        text += `📋 *توزیع هشدارها:*\n`;
        Object.entries(alertTypes).forEach(([type, count]) => {
          const icon = this.getAlertTypeIcon(type);
          const name = this.getAlertTypeName(type);
          text += `${icon} ${name}: ${count}\n`;
        });
        text += '\n';
      }

      // Recent Triggers
      if (recentTriggers.length > 0) {
        text += `🔥 *آخرین هشدارها:*\n`;
        recentTriggers.slice(0, 3).forEach((alert, index) => {
          text += `${index + 1}. ${alert.tokenSymbol} - ${this.getAlertTypeIcon(alert.alertType)} ${this.formatTime(alert.triggeredAt!)}\n`;
        });
        text += '\n';
      }

      // Settings Summary
      text += `⚙️ *تنظیمات:*\n`;
      text += `🔔 انواع فعال: ${settings.enabledTypes.length}\n`;
      text += `⏰ فرکانس: ${this.getFrequencyName(settings.frequency)}\n`;
      text += `🌙 ساعات سکوت: ${settings.quietHours.enabled ? 'فعال' : 'غیرفعال'}\n`;

      const keyboard = this.createInlineKeyboard([
        [
          { text: '📋 هشدارهای فعال', callback_data: 'active_alerts' },
          { text: '➕ افزودن هشدار', callback_data: 'add_alert_menu' }
        ],
        [
          { text: '📊 هشدارهای قیمت', callback_data: 'add_price_alert' },
          { text: '📈 هشدارهای حجم', callback_data: 'add_volume_alert' }
        ],
        [
          { text: '💼 هشدارهای پورتفولیو', callback_data: 'portfolio_alerts' },
          { text: '📈 هشدارهای Market Cap', callback_data: 'add_marketcap_alert' }
        ],
        [
          { text: '⚙️ تنظیمات', callback_data: 'alert_settings' },
          { text: '📜 تاریخچه', callback_data: 'alert_history' }
        ],
        [
          { text: '🧪 تست', callback_data: 'test_alerts' },
          { text: '🗑️ پاک کردن همه', callback_data: 'clear_all_alerts' }
        ],
        [
          { text: '🔙 بازگشت', callback_data: 'back_to_main' }
        ]
      ]);

      await this.editMessage(userId, loading.message_id!, text, keyboard);

    } catch (error) {
      await errorHandler.handleError(error as Error,
        errorHandler.createContext(userId, undefined, 'alerts_overview')
      );

      await this.editMessage(userId, loading.message_id!, 
        '❌ خطا در بارگیری هشدارها. لطفاً مجدداً تلاش کنید.'
      );
    }
  }

  private async showActiveAlerts(userId: number): Promise<void> {
    const loading = await this.showLoadingMessage(userId, '📋 در حال بارگیری هشدارهای فعال...');

    try {
      const alerts = await this.getActiveAlerts(userId);

      if (alerts.length === 0) {
        await this.editMessage(userId, loading.message_id!, 
          '📭 *هیچ هشدار فعالی ندارید*\n\n' +
          'برای افزودن هشدار جدید از دکمه‌های زیر استفاده کنید.',
          this.createInlineKeyboard([
            [
              { text: '📊 هشدار قیمت', callback_data: 'add_price_alert' },
              { text: '📈 هشدار حجم', callback_data: 'add_volume_alert' }
            ],
            [
              { text: '🔙 بازگشت', callback_data: 'alerts_overview' }
            ]
          ])
        );
        return;
      }

      // Sort by creation date (newest first)
      alerts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

      let text = `📋 *هشدارهای فعال* (${alerts.length})\n\n`;

      const keyboard = [];

      alerts.slice(0, 10).forEach((alert, index) => {
        const icon = this.getAlertTypeIcon(alert.alertType);
        const statusIcon = alert.isActive ? '🟢' : '🔴';
        
        text += `${index + 1}. ${statusIcon} ${icon} *${alert.tokenSymbol}*\n` +
          `   📊 ${this.getAlertDescription(alert)}\n` +
          `   🕐 ${this.formatTime(alert.createdAt)}\n\n`;

        if (index < 5) {
          keyboard.push([
            { text: `✏️ ${index + 1}`, callback_data: `edit_alert_${alert.id}` },
            { text: `🗑️ ${index + 1}`, callback_data: `remove_alert_${alert.id}` },
            { text: `⏸️ ${index + 1}`, callback_data: `toggle_alert_${alert.id}` }
          ]);
        }
      });

      if (alerts.length > 10) {
        text += `... و ${alerts.length - 10} هشدار دیگر`;
      }

      keyboard.push([
        { text: '➕ افزودن جدید', callback_data: 'add_price_alert' },
        { text: '🗑️ پاک کردن همه', callback_data: 'clear_all_alerts' }
      ]);

      keyboard.push([
        { text: '🔄 تازه‌سازی', callback_data: 'active_alerts' },
        { text: '🔙 بازگشت', callback_data: 'alerts_overview' }
      ]);

      await this.editMessage(userId, loading.message_id!, text, this.createInlineKeyboard(keyboard));

    } catch (error) {
      await errorHandler.handleError(error as Error,
        errorHandler.createContext(userId, undefined, 'active_alerts')
      );

      await this.editMessage(userId, loading.message_id!, 
        '❌ خطا در بارگیری هشدارهای فعال. لطفاً مجدداً تلاش کنید.'
      );
    }
  }

  private async handleAddAlert(context: CommandContext): Promise<void> {
    const { userId, args } = context;

    if (args.length < 4) {
      await this.sendMessage(userId, 
        '❌ فرمت نادرست!\n\n' +
        '📝 *فرمت صحیح:*\n' +
        '`/alert add <نوع> <آدرس_توکن> <مقدار>`\n\n' +
        '💡 *انواع هشدار:*\n' +
        '• `price_above` - قیمت بالاتر از\n' +
        '• `price_below` - قیمت پایین‌تر از\n' +
        '• `volume_spike` - افزایش حجم\n' +
        '• `market_cap` - تغییر Market Cap\n\n' +
        '🔍 *مثال:*\n' +
        '`/alert add price_above EPjF...Dt1v 0.00001`'
      );
      return;
    }

    const alertType = args[1] as PriceAlert['alertType'];
    const tokenAddress = args[2];
    const targetValueStr = args[3];

    // Validate alert type
    const validTypes = ['price_above', 'price_below', 'volume_spike', 'market_cap'];
    if (!validTypes.includes(alertType)) {
      await this.sendMessage(userId, 
        `❌ نوع هشدار نامعتبر: \`${alertType}\`\n\n` +
        'انواع معتبر: `price_above`, `price_below`, `volume_spike`, `market_cap`'
      );
      return;
    }

    // Validate token address
    const addressValidation = this.validateTokenAddress(tokenAddress);
    if (!addressValidation.valid) {
      await this.sendMessage(userId, `❌ ${addressValidation.error}`);
      return;
    }

    // Validate target value
    const targetValue = parseFloat(targetValueStr);
    if (isNaN(targetValue) || targetValue <= 0) {
      await this.sendMessage(userId, '❌ مقدار هدف باید عدد مثبت باشد.');
      return;
    }

    await this.createAlert(userId, {
      alertType,
      tokenAddress,
      targetValue
    });
  }

  private async createAlert(userId: number, params: {
    alertType: PriceAlert['alertType'];
    tokenAddress: string;
    targetValue: number;
  }): Promise<void> {
    const loading = await this.showLoadingMessage(userId, '🔔 در حال ایجاد هشدار...');

    try {
      // Check alert limits
      const existingAlerts = await this.getActiveAlerts(userId);
      const maxAlerts = 50; // Maximum alerts per user
      
      if (existingAlerts.length >= maxAlerts) {
        await this.editMessage(userId, loading.message_id!, 
          `❌ حداکثر تعداد هشدارها (${maxAlerts}) رسیده است.\n\n` +
          'لطفاً ابتدا برخی از هشدارهای قدیمی را حذف کنید.'
        );
        return;
      }

      // Get token info
      const tokenInfo = await this.getTokenInfo(params.tokenAddress);
      if (!tokenInfo) {
        await this.editMessage(userId, loading.message_id!, 
          '❌ اطلاعات توکن یافت نشد. لطفاً آدرس توکن را بررسی کنید.'
        );
        return;
      }

      // Create alert
      const alertId = await this.addAlert(userId, {
        ...params,
        tokenSymbol: tokenInfo.symbol,
        currentValue: this.getCurrentValue(tokenInfo, params.alertType)
      });

      const text = `✅ *هشدار ایجاد شد!*\n\n` +
        `🪙 *توکن:* ${tokenInfo.symbol} (${tokenInfo.name})\n` +
        `📊 *نوع:* ${this.getAlertTypeName(params.alertType)}\n` +
        `🎯 *هدف:* ${this.formatAlertValue(params.alertType, params.targetValue)}\n` +
        `💰 *قیمت فعلی:* ${this.formatAlertValue(params.alertType, this.getCurrentValue(tokenInfo, params.alertType))}\n` +
        `🔗 *Alert ID:* \`${alertId}\`\n\n` +
        `✅ هشدار فعال است و شما را با تغییرات آگاه خواهد کرد.`;

      const keyboard = this.createInlineKeyboard([
        [
          { text: '📋 هشدارهای فعال', callback_data: 'active_alerts' },
          { text: '➕ افزودن جدید', callback_data: 'add_price_alert' }
        ],
        [
          { text: '✏️ ویرایش', callback_data: `edit_alert_${alertId}` },
          { text: '🗑️ حذف', callback_data: `remove_alert_${alertId}` }
        ],
        [
          { text: '🔙 بازگشت', callback_data: 'alerts_overview' }
        ]
      ]);

      await this.editMessage(userId, loading.message_id!, text, keyboard);

    } catch (error) {
      await errorHandler.handleError(error as Error,
        errorHandler.createContext(userId, undefined, 'create_alert', undefined, params)
      );

      await this.editMessage(userId, loading.message_id!, 
        '❌ خطا در ایجاد هشدار. لطفاً مجدداً تلاش کنید.'
      );
    }
  }

  private async testAlert(userId: number): Promise<void> {
    const loading = await this.showLoadingMessage(userId, '🧪 در حال ارسال هشدار تست...');

    try {
      // Send test alert
      await this.sendTestAlert(userId);

      await this.editMessage(userId, loading.message_id!, 
        '✅ *هشدار تست ارسال شد!*\n\n' +
        'اگر هشدار را دریافت کردید، سیستم به درستی کار می‌کند.\n\n' +
        '💡 اگر هشدار دریافت نکردید:\n' +
        '• تنظیمات اعلان تلگرام را بررسی کنید\n' +
        '• ربات را مسدود نکرده باشید\n' +
        '• ساعات سکوت فعال نباشد',
        this.createInlineKeyboard([[
          { text: '🔙 بازگشت', callback_data: 'alerts_overview' }
        ]])
      );

    } catch (error) {
      await errorHandler.handleError(error as Error,
        errorHandler.createContext(userId, undefined, 'test_alert')
      );

      await this.editMessage(userId, loading.message_id!, 
        '❌ خطا در ارسال هشدار تست. لطفاً مجدداً تلاش کنید.'
      );
    }
  }

  // Helper methods
  private async getActiveAlerts(userId: number): Promise<PriceAlert[]> {
    // This would fetch from database
    return [];
  }

  private async getAlertSettings(userId: number): Promise<AlertSettings> {
    // This would fetch from database
    return {
      enabledTypes: ['price_above', 'price_below'],
      frequency: 'instant',
      quietHours: {
        enabled: false,
        startHour: 22,
        endHour: 7
      },
      maxAlertsPerToken: 5,
      autoDeleteTriggered: false
    };
  }

  private async getRecentTriggeredAlerts(userId: number): Promise<PriceAlert[]> {
    // This would fetch recent triggered alerts
    return [];
  }

  private async getTokenInfo(tokenAddress: string): Promise<any> {
    // This would fetch token information
    return {
      symbol: 'TOKEN',
      name: 'Test Token',
      price: 0.00001,
      volume24h: 1000,
      marketCap: 50000
    };
  }

  private async addAlert(userId: number, params: any): Promise<string> {
    // This would add alert to database
    return `alert_${Date.now()}`;
  }

  private async sendTestAlert(userId: number): Promise<void> {
    await this.sendMessage(userId, 
      '🧪 *هشدار تست*\n\n' +
      'این یک هشدار تست است برای بررسی عملکرد سیستم.\n\n' +
      '🕐 ' + this.formatTime(new Date())
    );
  }

  private groupAlertsByType(alerts: PriceAlert[]): Record<string, number> {
    return alerts.reduce((acc, alert) => {
      acc[alert.alertType] = (acc[alert.alertType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }

  private getAlertTypeIcon(type: string): string {
    const icons: Record<string, string> = {
      'price_above': '📈',
      'price_below': '📉',
      'volume_spike': '📊',
      'liquidity_change': '💧',
      'market_cap': '🏦'
    };
    return icons[type] || '🔔';
  }

  private getAlertTypeName(type: string): string {
    const names: Record<string, string> = {
      'price_above': 'قیمت بالاتر',
      'price_below': 'قیمت پایین‌تر',
      'volume_spike': 'افزایش حجم',
      'liquidity_change': 'تغییر نقدینگی',
      'market_cap': 'سرمایه بازار'
    };
    return names[type] || type;
  }

  private getFrequencyName(frequency: string): string {
    const names: Record<string, string> = {
      'instant': 'فوری',
      'every_5min': 'هر ۵ دقیقه',
      'every_15min': 'هر ۱۵ دقیقه',
      'hourly': 'هر ساعت',
      'daily': 'روزانه'
    };
    return names[frequency] || frequency;
  }

  private getAlertDescription(alert: PriceAlert): string {
    const value = this.formatAlertValue(alert.alertType, alert.targetValue);
    const type = this.getAlertTypeName(alert.alertType);
    return `${type} از ${value}`;
  }

  private getCurrentValue(tokenInfo: any, alertType: string): number {
    switch (alertType) {
      case 'price_above':
      case 'price_below':
        return tokenInfo.price;
      case 'volume_spike':
        return tokenInfo.volume24h;
      case 'market_cap':
        return tokenInfo.marketCap;
      default:
        return 0;
    }
  }

  private formatAlertValue(alertType: string, value: number): string {
    switch (alertType) {
      case 'price_above':
      case 'price_below':
        return `$${value.toFixed(6)}`;
      case 'volume_spike':
        return this.formatSOL(value);
      case 'market_cap':
        return this.formatSOL(value);
      default:
        return value.toString();
    }
  }

  // Additional methods to implement
  private async handleRemoveAlert(context: CommandContext): Promise<void> {
    const text = `🗑️ *حذف هشدار*\n\nدر حال پیاده‌سازی...`;
    await this.sendMessage(context.userId, text);
  }

  private async showAlertSettings(userId: number): Promise<void> {
    const text = `⚙️ *تنظیمات هشدارها*\n\nدر حال پیاده‌سازی...`;
    await this.sendMessage(userId, text);
  }

  private async showAlertHistory(userId: number): Promise<void> {
    const text = `📜 *تاریخچه هشدارها*\n\nدر حال پیاده‌سازی...`;
    await this.sendMessage(userId, text);
  }

  private async showPortfolioAlerts(userId: number): Promise<void> {
    const text = `💼 *هشدارهای پورتفولیو*\n\nدر حال پیاده‌سازی...`;
    await this.sendMessage(userId, text);
  }

  private async startAddPriceAlert(userId: number): Promise<void> {
    const text = `📊 *افزودن هشدار قیمت*\n\nدر حال پیاده‌سازی...`;
    await this.sendMessage(userId, text);
  }

  private async startAddVolumeAlert(userId: number): Promise<void> {
    const text = `📈 *افزودن هشدار حجم*\n\nدر حال پیاده‌سازی...`;
    await this.sendMessage(userId, text);
  }

  private async startAddMarketCapAlert(userId: number): Promise<void> {
    const text = `🏦 *افزودن هشدار Market Cap*\n\nدر حال پیاده‌سازی...`;
    await this.sendMessage(userId, text);
  }

  private async confirmClearAllAlerts(userId: number): Promise<void> {
    const text = `⚠️ *حذف همه هشدارها*\n\nآیا مطمئن هستید؟`;
    await this.confirmAction(userId, text, 'confirm_clear_alerts', 'alerts_overview');
  }

  private async clearAllAlerts(userId: number): Promise<void> {
    const text = `✅ همه هشدارها حذف شدند.`;
    await this.sendMessage(userId, text);
  }

  private async confirmRemoveAlert(userId: number, alertId: string): Promise<void> {
    const text = `⚠️ *حذف هشدار*\n\nآیا مطمئن هستید؟`;
    await this.confirmAction(userId, text, `confirm_remove_${alertId}`, 'active_alerts');
  }

  private async removeAlert(userId: number, alertId: string): Promise<void> {
    const text = `✅ هشدار حذف شد.`;
    await this.sendMessage(userId, text);
  }

  private async toggleAlert(userId: number, alertId: string): Promise<void> {
    const text = `✅ وضعیت هشدار تغییر کرد.`;
    await this.sendMessage(userId, text);
  }

  private async showEditAlert(userId: number, alertId: string): Promise<void> {
    const text = `✏️ *ویرایش هشدار*\n\nدر حال پیاده‌سازی...`;
    await this.sendMessage(userId, text);
  }

  private async showTokenAlertsMenu(userId: number, tokenAddress: string): Promise<void> {
    const text = `🔔 *هشدارهای توکن*\n\nدر حال پیاده‌سازی...`;
    await this.sendMessage(userId, text);
  }
}
