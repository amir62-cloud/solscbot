import TelegramBot, { Message, CallbackQuery } from 'node-telegram-bot-api';
import { errorHandler } from '../utils/error-handler';
import { config } from '../utils/config';

export interface CommandContext {
  bot: TelegramBot;
  msg: Message;
  args: string[];
  userId: number;
  username?: string;
  isAdmin: boolean;
}

export interface CallbackContext {
  bot: TelegramBot;
  query: CallbackQuery;
  data: string;
  userId: number;
  username?: string;
  isAdmin: boolean;
}

export abstract class BaseHandler {
  protected bot: TelegramBot;

  constructor(bot: TelegramBot) {
    this.bot = bot;
  }

  abstract execute(context: CommandContext): Promise<void>;

  protected async sendMessage(
    chatId: number, 
    text: string, 
    options?: any
  ): Promise<void> {
    try {
      await this.bot.sendMessage(chatId, text, {
        parse_mode: 'Markdown',
        disable_web_page_preview: true,
        ...options
      });
    } catch (error) {
      await errorHandler.handleError(error as Error, {
        userId: chatId,
        timestamp: new Date().toISOString(),
        errorType: 'MESSAGE_SEND_ERROR',
        severity: 'medium'
      });
    }
  }

  protected async editMessage(
    chatId: number,
    messageId: number,
    text: string,
    options?: any
  ): Promise<void> {
    try {
      await this.bot.editMessageText(text, {
        chat_id: chatId,
        message_id: messageId,
        parse_mode: 'Markdown',
        disable_web_page_preview: true,
        ...options
      });
    } catch (error) {
      await errorHandler.handleError(error as Error, {
        userId: chatId,
        timestamp: new Date().toISOString(),
        errorType: 'MESSAGE_EDIT_ERROR',
        severity: 'low'
      });
    }
  }

  protected createInlineKeyboard(buttons: Array<Array<{ text: string; callback_data: string }>>): any {
    return {
      reply_markup: {
        inline_keyboard: buttons
      }
    };
  }

  protected validateFeature(feature: string): boolean {
    return config.isFeatureEnabled(feature as any);
  }

  protected formatSOL(amount: number): string {
    if (amount === 0) return '0 SOL';
    if (amount < 0.001) return `${amount.toFixed(6)} SOL`;
    if (amount < 1) return `${amount.toFixed(4)} SOL`;
    return `${amount.toFixed(2)} SOL`;
  }

  protected formatUSD(amount: number): string {
    if (amount === 0) return '$0';
    if (amount < 0.01) return `$${amount.toFixed(4)}`;
    if (amount < 1) return `$${amount.toFixed(3)}`;
    return `$${amount.toFixed(2)}`;
  }

  protected formatPercentage(value: number): string {
    const formatted = value.toFixed(2);
    return value >= 0 ? `+${formatted}%` : `${formatted}%`;
  }

  protected formatTokenAmount(amount: number): string {
    if (amount === 0) return '0';
    if (amount < 1) return amount.toFixed(6);
    if (amount < 1000) return amount.toFixed(2);
    if (amount < 1000000) return `${(amount / 1000).toFixed(1)}K`;
    return `${(amount / 1000000).toFixed(1)}M`;
  }

  protected truncateAddress(address: string, start = 4, end = 4): string {
    if (address.length <= start + end) return address;
    return `${address.slice(0, start)}...${address.slice(-end)}`;
  }

  protected async showMainMenu(chatId: number): Promise<void> {
    const text = `🤖 *Solana Sniper Bot*\n\n` +
      `خوش آمدید! از منوی زیر یکی از گزینه‌ها را انتخاب کنید:`;

    const keyboard = this.createInlineKeyboard([
      [
        { text: '💰 کیف پول', callback_data: 'wallet_menu' },
        { text: '📊 پورتفولیو', callback_data: 'portfolio_menu' }
      ],
      [
        { text: '🎯 تنظیمات اسنایپ', callback_data: 'snipe_settings' },
        { text: '📈 معاملات', callback_data: 'trading_menu' }
      ],
      [
        { text: '🔔 هشدارها', callback_data: 'alerts_menu' },
        { text: '📋 تاریخچه', callback_data: 'history_menu' }
      ],
      [
        { text: '⚙️ تنظیمات', callback_data: 'settings_menu' },
        { text: '❓ راهنما', callback_data: 'help_menu' }
      ]
    ]);

    await this.sendMessage(chatId, text, keyboard);
  }

