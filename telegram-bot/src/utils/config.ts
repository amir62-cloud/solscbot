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
  private config: TelegramBotConfig;

  constructor() {
    this.config = this.loadConfig();
  }

  private loadConfig(): TelegramBotConfig {
    return {
      token: process.env.TELEGRAM_BOT_TOKEN || '',
      adminIds: process.env.ADMIN_IDS ? 
        process.env.ADMIN_IDS.split(',').map(id => parseInt(id.trim())) : [],
      supportChatId: process.env.SUPPORT_CHAT_ID ? 
        parseInt(process.env.SUPPORT_CHAT_ID) : undefined,
      logChatId: process.env.LOG_CHAT_ID ? 
        parseInt(process.env.LOG_CHAT_ID) : undefined,
        
      rateLimiting: {
        enabled: true,
        generalLimit: 20,
        commandLimit: 10,
        adminLimit: 100
      },
      
      maintenance: {
        enabled: false,
        message: 'Bot is under maintenance. Please try again later.',
        allowedUsers: []
      },
      
      features: {
        trading: true,
        portfolio: true,
        alerts: true,
        analytics: true,
        autoSnipe: false
      },
      
      trading: {
        maxPositionSize: 10,
        defaultSlippage: 1,
        maxSlippage: 20,
        minBalance: 0.01,
        maxTransactionsPerHour: 50,
        allowedNetworks: ['mainnet-beta']
      }
    };
  }

  public get<K extends keyof TelegramBotConfig>(key: K): TelegramBotConfig[K] {
    return this.config[key];
  }

  public getAll(): TelegramBotConfig {
    return { ...this.config };
  }

  public update<K extends keyof TelegramBotConfig>(
    key: K, 
    value: TelegramBotConfig[K]
  ): void {
    this.config[key] = value;
  }

  public isFeatureEnabled(feature: keyof TelegramBotConfig['features']): boolean {
    return this.config.features?.[feature] ?? false;
  }

  public isMaintenanceMode(): boolean {
    return this.config.maintenance?.enabled ?? false;
  }

  public canUseInMaintenance(userId: number): boolean {
    const allowedUsers = this.config.maintenance?.allowedUsers ?? [];
    const adminIds = this.config.adminIds ?? [];
    return allowedUsers.includes(userId) || adminIds.includes(userId);
  }

  public validateTradeAmount(amount: number): { valid: boolean; error?: string } {
    if (amount <= 0) {
      return { valid: false, error: 'Amount must be greater than 0' };
    }

    if (amount > this.config.trading.maxPositionSize) {
      return { 
        valid: false, 
        error: `Amount exceeds maximum position size of ${this.config.trading.maxPositionSize} SOL` 
      };
    }

    if (amount < this.config.trading.minBalance) {
      return { 
        valid: false, 
        error: `Amount is below minimum balance of ${this.config.trading.minBalance} SOL` 
      };
    }

    return { valid: true };
  }
}

export const config = new ConfigManager();
export default config;
