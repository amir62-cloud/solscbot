import { createLogger, format, transports } from 'winston';
import TelegramBot from 'node-telegram-bot-api';

interface ErrorContext {
  userId?: number;
  username?: string;
  command?: string;
  messageId?: number;
  timestamp: string;
  errorType: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export class ErrorHandler {
  private logger;
  private bot?: TelegramBot;
  private adminChatIds: number[] = [];

  constructor() {
    this.logger = createLogger({
      level: 'error',
      format: format.combine(
        format.timestamp(),
        format.errors({ stack: true }),
        format.json(),
        format.prettyPrint()
      ),
      transports: [
        new transports.File({ 
          filename: 'logs/telegram-bot-errors.log',
          maxsize: 5242880, // 5MB
          maxFiles: 5
        }),
        new transports.Console({
          format: format.combine(
            format.colorize(),
            format.simple()
          )
        })
      ]
    });
  }

  setBotInstance(bot: TelegramBot) {
    this.bot = bot;
  }

  setAdminChatIds(adminIds: number[]) {
    this.adminChatIds = adminIds;
  }

  async handleError(error: Error, context?: ErrorContext) {
    const errorInfo = {
      message: error.message,
      stack: error.stack,
      name: error.name,
      context: context || {},
      timestamp: new Date().toISOString()
    };

    // Log the error
    this.logger.error('Telegram Bot Error', errorInfo);

    // Determine error severity
    const severity = this.determineSeverity(error);
    
    // Send notification to admins for critical errors
    if (severity === 'critical' || severity === 'high') {
      await this.notifyAdmins(error, context, severity);
    }

    // Send user-friendly message to user if context available
    if (context?.userId && this.bot) {
      await this.sendUserErrorMessage(context.userId, error, severity);
    }

    return errorInfo;
  }

  private determineSeverity(error: Error): 'low' | 'medium' | 'high' | 'critical' {
    const errorMessage = error.message.toLowerCase();
    
    if (errorMessage.includes('unauthorized') || 
        errorMessage.includes('forbidden') ||
        errorMessage.includes('network') ||
        errorMessage.includes('connection')) {
      return 'critical';
    }
    
    if (errorMessage.includes('validation') ||
        errorMessage.includes('invalid') ||
        errorMessage.includes('timeout')) {
      return 'high';
    }
    
    if (errorMessage.includes('rate limit') ||
        errorMessage.includes('not found')) {
      return 'medium';
    }
    
    return 'low';
  }

  private async notifyAdmins(error: Error, context?: ErrorContext, severity?: string) {
    if (!this.bot || this.adminChatIds.length === 0) return;

    const message = `🚨 *${severity?.toUpperCase()} ERROR ALERT*\n\n` +
      `*Error:* \`${error.message}\`\n` +
      `*Time:* ${new Date().toLocaleString()}\n` +
      `*User:* ${context?.username || 'Unknown'} (${context?.userId || 'N/A'})\n` +
      `*Command:* ${context?.command || 'N/A'}\n` +
      `*Type:* ${error.name}\n\n` +
      `*Stack:*\n\`\`\`\n${error.stack?.slice(0, 500) || 'No stack trace'}\`\`\``;

    for (const adminId of this.adminChatIds) {
      try {
        await this.bot.sendMessage(adminId, message, { 
          parse_mode: 'Markdown',
          disable_notification: severity === 'low'
        });
      } catch (notifyError) {
        this.logger.error('Failed to notify admin', { adminId, error: notifyError });
      }
    }
  }

  private async sendUserErrorMessage(userId: number, error: Error, severity: string) {
    if (!this.bot) return;

    let userMessage = '';
    
    switch (severity) {
      case 'critical':
        userMessage = '🚨 *خطای سیستمی رخ داده است*\n\n' +
          'لطفاً چند دقیقه دیگر مجدداً تلاش کنید.\n' +
          'اگر مشکل ادامه داشت، با پشتیبانی تماس بگیرید.';
        break;
      case 'high':
        userMessage = '⚠️ *خطای اعتبارسنجی*\n\n' +
          'لطفاً دستور خود را بررسی کرده و مجدداً تلاش کنید.\n' +
          `خطا: ${error.message}`;
        break;
      case 'medium':
        userMessage = '📢 *اطلاعیه*\n\n' +
          'درخواست شما موقتاً قابل پردازش نیست.\n' +
          'لطفاً کمی صبر کنید و مجدداً تلاش کنید.';
        break;
      default:
        userMessage = '⚡ *خطای کوچک*\n\n' +
          'مشکل کوچکی رخ داده که به زودی برطرف می‌شود.';
    }

    try {
      await this.bot.sendMessage(userId, userMessage, { parse_mode: 'Markdown' });
    } catch (sendError) {
      this.logger.error('Failed to send error message to user', { userId, error: sendError });
    }
  }

  // Handle specific trading errors
  async handleTradingError(error: Error, context: ErrorContext & { tokenAddress?: string, amount?: number }) {
    const tradingContext = {
      ...context,
      errorType: 'TRADING_ERROR',
      severity: 'high' as const
    };

    await this.handleError(error, tradingContext);

    // Send specific trading error message
    if (context.userId && this.bot) {
      const message = `💸 *خطای معاملات*\n\n` +
        `⚠️ معامله با خطا مواجه شد\n` +
        `🪙 توکن: \`${context.tokenAddress?.slice(0, 8) || 'نامشخص'}...\`\n` +
        `💰 مقدار: ${context.amount || 'نامشخص'} SOL\n\n` +
        `💡 *راه‌حل:*\n` +
        `• بالانس کیف پول را بررسی کنید\n` +
        `• تنظیمات slippage را افزایش دهید\n` +
        `• چند دقیقه دیگر تلاش کنید`;

      try {
        await this.bot.sendMessage(context.userId, message, { parse_mode: 'Markdown' });
      } catch (sendError) {
        this.logger.error('Failed to send trading error message', { userId: context.userId, error: sendError });
      }
    }
  }

  // Handle wallet connection errors
  async handleWalletError(error: Error, context: ErrorContext & { walletAddress?: string }) {
    const walletContext = {
      ...context,
      errorType: 'WALLET_ERROR',
      severity: 'medium' as const
    };

    await this.handleError(error, walletContext);

    if (context.userId && this.bot) {
      const message = `👛 *خطای کیف پول*\n\n` +
        `⚠️ مشکل در اتصال به کیف پول\n` +
        `📍 آدرس: \`${context.walletAddress?.slice(0, 8) || 'نامشخص'}...\`\n\n` +
        `💡 *راه‌حل:*\n` +
        `• کلید خصوصی را بررسی کنید\n` +
        `• اتصال شبکه را چک کنید\n` +
        `• دوباره تلاش کنید`;

      try {
        await this.bot.sendMessage(context.userId, message, { parse_mode: 'Markdown' });
      } catch (sendError) {
        this.logger.error('Failed to send wallet error message', { userId: context.userId, error: sendError });
      }
    }
  }

  // Handle rate limit errors
  async handleRateLimitError(error: Error, context: ErrorContext) {
    const rateLimitContext = {
      ...context,
      errorType: 'RATE_LIMIT_ERROR',
      severity: 'medium' as const
    };

    await this.handleError(error, rateLimitContext);

    if (context.userId && this.bot) {
      const message = `⏱️ *محدودیت سرعت*\n\n` +
        `شما خیلی سریع درخواست ارسال کرده‌اید.\n` +
        `لطفاً 30 ثانیه صبر کنید و مجدداً تلاش کنید.\n\n` +
        `⚡ *نکته:* این محدودیت برای محافظت از سیستم است.`;

      try {
        await this.bot.sendMessage(context.userId, message, { parse_mode: 'Markdown' });
      } catch (sendError) {
        this.logger.error('Failed to send rate limit message', { userId: context.userId, error: sendError });
      }
    }
  }

  // Create error context helper
  createContext(
    userId: number,
    username?: string,
    command?: string,
    messageId?: number,
    additionalData?: any
  ): ErrorContext {
    return {
      userId,
      username,
      command,
      messageId,
      timestamp: new Date().toISOString(),
      errorType: 'GENERAL_ERROR',
      severity: 'medium',
      ...additionalData
    };
  }

  // Global unhandled error handlers
  setupGlobalHandlers() {
    process.on('uncaughtException', (error) => {
      this.handleError(error, {
        timestamp: new Date().toISOString(),
        errorType: 'UNCAUGHT_EXCEPTION',
        severity: 'critical'
      });
      process.exit(1);
    });

    process.on('unhandledRejection', (reason, promise) => {
      const error = reason instanceof Error ? reason : new Error(String(reason));
      this.handleError(error, {
        timestamp: new Date().toISOString(),
        errorType: 'UNHANDLED_REJECTION',
        severity: 'high'
      });
    });
  }
}

export const errorHandler = new ErrorHandler();