  protected async showLoadingMessage(chatId: number, text = '⏳ در حال پردازش...', messageId?: number): Promise<Message> {
    if (messageId) {
      await this.editMessage(chatId, messageId, text);
      return { message_id: messageId } as Message;
    } else {
      return await this.bot.sendMessage(chatId, text, { parse_mode: 'Markdown' });
    }
  }

  protected getErrorEmoji(severity: string): string {
    switch (severity) {
      case 'critical': return '🚨';
      case 'high': return '⚠️';
      case 'medium': return '⚡';
      default: return 'ℹ️';
    }
  }

  protected getSuccessMessage(): string {
    const messages = [
      '✅ عملیات با موفقیت انجام شد!',
      '🎉 انجام شد!',
      '✨ موفق!',
      '👍 بله، انجام شد!'
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  }

  protected async confirmAction(
    chatId: number,
    message: string,
    confirmCallback: string,
    cancelCallback: string = 'cancel'
  ): Promise<void> {
    const keyboard = this.createInlineKeyboard([
      [
        { text: '✅ تأیید', callback_data: confirmCallback },
        { text: '❌ لغو', callback_data: cancelCallback }
      ]
    ]);

    await this.sendMessage(chatId, message, keyboard);
  }

  // Helper method for pagination
  protected createPaginationKeyboard(
    currentPage: number,
    totalPages: number,
    baseCallback: string
  ): any {
    const buttons = [];
    
    if (totalPages > 1) {
      const row = [];
      
      if (currentPage > 1) {
        row.push({ text: '⬅️', callback_data: `${baseCallback}_${currentPage - 1}` });
      }
      
      row.push({ 
        text: `${currentPage}/${totalPages}`, 
        callback_data: 'page_info' 
      });
      
      if (currentPage < totalPages) {
        row.push({ text: '➡️', callback_data: `${baseCallback}_${currentPage + 1}` });
      }
      
      buttons.push(row);
    }
    
    buttons.push([{ text: '🔙 بازگشت', callback_data: 'back_to_main' }]);
    
    return this.createInlineKeyboard(buttons);
  }

  // Helper method for time formatting
  protected formatTime(date: Date): string {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days} روز پیش`;
    if (hours > 0) return `${hours} ساعت پیش`;
    if (minutes > 0) return `${minutes} دقیقه پیش`;
    return `${seconds} ثانیه پیش`;
  }

  // Validation helpers
  protected validateSOLAmount(amount: string): { valid: boolean; value?: number; error?: string } {
    const parsed = parseFloat(amount);
    
    if (isNaN(parsed)) {
      return { valid: false, error: 'مقدار نامعتبر است' };
    }
    
    if (parsed <= 0) {
      return { valid: false, error: 'مقدار باید بیشتر از صفر باشد' };
    }
    
    const validation = config.validateTradeAmount(parsed);
    if (!validation.valid) {
      return { valid: false, error: validation.error };
    }
    
    return { valid: true, value: parsed };
  }

  protected validatePercentage(percentage: string): { valid: boolean; value?: number; error?: string } {
    const parsed = parseFloat(percentage);
    
    if (isNaN(parsed)) {
      return { valid: false, error: 'درصد نامعتبر است' };
    }
    
    if (parsed < 0.1 || parsed > 100) {
      return { valid: false, error: 'درصد باید بین 0.1 تا 100 باشد' };
    }
    
    return { valid: true, value: parsed };
  }

  protected validateTokenAddress(address: string): { valid: boolean; error?: string } {
    // Basic Solana address validation
    if (!address || address.length < 32 || address.length > 44) {
      return { valid: false, error: 'آدرس توکن نامعتبر است' };
    }
    
    // Check if it's base58
    const base58Regex = /^[1-9A-HJ-NP-Za-km-z]+$/;
    if (!base58Regex.test(address)) {
      return { valid: false, error: 'آدرس توکن باید در فرمت base58 باشد' };
    }
    
    return { valid: true };
  }
}

export default BaseHandler;
