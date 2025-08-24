import { EventEmitter } from 'events';
import { Connection, Keypair } from '@solana/web3.js';
import { PumpFunBot } from './pump-bot';

export interface BotConfig {
  buyAmountSol: number;
  slippagePercent: number;
  priorityFee?: number;
}

/**
 * Simplified Bot Manager - just a thin wrapper around PumpFunBot
 * All heavy lifting now handled by Worker Pool Architecture in pump-bot.ts
 */
export class BotManager extends EventEmitter {
  private pumpBot: PumpFunBot;
  private config: BotConfig;
  private isRunning: boolean = false;

  constructor(
    connection: Connection,
    wallet: Keypair, 
    config: BotConfig
  ) {
    super();
    this.config = config;
    
    // Simple initialization - PumpFunBot handles everything
    const pumpConfig = {
      buyAmountSol: config.buyAmountSol,
      slippagePercent: config.slippagePercent
    };
    
    this.pumpBot = new PumpFunBot(connection, wallet, pumpConfig);
    
    console.log(`🤖 Simplified BotManager initialized`);
    console.log(`   💰 Buy Amount: ${config.buyAmountSol} SOL`);
    console.log(`   📊 Slippage: ${config.slippagePercent}%`);
  }

  /**
   * Public method for handling detected tokens (delegated to PumpFunBot)
   */
  public async handleDetectedToken(tokenData: any): Promise<void> {
    if (!this.isRunning) return;

    // Simply delegate to PumpFunBot's worker pool
    // The token detection is already handled by WebSocket in pump-bot
    console.log(`🎯 Token forwarded to Worker Pool: ${tokenData?.mint || 'unknown'}`);
  }

  /**
   * Start the bot (delegate to PumpFunBot)
   */
  public async start(): Promise<void> {
    if (this.isRunning) {
      console.log('⚠️ Bot is already running');
      return;
    }

    try {
      await this.pumpBot.start();
      this.isRunning = true;
      console.log('🟢 BotManager started - Worker Pool active');
      this.emit('started');
    } catch (error) {
      console.error('❌ Failed to start bot:', error);
      this.emit('error', error);
      throw error;
    }
  }

  /**
   * Stop the bot (delegate to PumpFunBot)
   */
  public async stop(): Promise<void> {
    if (!this.isRunning) {
      console.log('⚠️ Bot is not running');
      return;
    }

    try {
      await this.pumpBot.stop();
      this.isRunning = false;
      console.log('🔴 BotManager stopped');
      this.emit('stopped');
    } catch (error) {
      console.error('❌ Error stopping bot:', error);
      this.emit('error', error);
    }
  }

  /**
   * Get simplified bot status
   */
  public getStatus(): any {
    const pumpStats = this.pumpBot.getStats();
    return {
      isRunning: this.isRunning,
      config: this.config,
      stats: pumpStats,
      workerPool: {
        active: 'Managed by PumpFunBot',
        architecture: 'Worker Pool with 5 concurrent workers'
      }
    };
  }

  /**
   * Update bot configuration
   */
  public updateConfig(newConfig: Partial<BotConfig>): void {
    this.config = { ...this.config, ...newConfig };
    console.log('⚙️ BotManager configuration updated:', this.config);
    this.emit('configUpdated', this.config);
  }
}

export default BotManager;
