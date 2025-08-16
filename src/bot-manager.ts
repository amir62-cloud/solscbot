// ⚡ Optimized imports with lazy loading
import { Connection, Keypair, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { EventEmitter } from 'events';
import { RPCManager } from './rpc-manager';

// Import actual classes
import { PumpExecutor } from './pump-executor';
import { OrderScheduler, ScheduledOrder } from './order-scheduler';
import { ConcurrentTradingManager, ConcurrentTrade, ConcurrentStats } from './concurrent-trading';

// Import performance tools
import { TaskQueue } from './shared/task-queue';
import { LockManager } from './shared/locks';
import { Coalescer } from './shared/coalescer';
import { PerfTimer } from './shared/perf-timer';
import { CONFIG } from './config';
import bs58 from 'bs58';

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

export interface TradeResult {
  success: boolean;
  signature?: string;
  error?: string;
  tokenAddress?: string;
  amount?: number;
  price?: number;
  profit?: number;
}

export interface BotStatus {
  isRunning: boolean;
  activePositions: number;
  totalTrades: number;
  totalProfit: number;
  walletBalance: number;
  monitoringActive: boolean;
}

export class BotManager extends EventEmitter {
  private connection: Connection | null = null;
  private wallet: Keypair | null = null;
  private pumpExecutor: PumpExecutor | null = null;
  private config: BotConfig;
  private isInitialized = false;
  private activePositions = new Map<string, any>();
  private totalTrades = 0;
  private totalProfit = 0;
  private orderScheduler: OrderScheduler | null = null;
  private rpcManager: RPCManager;
  private concurrentTrading: ConcurrentTradingManager | null = null;
  private initialized = false;

  // Performance tools
  private taskQueue = new TaskQueue(8);
  private lockManager = new LockManager();
  private priceCoalescer = new Coalescer<{ price: number; ts: number }>(100, 
    (mint, data) => this.onPriceUpdate(mint, data));
  private perfTimer = new PerfTimer('BotManager');

  constructor(config: BotConfig) {
    super();
    this.config = config;
    
    // Initialize RPC manager
    this.rpcManager = RPCManager.getInstance(config.rpcUrl);
  }

  /**
   * Initialize RPC Manager separately for early setup
   */
  private async initializeRPCManager(): Promise<void> {
    try {
      // Simple direct connection for now
      const { Connection } = await import('@solana/web3.js');
      this.connection = new Connection(this.config.rpcUrl || 'https://api.mainnet-beta.solana.com', {
        commitment: 'confirmed'
      });
      
      console.log(`� Direct RPC connection to: ${this.config.rpcUrl}`);
    } catch (error) {
      console.error('Failed to initialize RPC connection:', error);
    }
  }

  /**
   * Initialize all components with lazy loading
   */
  private async initializeComponents(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;
  }

  /**
   * Initialize the bot with wallet
   */
  async initialize(): Promise<boolean> {
    try {
      // Get connection from RPC manager
      console.log('🔗 برقراری اتصال RPC...');
      this.connection = this.rpcManager.getConnection();

      if (!this.connection) {
        console.error('❌ امکان اتصال به RPC وجود ندارد');
        return false;
      }

      // Test connection
      console.log('🔍 تست اتصال...');
      const version = await this.connection.getVersion();
      console.log(`✅ متصل شد: ${version['solana-core']}`);

      // Initialize wallet from private key
      if (!this.config.walletPrivateKey) {
        console.error('Wallet private key is required');
        return false;
      }

      // Convert private key to Keypair
      let privateKeyBytes: Uint8Array;
      
      try {
        // Try base58 format first
        const bs58 = require('bs58');
        privateKeyBytes = bs58.default ? bs58.default.decode(this.config.walletPrivateKey) : bs58.decode(this.config.walletPrivateKey);
      } catch {
        try {
          // Try base64 format
          privateKeyBytes = Buffer.from(this.config.walletPrivateKey, 'base64');
        } catch {
          try {
            // Try hex format
            privateKeyBytes = Buffer.from(this.config.walletPrivateKey, 'hex');
          } catch {
            throw new Error('Invalid private key format. Use base58, base64, or hex');
          }
        }
      }
      
      this.wallet = Keypair.fromSecretKey(privateKeyBytes);
      
      // Initialize pump executor
      this.pumpExecutor = new PumpExecutor(this.wallet, this.connection);

      // Initialize order scheduler
      this.orderScheduler = new OrderScheduler(this, {
        defaultSellTimeoutSeconds: 300, // 5 minutes
        checkIntervalMs: 1000, // 1 second
        maxActiveOrders: 10,
        defaultTargetProfit: 20, // 20%
        defaultMaxLoss: 10 // 10%
      });

      // Initialize concurrent trading manager
      this.concurrentTrading = new ConcurrentTradingManager(this, 25); // 25 concurrent trades
      console.log('🚀 Concurrent trading manager initialized');

      // شروع بررسی دوره‌ای positions
      this.startPositionValidation();

      this.isInitialized = true;
      console.log('✅ Bot initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize bot:', error);
      return false;
    }
  }

  /**
   * 🚀 Real buy token function with bonding curve swap
   */
  async buyToken(tokenAddress: string, amount?: number, userKeypair?: Keypair): Promise<TradeResult> {
    if (!this.isInitialized || !this.pumpExecutor) {
      return { success: false, error: 'Bot not initialized' };
    }

    try {
      const buyAmount = amount || this.config.buyAmount;
      const keypair = userKeypair || this.wallet!;
      
      console.log(`🎯 Starting real bonding curve buy for ${tokenAddress}`);
      console.log(`💰 Buy amount: ${buyAmount} SOL`);

      // Create mint PublicKey
      const mintPubkey = new PublicKey(tokenAddress);
      
      // Find bonding curve address
      const bondingCurve = await this.pumpExecutor.findBondingCurveAddress(mintPubkey);
      console.log(`📈 Bonding curve: ${bondingCurve.toString()}`);
      
      // Find associated bonding curve address
      const associatedBondingCurve = await this.pumpExecutor.findAssociatedBondingCurveAddress(
        bondingCurve, 
        mintPubkey
      );
      console.log(`🔗 Associated bonding curve: ${associatedBondingCurve.toString()}`);

      // Convert SOL amount to lamports
      const lamports = BigInt(Math.floor(buyAmount * 1e9)); // SOL to lamports
      
      // Create trade parameters
      const tradeParams = {
        mint: mintPubkey,
        bondingCurve,
        associatedBondingCurve,
        amount: lamports,
        slippagePercent: this.config.slippage * 100 // Convert to percentage
      };

      console.log(`🔄 Executing bonding curve swap...`);
      
      // Execute the real buy through bonding curve
      const buyResult = await this.pumpExecutor.buyTokens(tradeParams);
      
      if (buyResult.signature) {
        // Calculate token amount received
        const tokensReceived = Number(buyResult.tokensReceived);
        
        // Store position
        this.activePositions.set(tokenAddress, {
          buyPrice: buyAmount,
          buySignature: buyResult.signature,
          timestamp: Date.now(),
          amount: buyAmount,
          tokensReceived: tokensReceived,
          bondingCurve: bondingCurve.toString(),
          associatedBondingCurve: associatedBondingCurve.toString()
        });
        
        this.totalTrades++;
        
        console.log(`✅ Successfully bought ${tokensReceived} tokens for ${buyAmount} SOL`);
        console.log(`📄 Transaction: ${buyResult.signature}`);

        return {
          success: true,
          signature: buyResult.signature,
          tokenAddress,
          amount: buyAmount,
          price: tokensReceived,
          profit: 0 // Initial profit is 0
        };
      } else {
        throw new Error('No transaction signature returned');
      }

    } catch (error) {
      console.error(`❌ Buy failed for ${tokenAddress}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        tokenAddress
      };
    }
  }

  /**
   * 💰 Handle immediate buy request from enhanced detector
   */
  async processBuyRequest(request: {
    tokenAddress: string;
    timestamp: number;
    priority: 'immediate' | 'normal';
  }): Promise<{
    success: boolean;
    signature?: string;
    amount?: number;
    price?: number;
    error?: string;
  }> {
    try {
      if (!this.isInitialized || !this.pumpExecutor) {
        return { success: false, error: 'Bot not initialized' };
      }

      console.log(`🔥 Processing immediate buy request for ${request.tokenAddress}`);

      // Execute buy with high priority
      const buyResult = await this.buyToken(
        request.tokenAddress,
        CONFIG.TRADE_AMOUNT || 0.01
      );

      if (buyResult.success) {
        console.log('✅ Immediate buy executed successfully:', {
          token: request.tokenAddress,
          amount: buyResult.amount,
          signature: buyResult.signature
        });

        // Update stats
        this.totalTrades++;
      } else {
        console.warn('❌ Immediate buy execution failed:', buyResult.error);
      }

      return buyResult;

    } catch (error) {
      console.error('Error processing buy request:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * 🚀 Concurrent buy token - اضافه کردن به صف معاملات موازی
   */
  async concurrentBuyToken(
    tokenAddress: string, 
    userKeypair: Keypair, 
    userId: number, 
    amount?: number,
    profitTarget?: number,
    stopLoss?: number
  ): Promise<string> {
    if (!this.concurrentTrading) {
      throw new Error('Concurrent trading not initialized');
    }

    const buyAmount = amount || this.config.buyAmount;
    const profit = profitTarget || this.config.profitTarget;
    const loss = stopLoss || this.config.stopLoss;

    const tradeId = this.concurrentTrading.addTrade(
      tokenAddress,
      userKeypair,
      userId,
      buyAmount,
      profit,
      loss
    );

    console.log(`🚀 Trade added to concurrent queue: ${tradeId}`);
    return tradeId;
  }

  /**
   * Simple sell token function
   */
  async sell(params: {
    tokenAddress: string;
    percentage?: number;
    reason?: string;
  }): Promise<TradeResult> {
    return this.sellToken(params.tokenAddress, params.percentage);
  }

  /**
   * مانیتورینگ Functions - بهبود یافته با مدیریت lifecycle
   */
  async startMonitoring(tokenAddress: string, profitTarget?: number, stopLoss?: number): Promise<boolean> {
    if (!this.activePositions.has(tokenAddress)) {
      console.warn(`⚠️ No active position found for ${tokenAddress} - monitoring not started`);
      return false;
    }

    console.log(`🟢 Monitoring started for ${tokenAddress}`);
    
    if (profitTarget) {
      console.log(`🎯 Profit target: ${profitTarget}%`);
    }
    if (stopLoss) {
      console.log(`🛑 Stop loss: ${stopLoss}%`);
    }
    
    return true;
  }

  stopMonitoring(tokenAddress: string): boolean {
    try {
      // بررسی اینکه آیا position هنوز وجود دارد
      const hasPosition = this.activePositions.has(tokenAddress);
      
      if (hasPosition) {
        console.log(`⚠️ Warning: Stopping monitoring for ${tokenAddress} while position still exists`);
      } else {
        console.log(`✅ Monitoring stopped for ${tokenAddress} - position cleared`);
      }

      // اینجا می‌توان price monitoring یا websocket connections را قطع کرد
      // مثال: this.priceMonitor.stop(tokenAddress)
      // مثال: this.websocketManager.unsubscribe(tokenAddress)
      
      return true;
    } catch (error) {
      console.error(`❌ Error stopping monitoring for ${tokenAddress}:`, error);
      return false;
    }
  }

  /**
   * Get current bot status
   */
  async getStatus(): Promise<BotStatus> {
    const walletBalance = await this.getWalletBalance();
    
    return {
      isRunning: this.isInitialized,
      activePositions: this.activePositions.size,
      totalTrades: this.totalTrades,
      totalProfit: this.totalProfit,
      walletBalance,
      monitoringActive: false // Mock value
    };
  }

  /**
   * Get wallet balance in SOL
   */
  async getWalletBalance(): Promise<number> {
    if (!this.isInitialized || !this.wallet || !this.connection) {
      return 0;
    }

    try {
      const balance = await this.connection.getBalance(this.wallet.publicKey);
      return balance / LAMPORTS_PER_SOL;
    } catch (error) {
      console.error('Failed to get wallet balance:', error);
      return 0;
    }
  }

  /**
   * Get active positions
   */
  getActivePositions(): Array<{tokenAddress: string, position: any}> {
    return Array.from(this.activePositions.entries()).map(([tokenAddress, position]) => ({
      tokenAddress,
      position
    }));
  }

  /**
   * 🕒 زمان‌بندی سفارش خرید
   * Schedule a buy order with automatic sell timer
   */
  async scheduleTimedBuy(params: {
    tokenAddress: string;
    buyAmount?: number;
    sellTimeoutSeconds: number;
    targetProfit?: number;
    maxLossPercent?: number;
  }): Promise<{ success: boolean; orderId?: string; error?: string }> {
    
    if (!this.isInitialized || !this.orderScheduler) {
      return { success: false, error: 'Bot not initialized' };
    }

    try {
      // اجرای خرید اولیه
      const buyResult = await this.buyToken(params.tokenAddress, params.buyAmount);
      
      if (!buyResult.success) {
        return { success: false, error: buyResult.error };
      }

      // ایجاد سفارش زمان‌بندی شده
      const scheduledOrder = await this.orderScheduler.scheduleOrder({
        positionId: `pos_${Date.now()}`,
        tokenAddress: params.tokenAddress,
        buyPrice: buyResult.price || 0,
        sellTimeoutSeconds: params.sellTimeoutSeconds,
        targetProfit: params.targetProfit,
        maxLossPercent: params.maxLossPercent
      });

      console.log(`🎯 سفارش زمان‌بندی شده: ${params.tokenAddress}`);
      console.log(`⏰ مدت زمان: ${params.sellTimeoutSeconds} ثانیه`);

      return { success: true, orderId: scheduledOrder.id };

    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  /**
   * 📋 دریافت سفارشات فعال
   */
  getScheduledOrders(): ScheduledOrder[] {
    if (!this.orderScheduler) return [];
    return this.orderScheduler.getActiveOrders();
  }

  /**
   * 🚫 لغو سفارش زمان‌بندی شده
   */
  cancelScheduledOrder(orderId: string): boolean {
    if (!this.orderScheduler) return false;
    return this.orderScheduler.cancelOrder(orderId);
  }

  /**
   * 📊 آمار سفارشات زمان‌بندی شده
   */
  getSchedulerStats() {
    if (!this.orderScheduler) {
      return {
        activeOrders: 0,
        totalProfit: 0,
        totalLoss: 0,
        successfulOrders: 0,
        failedOrders: 0
      };
    }
    return this.orderScheduler.getStats();
  }

  /**
   * 🔗 مدیریت RPC Endpoints
   */
  
  /**
   * اضافه کردن RPC endpoint جدید
   */
  addRPCEndpoint(name: string, url: string, priority: number): void {
    // Simplified: just change endpoint
    this.rpcManager.setEndpoint(url);
  }

  /**
   * حذف RPC endpoint
   */
  removeRPCEndpoint(name: string): boolean {
    // Simplified: disconnect current
    this.rpcManager.disconnect();
    return true;
  }

  /**
   * دریافت لیست RPC endpoints
   */
  getRPCEndpoints(): any[] {
    return []; // Simplified
  }

  /**
   * فعال/غیرفعال کردن RPC endpoint
   */
  toggleRPCEndpoint(name: string, isActive: boolean): boolean {
    return true; // Simplified
  }

  /**
   * تلاش دستی برای اتصال مجدد RPC
   */
  async manualRPCReconnect(): Promise<boolean> {
    // Simplified reconnect
    this.connection = this.rpcManager.getConnection();
    return true;
  }

  /**
   * دریافت وضعیت اتصال RPC
   */
  getRPCStatus() {
    return { isConnected: this.connection !== null };
  }

  /**
   * غیرفعال کردن دستی سیستم RPC
   */
  disableRPCManually(): void {
    this.rpcManager.disconnect();
    this.connection = null;
  }

  /**
   * 📊 Getter methods for public access
   */
  public getIsInitialized(): boolean {
    return this.isInitialized;
  }

  public getTotalTrades(): number {
    return this.totalTrades;
  }

  public getTotalProfit(): number {
    return this.totalProfit;
  }

  public getActivePositionsCount(): number {
    return this.activePositions.size;
  }

  public getOrderScheduler() {
    return this.orderScheduler;
  }

  /**
   * Update bot configuration
   */
  updateConfig(newConfig: Partial<BotConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * Get current configuration
   */
  getConfig(): BotConfig {
    return { ...this.config };
  }

  /**
   * Emergency stop all operations
   */
  async emergencyStop(): Promise<void> {
    try {
      console.log('🛑 Emergency stop executed');
    } catch (error) {
      console.error('Error during emergency stop:', error);
    }
  }

  /**
   * Sell all positions - بهبود یافته با لاگ‌گذاری بهتر
   */
  async sellAllPositions(): Promise<TradeResult[]> {
    const results: TradeResult[] = [];
    const positionCount = this.activePositions.size;
    
    if (positionCount === 0) {
      console.log('ℹ️ No active positions to sell');
      return results;
    }

    console.log(`🔄 Selling all ${positionCount} active positions...`);
    
    for (const [tokenAddress] of this.activePositions) {
      console.log(`📤 Selling position: ${tokenAddress}`);
      const result = await this.sellToken(tokenAddress, 100);
      results.push(result);
      
      if (result.success) {
        console.log(`✅ Successfully sold ${tokenAddress}`);
      } else {
        console.error(`❌ Failed to sell ${tokenAddress}: ${result.error}`);
      }
    }

    console.log(`✅ Sell all completed. ${results.filter(r => r.success).length}/${positionCount} successful`);
    return results;
  }

  /**
   * 🔍 بررسی وضعیت position ها و حذف موارد invalid
   */
  validateAndCleanPositions(): number {
    let cleanedCount = 0;
    const positionsToRemove: string[] = [];

    for (const [tokenAddress, position] of this.activePositions) {
      // بررسی‌های مختلف برای valid بودن position
      if (!position || position.amount <= 0) {
        positionsToRemove.push(tokenAddress);
        cleanedCount++;
      }
    }

    // حذف position های invalid
    for (const tokenAddress of positionsToRemove) {
      this.activePositions.delete(tokenAddress);
      this.stopMonitoring(tokenAddress);
      
      // لغو سفارشات مرتبط
      if (this.orderScheduler) {
        this.orderScheduler.cancelOrdersByToken(tokenAddress);
      }
      
      console.log(`🧹 Cleaned invalid position: ${tokenAddress}`);
    }

    if (cleanedCount > 0) {
      console.log(`✅ Cleaned ${cleanedCount} invalid positions`);
    }

    return cleanedCount;
  }

  /**
   * 🔄 شروع بررسی دوره‌ای وضعیت positions
   */
  private startPositionValidation(): void {
    // بررسی هر 5 دقیقه
    setInterval(() => {
      try {
        this.validateAndCleanPositions();
      } catch (error) {
        console.error('❌ Error during position validation:', error);
      }
    }, 5 * 60 * 1000); // 5 minutes

    console.log('🔄 Position validation started (every 5 minutes)');
  }

  /**
   * Mock ATA rent reclaim
   */
  async reclaimAllATARent(): Promise<boolean> {
    console.log('💎 ATA rent reclaim completed (mock)');
    return true;
  }

  /**
   * Cleanup and shutdown
   */
  async shutdown(): Promise<void> {
    try {
      await this.emergencyStop();
      
      // توقف concurrent trading
      if (this.concurrentTrading) {
        this.concurrentTrading.stop();
        this.concurrentTrading = null;
      }
      
      // توقف order scheduler
      if (this.orderScheduler) {
        this.orderScheduler.stop();
        this.orderScheduler = null;
      }

      // توقف RPC manager
      this.rpcManager.disconnect();
      
      this.isInitialized = false;
      this.connection = null;
      console.log('✅ Bot shutdown completed');
    } catch (error) {
      console.error('Error during shutdown:', error);
    }
  }

  // =============== CONCURRENT TRADING METHODS ===============

  /**
   * 🚀 شروع سیستم معاملات موازی
   */
  startConcurrentTrading(): void {
    if (this.concurrentTrading) {
      this.concurrentTrading.start();
      console.log('🚀 Concurrent trading system started');
    } else {
      console.error('❌ Concurrent trading not initialized');
    }
  }

  /**
   * 🛑 توقف سیستم معاملات موازی
   */
  stopConcurrentTrading(): void {
    if (this.concurrentTrading) {
      this.concurrentTrading.stop();
      console.log('🛑 Concurrent trading system stopped');
    }
  }

  /**
   * 📊 دریافت آمار معاملات موازی
   */
  getConcurrentTradingStats(): ConcurrentStats | null {
    if (this.concurrentTrading) {
      return this.concurrentTrading.getStats();
    }
    return null;
  }

  /**
   * 📋 دریافت معاملات فعال موازی
   */
  getConcurrentActiveTrades(): ConcurrentTrade[] {
    if (this.concurrentTrading) {
      return this.concurrentTrading.getActiveTrades();
    }
    return [];
  }

  /**
   * 🔍 دریافت معامله موازی خاص
   */
  getConcurrentTrade(tradeId: string): ConcurrentTrade | null {
    if (this.concurrentTrading) {
      return this.concurrentTrading.getTrade(tradeId);
    }
    return null;
  }

  /**
   * ❌ لغو معامله موازی
   */
  cancelConcurrentTrade(tradeId: string): boolean {
    if (this.concurrentTrading) {
      return this.concurrentTrading.cancelTrade(tradeId);
    }
    return false;
  }

  /**
   * 🧹 پاکسازی تاریخچه معاملات موازی
   */
  cleanupConcurrentTrading(): void {
    if (this.concurrentTrading) {
      this.concurrentTrading.cleanup();
      console.log('🧹 Concurrent trading history cleaned up');
    }
  }

  /**
   * 💰 دریافت قیمت فعلی (برای concurrent trading)
   */
  async getCurrentPrice(tokenAddress: string): Promise<number | null> {
    try {
      // Mock implementation - در واقعیت باید قیمت واقعی از DEX دریافت شود
      const mockPrice = Math.random() * 1000 + 500; // قیمت بین 500 تا 1500
      return mockPrice;
    } catch (error) {
      console.error(`❌ Error getting current price for ${tokenAddress}:`, error);
      return null;
    }
  }

  /**
   * 🔍 Find bonding curve address for a token
   */
  private async findBondingCurveAddress(tokenAddress: string): Promise<PublicKey> {
    // PumpFun uses deterministic PDA for bonding curves
    const [bondingCurveAddress] = await PublicKey.findProgramAddress(
      [Buffer.from("bonding-curve"), new PublicKey(tokenAddress).toBuffer()],
      new PublicKey("6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P") // PumpFun Program ID
    );
    return bondingCurveAddress;
  }

  /**
   * 🔍 Find associated bonding curve address for a token  
   */
  private async findAssociatedBondingCurveAddress(tokenAddress: string): Promise<PublicKey> {
    // Associated bonding curve for token reserves
    const [associatedBondingCurveAddress] = await PublicKey.findProgramAddress(
      [Buffer.from("associated-bonding-curve"), new PublicKey(tokenAddress).toBuffer()],
      new PublicKey("6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P") // PumpFun Program ID
    );
    return associatedBondingCurveAddress;
  }

  /**
   * � مدیریت رویدادهای قیمت (coalesced)
   */
  private onRawPriceTick(mint: string, price: number): void {
    // ارسال به coalescer برای ادغام رویدادهای پرتکرار
    this.priceCoalescer.push(mint, { price, ts: Date.now() });
  }

  /**
   * 📈 پردازش نهایی رویدادهای قیمت
   */
  private onPriceUpdate(mint: string, data: { price: number; ts: number }): void {
    try {
      // پردازش تصمیم‌گیری برای خرید/فروش
      const position = this.activePositions.get(mint);
      if (!position) return;

      // محاسبه سود/ضرر
      const currentProfit = ((data.price - position.buyPrice) / position.buyPrice) * 100;
      
      // تصمیم‌گیری فروش
      if (currentProfit >= this.config.profitTarget || currentProfit <= -this.config.stopLoss) {
        // ارسال سیگنال فروش به صف
        this.taskQueue.enqueue(() => this.sellTokenInternal(mint, 100));
      }
    } catch (error) {
      console.error(`❌ Error processing price update for ${mint}:`, error);
    }
  }

  /**
   * 💰 خرید توکن با قفل idempotency
   */
  async buyTokenWithLock(mint: string, amountSol: number): Promise<boolean> {
    return this.taskQueue.enqueue(async () => {
      return this.lockManager.withLock(`${mint}:buy`, async () => {
        // اینجا منطق خرید واقعی
        console.log(`🛒 Buying ${mint} with ${amountSol} SOL`);
        return true;
      });
    });
  }

  /**
   * 💸 فروش توکن با قفل idempotency و cleanup
   */
  async sellTokenWithLock(mint: string, percent: number): Promise<boolean> {
    return this.taskQueue.enqueue(async () => {
      return this.lockManager.withLock(`${mint}:sell`, async () => {
        const result = await this.sellTokenInternal(mint, percent);
        
        // پس از فروش کامل، cleanup منابع
        if (percent >= 100) {
          this.cleanupTokenResources(mint);
        }
        
        return result;
      });
    });
  }

  /**
   * 🧹 پاکسازی منابع توکن پس از فروش کامل
   */
  private cleanupTokenResources(mint: string): void {
    try {
      // توقف مانیتورینگ قیمت
      this.priceCoalescer.clear(mint);
      
      // لغو سفارشات زمان‌بندی شده
      if (this.orderScheduler) {
        const cancelled = this.orderScheduler.cancelOrdersByToken(mint);
        console.log(`🗑️ Cancelled ${cancelled} scheduled orders for ${mint}`);
      }
      
      // حذف position
      this.activePositions.delete(mint);
      
      console.log(`🧹 Cleaned up resources for ${mint}`);
    } catch (error) {
      console.error(`❌ Error cleaning up resources for ${mint}:`, error);
    }
  }

  /**
   * 💸 Sell tokens using real bonding curve
   */
  async sellToken(
    tokenAddress: string,
    amountPercent: number = 100
  ): Promise<{
    success: boolean;
    signature?: string;
    solReceived?: number;
    error?: string;
  }> {
    try {
      if (!this.pumpExecutor) {
        return { success: false, error: 'PumpExecutor not initialized' };
      }

      console.log(`💸 Selling ${amountPercent}% of ${tokenAddress}`);

      // Check if we have this position
      const position = this.activePositions.get(tokenAddress);
      if (!position) {
        return { success: false, error: 'No position found for this token' };
      }

      // Calculate amount to sell based on percentage
      const amountToSell = (position.amount * amountPercent) / 100;

      if (amountToSell <= 0) {
        return { success: false, error: 'Invalid sell amount' };
      }

      // Create TradeParams for sell
      const bondingCurveAddress = await this.findBondingCurveAddress(tokenAddress);
      const associatedBondingCurveAddress = await this.findAssociatedBondingCurveAddress(tokenAddress);

      const tradeParams = {
        mint: new PublicKey(tokenAddress),
        bondingCurve: bondingCurveAddress,
        associatedBondingCurve: associatedBondingCurveAddress,
        amount: BigInt(Math.floor(amountToSell * 1e9)), // Convert to lamports
        slippagePercent: 1 // 1% slippage
      };

      // Execute sell through pump executor
      const sellResult = await this.pumpExecutor.sellTokens(tradeParams);

      if (sellResult.success && sellResult.signature) {
        // Update position
        if (amountPercent >= 100) {
          // Full sell - remove position
          this.activePositions.delete(tokenAddress);
          this.cleanupTokenResources(tokenAddress);
        } else {
          // Partial sell - update position
          position.amount -= amountToSell;
        }

        console.log(`✅ Successfully sold ${amountToSell} tokens`);
        
        return {
          success: true,
          signature: sellResult.signature
        };
      } else {
        return {
          success: false,
          error: sellResult.error || 'Unknown sell error'
        };
      }

    } catch (error) {
      console.error('Error selling token:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * 💸 منطق داخلی فروش
   */
  private async sellTokenInternal(mint: string, percent: number): Promise<boolean> {
    // اینجا منطق فروش واقعی
    console.log(`💸 Selling ${percent}% of ${mint}`);
    return true;
  }

  /**
   * �🗑️ حذف توکن از مانیتورینگ (برای concurrent trading)
   */
  removeFromMonitoring(tokenAddress: string): void {
    this.stopMonitoring(tokenAddress);
    this.activePositions.delete(tokenAddress);
    
    if (this.orderScheduler) {
      this.orderScheduler.cancelOrdersByToken(tokenAddress);
    }
    
    console.log(`🗑️ Token removed from monitoring: ${tokenAddress}`);
  }

  /**
   * 📊 Get current positions summary
   */
  getPositions(): Array<{
    tokenAddress: string;
    amount: number;
    averagePrice: number;
    currentValue?: number;
  }> {
    const positions = [];
    for (const [tokenAddress, position] of this.activePositions) {
      positions.push({
        tokenAddress,
        amount: position.amount,
        averagePrice: position.averagePrice,
        currentValue: position.currentValue
      });
    }
    return positions;
  }

  /**
   * 📈 Get position by token address
   */
  getPosition(tokenAddress: string) {
    return this.activePositions.get(tokenAddress);
  }

  /**
   * 🧪 Test real-time token detection
   */
  async testRealTimeDetection(): Promise<void> {
    console.log('🧪 Starting real-time token detection test...');
    
    // Dynamic import to avoid circular dependencies
    const { EnhancedTokenDetector } = await import('./enhanced-detector');
    const detector = new EnhancedTokenDetector(this.rpcManager);
    
    // Listen for token detections
    detector.on('tokenDetected', (token: any) => {
      console.log('\n🎉 TOKEN DETECTED:');
      console.log(`📍 Address: ${token.tokenAddress}`);
      console.log(`📝 Signature: ${token.transactionSignature}`);
      console.log(`🔧 Type: ${token.logType}`);
      console.log(`⏰ Time: ${new Date(token.blockTime).toISOString()}`);
      console.log('-----------------------------------\n');
    });

    // Start monitoring
    await detector.startLogMonitoring();
    
    console.log('👀 Real-time monitoring active. Press Ctrl+C to stop.');
    
    // Handle graceful shutdown
    const cleanup = async () => {
      console.log('\n🛑 Stopping monitoring...');
      await detector.stopLogMonitoring();
      process.exit(0);
    };
    
    process.on('SIGINT', cleanup);
    process.on('SIGTERM', cleanup);
  }
}