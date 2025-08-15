// Centralized configuration service
import * as dotenv from 'dotenv';
import { StartupConfig, IConfigService } from '../types/index';

// Load environment variables once
dotenv.config({ path: '.env' });

class ConfigService implements IConfigService {
    private cachedConfig: StartupConfig | null = null;

    getConfig(): StartupConfig {
        if (this.cachedConfig) {
            return this.cachedConfig;
        }

        const config: StartupConfig = {
            walletPrivateKey: process.env.WALLET_PRIVATE_KEY || '',
            rpcHttpList: [process.env.RPC_URL || 'https://api.mainnet-beta.solana.com'],
            rpcWsList: [process.env.RPC_WS_URL || 'wss://api.mainnet-beta.solana.com'],
            rpcHttpIndex: 0,
            rpcWsIndex: 0,
            tradeAmount: Number(process.env.BUY_AMOUNT) || 0.1,
            buySlippage: Number(process.env.SLIPPAGE) || 1,
            sellSlippage: Number(process.env.SLIPPAGE) || 1,
            maxRetries: Number(process.env.MAX_RETRIES) || 3,
            profitTarget: Number(process.env.PROFIT_TARGET) || 50,
            stopLoss: Number(process.env.STOP_LOSS) || -20,
            maxPositions: Number(process.env.MAX_POSITIONS) || 5,
            tradeTimeout: Number(process.env.TRADE_TIMEOUT) || 30000,
            monitoringInterval: Number(process.env.MONITORING_INTERVAL) || 60000,
            telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || '',
            telegramChatId: process.env.TELEGRAM_CHAT_ID || '',
            autoTradeEnabled: process.env.AUTO_TRADE_ENABLED === 'true',
            enableLogs: process.env.ENABLE_LOGS !== 'false',
            enableTelegram: process.env.ENABLE_TELEGRAM === 'true',
            // Legacy compatibility
            rpcUrl: process.env.RPC_URL || 'https://api.mainnet-beta.solana.com',
            buyAmount: Number(process.env.BUY_AMOUNT) || 0.1,
            slippage: Number(process.env.SLIPPAGE) || 1,
            priorityFee: Number(process.env.PRIORITY_FEE) || 0.001
        };

        if (!this.validateConfig(config)) {
            throw new Error('❌ Invalid configuration');
        }

        this.cachedConfig = config;
        return config;
    }

    updateConfig(newConfig: Partial<StartupConfig>): void {
        if (this.cachedConfig) {
            this.cachedConfig = { ...this.cachedConfig, ...newConfig };
        } else {
            // Force reload from environment with new values
            this.cachedConfig = null;
        }
    }

    validateConfig(config?: StartupConfig): boolean {
        const configToValidate = config || this.getConfig();
        
        // Validate critical configuration
        if (!configToValidate.walletPrivateKey) {
            console.error('❌ WALLET_PRIVATE_KEY environment variable is required');
            return false;
        }

        if (!configToValidate.telegramBotToken) {
            console.warn('⚠️ TELEGRAM_BOT_TOKEN not provided - Telegram features disabled');
        }

        // Validate numeric ranges
        if (configToValidate.profitTarget <= 0) {
            console.error('❌ PROFIT_TARGET must be positive');
            return false;
        }

        if (configToValidate.stopLoss >= 0) {
            console.error('❌ STOP_LOSS must be negative');
            return false;
        }

        if (configToValidate.buyAmount <= 0) {
            console.error('❌ BUY_AMOUNT must be positive');
            return false;
        }

        if (configToValidate.slippage < 0 || configToValidate.slippage > 100) {
            console.error('❌ SLIPPAGE must be between 0 and 100');
            return false;
        }

        if (configToValidate.priorityFee && (configToValidate.priorityFee < 0 || configToValidate.priorityFee > 1)) {
            console.error('❌ PRIORITY_FEE must be between 0 and 1 SOL');
            return false;
        }

        return true;
    }

    clearCache(): void {
        this.cachedConfig = null;
    }
}

// Export singleton instance
export const configService = new ConfigService();

// Convenience function for backward compatibility
export function getConfig(): StartupConfig {
    return configService.getConfig();
}

export function validateEnvironment(): void {
    const required = ['WALLET_PRIVATE_KEY'];
    const missing = required.filter(key => !process.env[key]);
    
    if (missing.length > 0) {
        console.error('❌ Missing required environment variables:', missing.join(', '));
        console.error('Please check your .env file or environment configuration');
        process.exit(1);
    }
}
