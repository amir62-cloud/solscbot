// ⚡ Simplified BotManager - Core functionality only
import { Connection, Keypair, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { EventEmitter } from 'events';
import { RPCManager } from './rpc-manager';
import { PumpExecutor } from './pump-executor';
import { WalletManager, SignatureProvider } from './wallet-manager';
import { CONFIG } from './config';
import bs58 from 'bs58';
import { BN } from '@coral-xyz/anchor';

export interface BotConfig {
  rpcUrl: string;
  walletPrivateKey: string;
  profitTarget: number;
  stopLoss: number;
  buyAmount: number;
  slippage: number;
  priorityFee?: number;
  maxRetries: number;
  retryDelay: number;
  monitoringEnabled: boolean;
  ataReclaimEnabled: boolean;
}

export interface BotStats {
  tradesInitiated: number;
  tradesSucceeded: number;
  tradesFailed: number;
  netProfit: number;
  solBalance: number;
  activePositions: number;
}

export class BotManager extends EventEmitter {
  private connection: Connection | null = null;
  private wallet: Keypair | null = null;
  private pumpExecutor: PumpExecutor | null = null;
  private config: BotConfig;
  private isInitialized = false;
  private rpcManager: RPCManager;

  // Internal stats
  private stats: BotStats = {
    tradesInitiated: 0,
    tradesSucceeded: 0,
    tradesFailed: 0,
    netProfit: 0,
    solBalance: 0,
    activePositions: 0
  };

  constructor(config: BotConfig) {
    super();
    this.config = config;
    this.rpcManager = RPCManager.getInstance(config.rpcUrl);
  }

  /**
   * Initialize RPC Manager separately for early setup
   */
  private async initializeRPCManager(): Promise<void> {
    try {
      // Use RPC URL from config only - no hardcoded fallback
      const { Connection } = await import('@solana/web3.js');
      
      if (!this.config.rpcUrl) {
        throw new Error('RPC URL not provided in config');
      }
      
      this.connection = new Connection(this.config.rpcUrl, {
        commitment: 'confirmed'
      });
      
      console.log(`🌐 RPC connection established: ${this.config.rpcUrl}`);
    } catch (error) {
      console.error('❌ Failed to initialize RPC connection:', error);
      throw error; // Re-throw to prevent bot from starting with invalid RPC
    }
  }

  /**
   * Initialize the bot manager and all components
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      console.log('⚠️ BotManager already initialized');
      return;
    }

    try {
      // Initialize RPC connection first
      await this.initializeRPCManager();

      if (!this.connection) {
        throw new Error('❌ امکان اتصال به RPC وجود ندارد');
      }

      // Initialize wallet
      await this.initializeWallet();

      // Initialize PumpExecutor
      if (this.wallet && this.connection) {
        this.pumpExecutor = new PumpExecutor(this.wallet, this.connection);
        console.log('💰 PumpExecutor initialized');
      }

      this.isInitialized = true;
      console.log('✅ BotManager initialized successfully');

    } catch (error) {
      console.error('❌ Failed to initialize BotManager:', error);
      throw error;
    }
  }

  /**
   * Initialize wallet from private key
   */
  private async initializeWallet(): Promise<void> {
    try {
      if (!this.config.walletPrivateKey) {
        throw new Error('💰 Private key not provided');
      }

      let privateKeyBytes: Buffer;

      try {
        // Try base58 first (most common format)
        privateKeyBytes = Buffer.from(bs58.decode(this.config.walletPrivateKey));
      } catch {
        try {
          // Try base64
          privateKeyBytes = Buffer.from(this.config.walletPrivateKey, 'base64');
        } catch {
          try {
            // Try hex
            privateKeyBytes = Buffer.from(this.config.walletPrivateKey, 'hex');
          } catch {
            throw new Error('💰 Invalid private key format. Use base58, base64, or hex.');
          }
        }
      }

      this.wallet = Keypair.fromSecretKey(privateKeyBytes);
      console.log(`💰 Wallet loaded: ${this.wallet.publicKey.toString()}`);

    } catch (error) {
      console.error('❌ Failed to initialize wallet:', error);
      throw error;
    }
  }

  /**
   * Process buy request from token detector
   */
  async processBuyRequest(request: {
    tokenAddress: string;
    timestamp: number;
    priority: 'immediate' | 'normal';
  }): Promise<{
    success: boolean;
    signature?: string;
    error?: string;
  }> {
    try {
      console.log(`🔥 Processing immediate buy request for ${request.tokenAddress}`);

      // Execute buy with configured amount
      const buyResult = await this.buyToken(
        request.tokenAddress,
        this.config.buyAmount
      );

      if (buyResult.success) {
        console.log('✅ Immediate buy executed successfully:', {
          token: request.tokenAddress,
          signature: buyResult.signature
        });

        this.emit('buySuccess', {
          mint: request.tokenAddress,
          signature: buyResult.signature
        });

        return {
          success: true,
          signature: buyResult.signature
        };
      } else {
        console.log('❌ Buy failed:', buyResult.error);
        
        this.emit('buyFailed', {
          mint: request.tokenAddress,
          error: buyResult.error
        });

        return {
          success: false,
          error: buyResult.error
        };
      }

    } catch (error) {
      console.error('❌ Error processing buy request:', error);
      
      this.emit('buyFailed', {
        mint: request.tokenAddress,
        error: error
      });

      return {
        success: false,
        error: String(error)
      };
    }
  }

  /**
   * Execute buy transaction from ALL wallets simultaneously
   */
  async buyTokenParallel(tokenAddress: string, amount?: number): Promise<{
    success: boolean;
    results: Array<{
      wallet: string;
      success: boolean;
      signature?: string;
      error?: string;
    }>;
    successfulTransactions: number;
    totalAttempts: number;
  }> {
    try {
      if (!this.pumpExecutor) {
        throw new Error('PumpExecutor not initialized');
      }

      const buyAmount = amount || this.config.buyAmount;
      const mint = new PublicKey(tokenAddress);
      
      // دریافت تمام wallet های فعال
      const walletManager = WalletManager.getInstance();
      const signatureProviders = walletManager.getAllSignatureProviders();
      
      if (signatureProviders.length === 0) {
        throw new Error('No active wallets available');
      }

      console.log(`🎯 PARALLEL BUY: ${buyAmount} SOL from ${signatureProviders.length} wallets for ${tokenAddress}`);
      this.stats.tradesInitiated++;

      // اجرای همزمان خرید از تمام wallet ها
      const buyPromises = signatureProviders.map(async (provider: SignatureProvider) => {
        try {
          const result = await this.pumpExecutor!.buyTokens({
            mint,
            amount: new BN(Math.floor(buyAmount * LAMPORTS_PER_SOL)),
            slippagePercent: this.config.slippage,
            signatureProvider: provider // ارسال signature provider
          });

          return {
            wallet: provider.publicKey,
            success: true,
            signature: result.signature
          };
        } catch (error) {
          return {
            wallet: provider.publicKey,
            success: false,
            error: String(error)
          };
        }
      });

      // منتظر تکمیل تمام transaction ها
      const results = await Promise.allSettled(buyPromises);
      
      // تجزیه نتایج
      const processedResults = results.map(result => 
        result.status === 'fulfilled' ? result.value : {
          wallet: 'unknown',
          success: false,
          error: result.reason
        }
      );

      const successfulTransactions = processedResults.filter(r => r.success).length;
      const totalAttempts = processedResults.length;

      console.log(`🎊 PARALLEL RESULT: ${successfulTransactions}/${totalAttempts} successful transactions`);
      
      if (successfulTransactions > 0) {
        this.stats.tradesSucceeded++;
      } else {
        this.stats.tradesFailed++;
      }

      return {
        success: successfulTransactions > 0,
        results: processedResults,
        successfulTransactions,
        totalAttempts
      };

    } catch (error) {
      this.stats.tradesFailed++;
      console.error('❌ Parallel buy failed:', error);
      
      return {
        success: false,
        results: [],
        successfulTransactions: 0,
        totalAttempts: 0
      };
    }
  }

  /**
   * Execute buy transaction
   */
  async buyToken(tokenAddress: string, amount?: number): Promise<{
    success: boolean;
    signature?: string;
    error?: string;
  }> {
    try {
      if (!this.pumpExecutor) {
        throw new Error('PumpExecutor not initialized');
      }

      this.stats.tradesInitiated++;

      const buyAmount = amount || this.config.buyAmount;
      console.log(`🛒 Buying ${buyAmount} SOL worth of ${tokenAddress}`);
      console.log(`💰 Amount in lamports: ${Math.floor(buyAmount * LAMPORTS_PER_SOL)}`);

      const mint = new PublicKey(tokenAddress);

      const result = await this.pumpExecutor.buyTokens({
        mint,
        amount: new BN(Math.floor(buyAmount * LAMPORTS_PER_SOL)),
        slippagePercent: this.config.slippage
      });

      this.stats.tradesSucceeded++;
      console.log(`✅ Buy successful: ${result.signature}`);
      console.log(`💰 Tokens received: ${result.tokensReceived}`);
      
      return {
        success: true,
        signature: result.signature
      };

    } catch (error) {
      this.stats.tradesFailed++;
      console.error('❌ Buy transaction failed:', error);
      
      return {
        success: false,
        error: String(error)
      };
    }
  }

  /**
   * Get bot statistics
   */
  getStats(): BotStats {
    return { ...this.stats };
  }

  /**
   * Get wallet address
   */
  getWalletAddress(): string {
    return this.wallet?.publicKey.toString() || 'Not initialized';
  }

  /**
   * Shutdown bot manager
   */
  async shutdown(): Promise<void> {
    console.log('🛑 Shutting down BotManager...');
    this.isInitialized = false;
    console.log('✅ BotManager shut down');
  }

  /**
   * Test connection and basic functionality
   */
  async testConnection(): Promise<void> {
    console.log('🧪 Testing RPC connection and basic functionality...');
    
    try {
      if (!this.connection || !this.wallet) {
        throw new Error('Connection or wallet not initialized');
      }

      // Test connection
      const balance = await this.connection.getBalance(this.wallet.publicKey);
      console.log(`✅ Connection successful. Wallet balance: ${balance / 1e9} SOL`);
      
      // Test config
      console.log(`📡 RPC Endpoint: ${this.config.rpcUrl}`);
      console.log(`💰 Trade Amount: ${this.config.buyAmount} SOL`);
      console.log(`🎯 Profit Target: ${this.config.profitTarget}%`);
      
    } catch (error) {
      console.error('❌ Connection test failed:', error);
    }
  }
}
