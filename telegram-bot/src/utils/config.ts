export interface TelegramBotConfig {
  token: string;
  adminIds: number[];
  supportChatId?: number;
  logChatId?: number;
  
  rateLimiting: {
    enabled: boolean;
    generalLimit: number;
    commandLimit: number;
    adminLimit: number;
  };
  
  maintenance: {
    enabled: boolean;
    message?: string;
    allowedUsers?: number[];
  };
  
  features: {
    trading: boolean;
    portfolio: boolean;
    alerts: boolean;
    analytics: boolean;
    autoSnipe: boolean;
  };
  
  trading: {
    maxPositionSize: number;
    defaultSlippage: number;
    maxSlippage: number;
    minBalance: number;
    maxTransactionsPerHour: number;
    allowedNetworks: string[];
  };
}

export class ConfigManager {
  private config: TelegramBotConfig | null = null;

  constructor() {
    // Don't load config in constructor - wait for explicit call
  }

  private loadConfig(): TelegramBotConfig {
    console.log('🔧 Loading Telegram bot configuration...');
    console.log('🔍 Environment check:');
    console.log('  - TELEGRAM_BOT_TOKEN:', process.env.TELEGRAM_BOT_TOKEN ? 'Found' : 'Not found');
    console.log('  - ADMIN_IDS:', process.env.ADMIN_IDS ? 'Found' : 'Not found');
    
    return {
      token: process.env.TELEGRAM_BOT_TOKEN || '',
      adminIds: process.env.ADMIN_IDS ? 
        process.env.ADMIN_IDS.split(',').map(id => parseInt(id.trim())) : [],
      supportChatId: process.env.SUPPORT_CHAT_ID ? 
        parseInt(process.env.SUPPORT_CHAT_ID) : undefined,
      logChatId: process.env.LOG_CHAT_ID ? 
        parseInt(process.env.LOG_CHAT_ID) : undefined,
        
      rateLimiting: {
        enabled: process.env.RATE_LIMITING_ENABLED !== 'false',
        generalLimit: parseInt(process.env.RATE_LIMIT_GENERAL || '20'),
        commandLimit: parseInt(process.env.RATE_LIMIT_COMMAND || '5'),
        adminLimit: parseInt(process.env.RATE_LIMIT_ADMIN || '100')
      },
      
      maintenance: {
        enabled: process.env.MAINTENANCE_MODE === 'true',
        message: process.env.MAINTENANCE_MESSAGE || 'Bot is under maintenance. Please try again later.',
        allowedUsers: []
      },
      
      features: {
        trading: true,
        portfolio: true,
        alerts: true,
        analytics: true,
        autoSnipe: process.env.AUTO_TRADE_ENABLED === 'true'
      },
      
      trading: {
        maxPositionSize: parseFloat(process.env.MAX_POSITION_SIZE || '1.0'),
        defaultSlippage: parseFloat(process.env.DEFAULT_SLIPPAGE || '3.0'),
        maxSlippage: parseFloat(process.env.MAX_SLIPPAGE || '0.20') * 100, // Convert to percentage
        minBalance: parseFloat(process.env.MIN_BALANCE || '0.01'),
        maxTransactionsPerHour: parseInt(process.env.MAX_TRANSACTIONS_PER_HOUR || '10'),
        allowedNetworks: ['mainnet-beta']
      }
    };
  }

  private ensureConfigLoaded(): void {
    if (!this.config) {
      this.config = this.loadConfig();
    }
  }

  public get<K extends keyof TelegramBotConfig>(key: K): TelegramBotConfig[K] {
    this.ensureConfigLoaded();
    return this.config![key];
  }

  public getAll(): TelegramBotConfig {
    this.ensureConfigLoaded();
    return { ...this.config! };
  }

  public update<K extends keyof TelegramBotConfig>(
    key: K, 
    value: TelegramBotConfig[K]
  ): void {
    this.ensureConfigLoaded();
    this.config![key] = value;
  }

  public isFeatureEnabled(feature: keyof TelegramBotConfig['features']): boolean {
    this.ensureConfigLoaded();
    return this.config!.features?.[feature] ?? false;
  }

  public isMaintenanceMode(): boolean {
    this.ensureConfigLoaded();
    return this.config!.maintenance?.enabled ?? false;
  }

  public canUseInMaintenance(userId: number): boolean {
    this.ensureConfigLoaded();
    const allowedUsers = this.config!.maintenance?.allowedUsers ?? [];
    const adminIds = this.config!.adminIds ?? [];
    return allowedUsers.includes(userId) || adminIds.includes(userId);
  }

  public validateTradeAmount(amount: number): { valid: boolean; error?: string } {
    this.ensureConfigLoaded();
    
    if (amount <= 0) {
      return { valid: false, error: 'Amount must be greater than 0' };
    }

    if (amount > this.config!.trading.maxPositionSize) {
      return { 
        valid: false, 
        error: `Amount exceeds maximum position size of ${this.config!.trading.maxPositionSize} SOL` 
      };
    }

    if (amount < this.config!.trading.minBalance) {
      return { 
        valid: false, 
        error: `Amount is below minimum balance of ${this.config!.trading.minBalance} SOL` 
      };
    }

    return { valid: true };
  }
}

export const config = new ConfigManager();
export default config;
