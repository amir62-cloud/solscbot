import { Connection, PublicKey, Keypair } from '@solana/web3.js';
import WebSocket from 'ws';
import { AutoBuyer, AutoBuyConfig, TokenInfo, AutoBuyResult } from './auto-buyer';
import { PriorityFeeManager } from './core/priority-fee/manager';
import { TradeLogger } from './trade-logger';
import { CONFIG } from './config';
import { getCreatorFromLog } from './core/pubkeys'; // ✅ ایمپورت جدید
import * as borsh from '@coral-xyz/borsh';
import * as dotenv from 'dotenv';

// ✅ Borsh Schema for pump.fun create event
const createEventSchema = borsh.struct([
    borsh.str('name'),
    borsh.str('symbol'),
    borsh.str('uri'),
    borsh.publicKey('mint'),
    borsh.publicKey('bondingCurve'),
    borsh.publicKey('user'),
]);

// Pump.fun program ID for log subscription
const PUMP_FUN_PROGRAM = new PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');

// Load environment variables
dotenv.config();

/**
 * Statistics for tracking bot performance
 */
interface BotStats {
  tokensDetected: number;
  buyAttempts: number;
  successfulBuys: number;
  totalSpent: number;
  totalTokens: number;
  averageExecutionTime: number;
  uptime: number;
  startTime: number;
}

/**
 * Message format from PumpPortal WebSocket
 */
interface PumpPortalMessage {
  txType: 'create' | 'buy' | 'sell';
  signature: string;
  mint: string;
  bondingCurveKey: string;
  name: string;
  symbol: string;
  marketCapSol: string;
  createdTimestamp: number;
  metadata?: string;
}

/**
 * 🚀 Advanced Pump.fun Sniper Bot with Auto-Buy
 * 
 * Features:
 * - Real-time token detection via WebSocket
 * - Automatic buying with configurable parameters  
 * - Advanced filtering and risk management
 * - Performance tracking and statistics
 * - Auto-reconnection with exponential backoff
 */
export class PumpFunBot {
  private connection: Connection;
  private wallet: Keypair;
  private autoBuyer: AutoBuyer;
  private priorityFeeManager?: PriorityFeeManager;
  private tradeLogger: TradeLogger;
  
  // WebSocket performance monitoring
  private wsStats = {
    messagesReceived: 0,
    messagesProcessed: 0,
    messagesFailed: 0,
    connectionTime: 0,
    lastMessageTimestamp: 0,
    avgProcessingTime: 0,
    totalProcessingTime: 0,
    startTime: 0
  };

  // Message rate calculation
  private messageRates = {
    perSecond: 0,
    perMinute: 0,
    perHour: 0
  };

  private lastRateCalculation = Date.now();
  private messageCountSinceLastCalc = 0;

  // WebSocket management
  private ws?: WebSocket;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 15; // افزایش از 10 به 15
  private reconnectDelay = 1000;
  private isReconnecting = false;
  private heartbeatInterval?: NodeJS.Timeout;
  
  // Program logs subscription
  private logsSubscriptionId: number | null = null;
  
  // Bot state
  private isActive = false;
  private stats: BotStats;
  private seenTokens = new Set<string>();
  private cleanupInterval?: NodeJS.Timeout;
  
  // Worker Pool Management
  private jobQueue: TokenInfo[] = [];
  private activeWorkers = 0;
  private maxConcurrentWorkers = parseInt(process.env.MAX_CONCURRENT_WORKERS || '5');
  
  // HTTP Request Cache with TTL
  private httpCache = new Map<string, { data: any; timestamp: number; ttl: number }>();
  private readonly defaultTTL = 30000;
  
  // Filtering configuration
  private config: AutoBuyConfig;
  private filters: {
    minLiquidity?: number;
    maxMarketCap?: number;
    nameFilter?: RegExp;
    symbolFilter?: RegExp;
    blacklistedCreators?: Set<string>;
    onlyNewTokens?: boolean;
    maxAgeSeconds?: number;
  };

  constructor(
    connection: Connection,
    wallet: Keypair,
    config?: Partial<AutoBuyConfig>,
    priorityFeeManager?: PriorityFeeManager
  ) {
    this.connection = connection;
    this.wallet = wallet;
    this.priorityFeeManager = priorityFeeManager;
    this.tradeLogger = new TradeLogger();
    
    console.log(`🏗️ Worker Pool Configuration: ${this.maxConcurrentWorkers} max workers`);
    
    // Initialize configuration
    this.config = {
      ...AutoBuyer.getDefaultConfig(),
      ...config
    };
    
    // Initialize AutoBuyer with TradeLogger
    this.autoBuyer = new AutoBuyer(
      connection,
      wallet,
      this.config,
      priorityFeeManager,
      this.tradeLogger
    );
    
    this.tradeLogger.logWalletInfo(wallet.publicKey.toString(), 0);
    
    // Initialize stats
    this.stats = {
      tokensDetected: 0,
      buyAttempts: 0,
      successfulBuys: 0,
      totalSpent: 0,
      totalTokens: 0,
      averageExecutionTime: 0,
      uptime: 0,
      startTime: Date.now()
    };
    
    // Initialize filters
    this.filters = {
      minLiquidity: config?.minLiquidity,
      maxMarketCap: config?.maxMarketCap,
      onlyNewTokens: true,
      maxAgeSeconds: 30
    };

    console.log(`🤖 PumpFunBot initialized`);
    console.log(`📡 Endpoint: ${connection.rpcEndpoint}`);
    console.log(`👛 Wallet: ${wallet.publicKey.toString()}`);
    console.log(`💰 Buy Amount: ${this.config.buyAmountSol} SOL`);
  }

  /**
   * ✅ Extract token creation info from logs using enhanced parsing
   */
  private async extractFromLogs(logs: string[], signature: string): Promise<TokenInfo | null> {
    try {
      console.log(`🔍 Analyzing ${logs.length} log entries for signature: ${signature}`);
      
      // Look for "Create" instruction in pump.fun program
      const hasCreateInstruction = logs.some(log => 
        log.includes('Program log: Instruction: Create')
      );
      
      if (!hasCreateInstruction) {
        console.log(`⚠️ No Create instruction found in logs`);
        return null;
      }
      
      console.log(`🔍 Fetching transaction details for real addresses: ${signature}`);
      
      try {
        const txDetails = await this.connection.getTransaction(signature, {
          maxSupportedTransactionVersion: 0,
          commitment: 'confirmed'
        });
        
        if (!txDetails || !txDetails.transaction) {
          console.log(`⚠️ Could not fetch transaction details, using fallback method`);
          return await this.fallbackExtraction(logs, signature);
        }
        
        // Extract real addresses from transaction
        const accountKeys = txDetails.transaction.message.staticAccountKeys;
        
        let realMint: PublicKey | null = null;
        let bondingCurve: PublicKey | null = null;
        
        // Find mint address in account keys
        for (let i = 1; i < Math.min(accountKeys.length, 5); i++) {
          const account = accountKeys[i];
          if (account && !account.equals(new PublicKey('11111111111111111111111111111111'))) {
            realMint = account;
            console.log(`🎯 Found real mint address: ${realMint.toString()}`);
            break;
          }
        }
        
        if (accountKeys.length > 2) {
          bondingCurve = accountKeys[2];
        }
        
        if (!realMint) {
          console.log(`⚠️ Could not extract real mint, using fallback`);
          return await this.fallbackExtraction(logs, signature);
        }
        
        // Extract name and symbol from program data logs
        let name = 'Unknown';
        let symbol = 'UNK';
        
        for (const log of logs) {
          if (log.startsWith('Program data: ')) {
            const dataStr = log.slice('Program data: '.length).trim();
            
            try {
              const dataBuffer = Buffer.from(dataStr, 'base64');
              const textContent = dataBuffer.toString('utf8', 0, Math.min(200, dataBuffer.length));
              
              const matches = textContent.match(/[a-zA-Z][a-zA-Z0-9\s]{2,30}/g);
              if (matches && matches.length >= 2) {
                name = matches[0].trim();
                symbol = matches[1].trim();
                console.log(`📝 Extracted name: "${name}", symbol: "${symbol}"`);
              }
            } catch (e) {
              continue;
            }
          }
        }
        
        console.log(`✅ Successfully extracted real token info from transaction`);
        console.log(`   🎯 Real Mint: ${realMint.toString()}`);
        console.log(`   🏦 Bonding Curve: ${bondingCurve?.toString() || 'Not found'}`);
        
        return {
          mint: realMint,
          name: name,
          symbol: symbol,
          uri: '',
          bondingCurve: bondingCurve || realMint,
          creator: new PublicKey('11111111111111111111111111111111'),
          createdTimestamp: Date.now(),
          signature: signature
        };
        
      } catch (txError) {
        console.error(`❌ Error fetching transaction: ${txError}`);
        return await this.fallbackExtraction(logs, signature);
      }
      
    } catch (error) {
      console.error('❌ extractFromLogs error:', error);
      return null;
    }
  }

  /**
   * ✅ WebSocket monitoring
   */
  private startWebSocketMonitoring(): void {
    this.wsStats.startTime = Date.now();
    
    setInterval(() => {
      this.calculateMessageRates();
      this.logWebSocketStats();
    }, 5000);
  }

  private calculateMessageRates(): void {
    const now = Date.now();
    const elapsedSeconds = (now - this.lastRateCalculation) / 1000;
    
    if (elapsedSeconds > 0) {
      this.messageRates.perSecond = this.messageCountSinceLastCalc / elapsedSeconds;
      this.messageRates.perMinute = this.messageRates.perSecond * 60;
      this.messageRates.perHour = this.messageRates.perSecond * 3600;
    }
    
    this.messageCountSinceLastCalc = 0;
    this.lastRateCalculation = now;
  }

  private logWebSocketStats(): void {
    const uptime = Date.now() - this.wsStats.startTime;
    const uptimeMinutes = (uptime / 60000).toFixed(1);
    
    console.log(`\n📊 === WEBSOCKET PERFORMANCE ===`);
    console.log(`   ⏰ Uptime: ${uptimeMinutes} minutes`);
    console.log(`   📨 Messages Received: ${this.wsStats.messagesReceived}`);
    console.log(`   ✅ Messages Processed: ${this.wsStats.messagesProcessed}`);
    console.log(`   ❌ Messages Failed: ${this.wsStats.messagesFailed}`);
    console.log(`   📈 Success Rate: ${((this.wsStats.messagesProcessed / this.wsStats.messagesReceived) * 100).toFixed(1)}%`);
    console.log(`   ⚡ Avg Processing Time: ${this.wsStats.avgProcessingTime.toFixed(2)}ms`);
    console.log(`   🚀 Messages/Second: ${this.messageRates.perSecond.toFixed(2)}`);
    console.log(`   📊 Messages/Minute: ${this.messageRates.perMinute.toFixed(0)}`);
    console.log(`   💨 Messages/Hour: ${this.messageRates.perHour.toFixed(0)}`);
    console.log(`   🔄 Reconnect Attempts: ${this.reconnectAttempts}`);
    console.log(`===============================\n`);
  }

  /**
   * ✅ Measure message processing time
   */
  private measureMessageProcessing<T>(processingFn: () => T): T {
    const startTime = Date.now();
    try {
      const result = processingFn();
      const processingTime = Date.now() - startTime;
      
      this.wsStats.totalProcessingTime += processingTime;
      this.wsStats.avgProcessingTime = this.wsStats.totalProcessingTime / this.wsStats.messagesProcessed;
      
      return result;
    } catch (error) {
      const processingTime = Date.now() - startTime;
      console.error(`❌ Message processing failed after ${processingTime}ms:`, error);
      throw error;
    }
  }

  /**
   * Fallback method when transaction fetch fails
   */
  private async fallbackExtraction(logs: string[], signature: string): Promise<TokenInfo | null> {
    console.log(`🔄 Using fallback extraction method`);
    console.log(`⚠️ Skipping token due to inability to extract real addresses`);
    return null;
  }

  /**
   * ✅ Cached HTTP request with TTL
   */
  private async cachedRequest<T>(key: string, fetcher: () => Promise<T>, ttl: number = this.defaultTTL): Promise<T> {
    const now = Date.now();
    const cached = this.httpCache.get(key);
    
    if (cached && (now - cached.timestamp) < cached.ttl) {
      console.log(`🎯 Cache hit for: ${key}`);
      return cached.data as T;
    }
    
    console.log(`🔄 Cache miss, fetching: ${key}`);
    const data = await fetcher();
    
    this.httpCache.set(key, {
      data,
      timestamp: now,
      ttl
    });
    
    return data;
  }

  /**
   * ✅ WebSocket speed test
   */
  async testWebSocketSpeed(): Promise<void> {
    console.log('🧪 Starting WebSocket speed test...');
    
    const testDuration = 30000;
    const startTime = Date.now();
    let testMessages = 0;
    
    const testInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({
          method: "ping",
          timestamp: Date.now()
        }));
        testMessages++;
      }
    }, 100);
    
    setTimeout(() => {
      clearInterval(testInterval);
      const elapsed = Date.now() - startTime;
      const messagesPerSecond = (testMessages / (elapsed / 1000)).toFixed(2);
      
      console.log(`\n📊 === WEBSOCKET SPEED TEST RESULTS ===`);
      console.log(`   ⏰ Test Duration: ${(elapsed / 1000).toFixed(1)}s`);
      console.log(`   📨 Messages Sent: ${testMessages}`);
      console.log(`   🚀 Messages/Second: ${messagesPerSecond}`);
      console.log(`   🔗 WebSocket Status: ${this.ws?.readyState === WebSocket.OPEN ? 'Connected' : 'Disconnected'}`);
      console.log(`========================================\n`);
    }, testDuration);
  }

  /**
   * Clean expired cache entries
   */
  private cleanCache(): void {
    const now = Date.now();
    for (const [key, value] of this.httpCache.entries()) {
      if ((now - value.timestamp) > value.ttl) {
        this.httpCache.delete(key);
      }
    }
  }

  /**
   * ✅ Enhanced WebSocket connection with robust error handling
   */
  public async connectWebSocket(): Promise<void> {
    if (!this.isActive) return;

    try {
      console.log('📡 Connecting to PumpPortal WebSocket...');
      
      this.ws = new WebSocket('wss://pumpportal.fun/api/data');
      
      this.ws.on('open', () => {
        console.log('✅ WebSocket connected to PumpPortal');
        this.reconnectAttempts = 0;
        this.reconnectDelay = 1000;
        this.isReconnecting = false;
        
        // Start heartbeat monitoring
        this.startHeartbeat();
        
        if (this.ws) {
          this.ws.send(JSON.stringify({
            method: "subscribeNewToken"
          }));
          console.log('📊 Subscribed to new token events');
        }
      });

      this.ws.on('message', async (data: WebSocket.Data) => {
        try {
          this.wsStats.messagesReceived++;
          this.messageCountSinceLastCalc++;
          
          const message = JSON.parse(data.toString());
          const validatedMessage = await this.validatePumpPortalMessage(message);
          
          if (validatedMessage.isValid) {
            await this.handleTokenDetection(validatedMessage.message);
            this.wsStats.messagesProcessed++;
          } else {
            console.warn(`⚠️ Invalid message received: ${validatedMessage.errors.join(', ')}`);
            this.wsStats.messagesFailed++;
          }
        } catch (error) {
          console.error('❌ Error processing WebSocket message:', error);
          this.wsStats.messagesFailed++;
        }
      });

      this.ws.on('close', (code: number, reason: Buffer) => {
        console.log(`📡 WebSocket closed: ${code} - ${reason.toString()}`);
        this.stopHeartbeat();
        if (this.isActive && !this.isReconnecting) {
          this.scheduleReconnect();
        }
      });

      this.ws.on('error', (error: Error) => {
        console.error('❌ WebSocket error:', error);
        this.stopHeartbeat();
        if (this.isActive && !this.isReconnecting) {
          this.scheduleReconnect();
        }
      });

    } catch (error) {
      console.error('❌ Failed to connect WebSocket:', error);
      if (this.isActive) {
        this.scheduleReconnect();
      }
    }
  }

  /**
   * ✅ Start heartbeat for WebSocket connection
   */
  private startHeartbeat(): void {
    this.stopHeartbeat();
    this.heartbeatInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        try {
          this.ws.ping();
        } catch (error) {
          console.error('❌ Heartbeat ping failed:', error);
        }
      }
    }, 30000);
  }

  /**
   * ✅ Stop heartbeat
   */
  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = undefined;
    }
  }

  /**
   * ✅ Validate PumpPortal message with comprehensive checks
   */
  private async validatePumpPortalMessage(message: any): Promise<{ 
    isValid: boolean; 
    message: PumpPortalMessage; 
    errors: string[] 
  }> {
    const errors: string[] = [];
    
    // Check required fields
    if (!message.txType) errors.push('Missing txType');
    if (!message.signature) errors.push('Missing signature');
    if (!message.mint) errors.push('Missing mint');
    if (!message.bondingCurveKey) errors.push('Missing bondingCurveKey');
    
    // Validate txType
    if (message.txType && !['create', 'buy', 'sell'].includes(message.txType)) {
      errors.push(`Invalid txType: ${message.txType}`);
    }
    
    // Validate mint address format
    if (message.mint) {
      try {
        new PublicKey(message.mint);
      } catch {
        errors.push(`Invalid mint address: ${message.mint}`);
      }
    }
    
    // Validate bonding curve address format
    if (message.bondingCurveKey) {
      try {
        new PublicKey(message.bondingCurveKey);
      } catch {
        errors.push(`Invalid bonding curve address: ${message.bondingCurveKey}`);
      }
    }
    
    // Validate market cap
    if (message.marketCapSol) {
      const marketCap = parseFloat(message.marketCapSol);
      if (isNaN(marketCap) || marketCap < 0) {
        errors.push(`Invalid market cap: ${message.marketCapSol}`);
      }
    }
    
    // Validate timestamp
    if (message.createdTimestamp) {
      const timestamp = message.createdTimestamp;
      if (isNaN(timestamp) || timestamp <= 0 || timestamp > Date.now() * 2) {
        errors.push(`Invalid created timestamp: ${timestamp}`);
      }
    }
    
    return {
      isValid: errors.length === 0,
      message: message as PumpPortalMessage,
      errors
    };
  }

  /**
   * ✅ Handle new token detection with enhanced validation
   */
  private async handleTokenDetection(message: PumpPortalMessage): Promise<void> {
    try {
      // Only process 'create' events for new tokens
      if (message.txType !== 'create') {
        return;
      }

      // Validate message has required fields
      if (!message.mint || !message.bondingCurveKey) {
        console.warn('⚠️ Skipping token - missing required fields:', { mint: message.mint, bondingCurve: message.bondingCurveKey });
        return;
      }

      this.stats.tokensDetected++;
      
      let mint: PublicKey;
      try {
        mint = new PublicKey(message.mint);
      } catch (error) {
        console.warn('⚠️ Skipping token - invalid mint address:', message.mint);
        return;
      }
      
      const mintStr = mint.toString();
      
      // Calculate time since token creation
      const currentTime = Date.now();
      let tokenCreatedTime: number;
      let secondsSinceCreation: number;
      
      if (message.createdTimestamp && !isNaN(message.createdTimestamp) && message.createdTimestamp > 0) {
        tokenCreatedTime = message.createdTimestamp * 1000;
        const timeSinceCreation = currentTime - tokenCreatedTime;
        secondsSinceCreation = Math.floor(timeSinceCreation / 1000);
        
        if (secondsSinceCreation < 0) {
          secondsSinceCreation = 0;
        }
      } else {
        tokenCreatedTime = currentTime;
        secondsSinceCreation = 0;
        console.log(`⚠️ Invalid createdTimestamp, treating as fresh token`);
      }
      
      console.log(`\n🎯 NEW TOKEN DETECTED: ${mintStr}`);
      console.log(`   📛 Name: ${message.name || 'Unknown'}`);
      console.log(`   🔤 Symbol: ${message.symbol || 'Unknown'}`);
      console.log(`   💰 Market Cap: ${message.marketCapSol} SOL`);
      console.log(`   ⏰ Created: ${secondsSinceCreation}s ago`);

      // Check if we've already seen this token
      if (this.seenTokens.has(mintStr)) {
        console.log(`🔄 Token already processed, skipping: ${mintStr}`);
        return;
      }
      this.seenTokens.add(mintStr);

      // Age filter
      if (this.filters.maxAgeSeconds && secondsSinceCreation > this.filters.maxAgeSeconds) {
        console.log(`🚫 Token too old: ${secondsSinceCreation}s (max: ${this.filters.maxAgeSeconds}s)`);
        return;
      }

      // Market cap filter
      if (this.filters.maxMarketCap) {
        const marketCap = parseFloat(message.marketCapSol);
        if (marketCap > this.filters.maxMarketCap) {
          console.log(`🚫 Market cap too high: ${marketCap} SOL (max: ${this.filters.maxMarketCap})`);
          return;
        }
      }

      // Additional validation checks
      const validationResult = await this.validateTokenInfo(message);
      if (!validationResult.isValid) {
        console.log(`🚫 Token validation failed: ${validationResult.errors.join(', ')}`);
        return;
      }

      // Create TokenInfo from WebSocket message
      const tokenInfo: TokenInfo = {
        mint: mint,
        name: message.name || 'Unknown',
        symbol: message.symbol || 'Unknown', 
        uri: message.metadata || '',
        bondingCurve: new PublicKey(message.bondingCurveKey),
        creator: new PublicKey('11111111111111111111111111111111'),
        createdTimestamp: tokenCreatedTime,
        signature: message.signature,
        secondsSinceCreation: secondsSinceCreation
      };

      // Add to job queue for processing
      this.jobQueue.push(tokenInfo);
      console.log(`✅ Token added to job queue. Queue size: ${this.jobQueue.length}`);
      
      // Launch worker if available
      this.launchWorker();
      
    } catch (error) {
      console.error('❌ Error handling token detection:', error);
    }
  }

  /**
   * ✅ Enhanced token validation
   */
  private async validateTokenInfo(message: PumpPortalMessage): Promise<{ isValid: boolean; errors: string[] }> {
    const errors: string[] = [];
    
    try {
      // Validate bonding curve account exists
      const bondingCurve = new PublicKey(message.bondingCurveKey);
      const bondingCurveInfo = await this.connection.getAccountInfo(bondingCurve);
      
      if (!bondingCurveInfo) {
        errors.push('Bonding curve account not found');
      }
      
      // Validate market cap is reasonable
      const marketCap = parseFloat(message.marketCapSol);
      if (marketCap > 1000) { // Arbitrary high limit
        errors.push(`Market cap too high: ${marketCap} SOL`);
      }
      
      // Validate name and symbol length
      if (message.name && message.name.length > 50) {
        errors.push('Name too long');
      }
      
      if (message.symbol && message.symbol.length > 10) {
        errors.push('Symbol too long');
      }
      
    } catch (error) {
      errors.push(`Validation error: ${error.message}`);
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Launch a worker to process jobs from the queue
   */
  private launchWorker(): void {
    if (this.activeWorkers >= this.maxConcurrentWorkers) {
      console.log(`🚧 Max workers (${this.maxConcurrentWorkers}) already active`);
      return;
    }
    
    if (this.jobQueue.length === 0) {
      console.log(`📭 Job queue is empty`);
      return;
    }
    
    this.activeWorkers++;
    console.log(`🚀 Launching worker ${this.activeWorkers}/${this.maxConcurrentWorkers}`);
    
    this.processJob().catch(error => {
      console.error('❌ Worker error:', error);
    }).finally(() => {
      this.activeWorkers--;
      console.log(`✅ Worker finished. Active: ${this.activeWorkers}/${this.maxConcurrentWorkers}`);
      
      if (this.jobQueue.length > 0) {
        this.launchWorker();
      }
    });
  }

  /**
   * Process a single job from the queue with retry logic
   */
  private async processJob(): Promise<void> {
    const tokenInfo = this.jobQueue.shift();
    if (!tokenInfo) {
      return;
    }

    const mintStr = tokenInfo.mint.toString();
    console.log(`\n⚡ Worker processing token: ${mintStr}`);
    console.log(`   📋 Remaining in queue: ${this.jobQueue.length}`);

    // Extract creator from signature with retry logic
    let creator: PublicKey | null = null;
    const maxRetries = 3;
    const retryDelay = 500;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const signature = tokenInfo.signature;
        if (!signature) {
          throw new Error('No signature available for creator extraction');
        }
        
        creator = await getCreatorFromLog(this.connection, signature);
        
        if (creator) {
          console.log(`✅ Creator extracted on attempt ${attempt}: ${creator.toString()}`);
          break;
        }
      } catch (error) {
        console.log(`⚠️ Creator extraction attempt ${attempt}/${maxRetries} failed: ${error}`);
        
        if (attempt < maxRetries) {
          console.log(`⏳ Retrying in ${retryDelay}ms...`);
          await new Promise(resolve => setTimeout(resolve, retryDelay));
        }
      }
    }
    
    if (!creator) {
      console.warn(`⚠️ Could not extract creator for mint ${mintStr} after ${maxRetries} attempts.`);
      console.log(`🔄 Using fallback creator strategy for continuing purchase...`);
      creator = new PublicKey('11111111111111111111111111111112');
    }

    // Update tokenInfo with extracted creator
    const completeTokenInfo: TokenInfo = {
      ...tokenInfo,
      creator: creator,
      signature: tokenInfo.signature
    };

    // Execute auto-buy
    console.log(`🚀 TRIGGERING AUTO-BUY for ${mintStr}`);
    console.log(`   ⏰ Time since launch: ${tokenInfo.secondsSinceCreation}s`);
    this.stats.buyAttempts++;
    
    const result = await this.autoBuyer.executeBuy(completeTokenInfo);
    
    // Process result
    this.processBuyResult(result, completeTokenInfo);
  }

  /**
   * Process auto-buy result and update statistics
   */
  private processBuyResult(result: AutoBuyResult, tokenInfo: TokenInfo): void {
    const timingInfo = tokenInfo.secondsSinceCreation ? `(${tokenInfo.secondsSinceCreation}s post-launch)` : '';
    
    if (result.success) {
      this.stats.successfulBuys++;
      this.stats.totalSpent += this.config.buyAmountSol;
      
      if (result.tokensReceived) {
        this.stats.totalTokens += result.tokensReceived.toNumber();
      }

      console.log(`✅ AUTO-BUY SUCCESSFUL!`);
      console.log(`   🎯 Token: ${tokenInfo.mint.toString()}`);
      console.log(`   🧾 Signature: ${result.signature}`);
      console.log(`   🪙 Tokens Received: ${result.tokensReceived?.toNumber() || 'Unknown'}`);
      console.log(`   ⏱️ Execution Time: ${result.executionTimeMs}ms`);
      console.log(`   💲 Final Price: ${result.finalPrice?.toFixed(8)} SOL`);
      console.log(`   🕐 Buy Timing: ${timingInfo}`);
      
    } else {
      console.log(`❌ AUTO-BUY FAILED!`);
      console.log(`   🎯 Token: ${tokenInfo.mint.toString()}`);
      console.log(`   ❌ Error: ${result.error}`);
      console.log(`   ⏱️ Execution Time: ${result.executionTimeMs}ms`);
      console.log(`   🕐 Buy Timing: ${timingInfo}`);
    }

    // Update average execution time
    const totalExecutions = this.stats.buyAttempts;
    this.stats.averageExecutionTime = 
      (this.stats.averageExecutionTime * (totalExecutions - 1) + result.executionTimeMs) / totalExecutions;
  }

  /**
   * ✅ Improved WebSocket reconnection with exponential backoff
   */
  private async reconnectWebSocket(): Promise<void> {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error("❌ Max reconnection attempts reached. Stopping reconnection.");
      await this.stop();
      return;
    }
    
    const delay = Math.min(this.reconnectDelay * Math.pow(1.5, this.reconnectAttempts), 60000);
    this.reconnectAttempts++;
    
    console.log(`🔄 Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
    
    await new Promise(resolve => setTimeout(resolve, delay));
    await this.connectWebSocket();
  }

  private scheduleReconnect(): void {
    if (!this.isActive || this.isReconnecting) return;
    
    this.isReconnecting = true;
    
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('💥 Max reconnection attempts reached. Bot stopping...');
      this.stop();
      return;
    }

    console.log(`🔄 Scheduling reconnection attempt ${this.reconnectAttempts + 1}/${this.maxReconnectAttempts} in ${this.reconnectDelay}ms`);
    
    setTimeout(() => {
      if (this.isActive) {
        this.reconnectWebSocket().finally(() => {
          this.isReconnecting = false;
        });
      }
    }, this.reconnectDelay);
    
    // Exponential backoff with reasonable limits
    this.reconnectDelay = Math.min(this.reconnectDelay * 1.5, 60000);
  }

  /**
   * Start the bot with WebSocket connection
   */
  async start(): Promise<void> {
    if (this.isActive) {
      console.log('⚠️ Bot is already active');
      return;
    }

    console.log('🚀 Starting PumpFun Sniper Bot...');
    this.isActive = true;
    this.stats.startTime = Date.now();
    
    await this.connectWebSocket();
    
    // Start pump.fun program logs subscription
    await this.startPumpLogsSubscription();
    
    // Start memory cleanup interval
    this.cleanupInterval = setInterval(() => {
      this.cleanupSeenTokens();
    }, 10 * 60 * 1000);
    
    // Start statistics logging
    this.startStatsLogging();
    
    // Start WebSocket monitoring
    this.startWebSocketMonitoring();
    
    console.log('✅ Bot started successfully! Waiting for new tokens...');
  }

  /**
   * Stop the bot
   */
  async stop(): Promise<void> {
    console.log('🛑 Stopping PumpFun Sniper Bot...');
    
    this.isActive = false;
    this.stopHeartbeat();
    
    // Stop pump.fun logs subscription
    if (this.logsSubscriptionId !== null) {
      try {
        await this.connection.removeOnLogsListener(this.logsSubscriptionId);
        this.logsSubscriptionId = null;
        console.log('🔌 Pump.fun logs subscription stopped');
      } catch (error) {
        console.error('❌ Error stopping logs subscription:', error);
      }
    }
    
    // Clear cleanup interval
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = undefined;
    }
    
    if (this.ws) {
      this.ws.close();
      this.ws = undefined;
    }
    
    // Log final session summary
    this.tradeLogger.logSessionSummary();
    
    this.logFinalStats();
    console.log('✅ Bot stopped successfully');
    
    // Display log file path
    console.log(`📝 Detailed trade log saved to: ${this.tradeLogger.getLogFilePath()}`);
    
    // Display last purchased token if any
    const lastToken = this.tradeLogger.getLastPurchasedToken();
    if (lastToken) {
      console.log(`🪙 Last Purchased Token: ${lastToken}`);
    }
  }

  /**
   * ✅ Enhanced pump.fun program logs subscription with error handling
   */
  private async startPumpLogsSubscription(): Promise<void> {
    try {
      console.log('📡 Starting pump.fun program logs subscription...');
      
      this.logsSubscriptionId = this.connection.onLogs(
        PUMP_FUN_PROGRAM,
        async (logs, context) => {
          try {
            if (this.validateLogs(logs.logs)) {
              console.log(`🎯 Create instruction detected: ${logs.signature}`);
              
              try {
                const tokenInfo = await this.extractFromLogs(logs.logs, logs.signature);
                if (tokenInfo) {
                  console.log(`✅ Token extracted from logs: ${tokenInfo.mint.toString()}`);
                  console.log(`   📛 Name: ${tokenInfo.name}`);
                  console.log(`   🔤 Symbol: ${tokenInfo.symbol}`);
                  
                  // Add to queue for processing
                  this.jobQueue.push(tokenInfo);
                  this.launchWorker();
                } else {
                  console.log(`⚠️ Failed to extract token info from logs`);
                }
              } catch (error) {
                console.error(`❌ Error in extractFromLogs: ${error}`);
              }
            }
          } catch (error) {
            console.error("❌ Error processing logs:", error);
          }
        },
        "confirmed"
      );
      
      console.log(`✅ Pump.fun logs subscription started (ID: ${this.logsSubscriptionId})`);
    } catch (error) {
      console.error('❌ Error starting pump.fun logs subscription:', error);
      // Retry after delay
      setTimeout(() => this.startPumpLogsSubscription(), 5000);
    }
  }

  /**
   * Validate logs structure
   */
  private validateLogs(logs: string[]): boolean {
    return logs && logs.length > 0 && logs.some(log => log.includes("Instruction: Create"));
  }

  /**
   * Start periodic statistics logging
   */
  private startStatsLogging(): void {
    const logInterval = setInterval(() => {
      if (!this.isActive) {
        clearInterval(logInterval);
        return;
      }
      
      this.stats.uptime = Date.now() - this.stats.startTime;
      this.logCurrentStats();
      
      console.log(`\n⚡ === PERFORMANCE METRICS ===`);
      console.log(`   🚀 Active Workers: ${this.activeWorkers}/${this.maxConcurrentWorkers}`);
      console.log(`   📋 Queue Length: ${this.jobQueue.length}`);
      console.log(`   🔄 Tokens in Cache: ${this.seenTokens.size}`);
      console.log(`   📡 WebSocket Status: ${this.ws?.readyState === WebSocket.OPEN ? 'Connected' : 'Disconnected'}`);
      console.log(`   💾 Memory Usage: ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB`);
      console.log(`==============================\n`);
    }, 60000);
  }

  /**
   * Log current statistics
   */
  private logCurrentStats(): void {
    const uptimeMinutes = Math.floor(this.stats.uptime / 60000);
    const successRate = this.stats.buyAttempts > 0 ? 
      ((this.stats.successfulBuys / this.stats.buyAttempts) * 100).toFixed(1) : '0.0';

    console.log(`\n📊 === BOT STATISTICS ===`);
    console.log(`   ⏰ Uptime: ${uptimeMinutes} minutes`);
    console.log(`   🎯 Tokens Detected: ${this.stats.tokensDetected}`);
    console.log(`   🔄 Buy Attempts: ${this.stats.buyAttempts}`);
    console.log(`   ✅ Successful Buys: ${this.stats.successfulBuys}`);
    console.log(`   📈 Success Rate: ${successRate}%`);
    console.log(`   💰 Total Spent: ${this.stats.totalSpent.toFixed(4)} SOL`);
    console.log(`   ⚡ Avg Execution: ${this.stats.averageExecutionTime.toFixed(0)}ms`);
    console.log(`========================\n`);
  }

  /**
   * Log final statistics when stopping
   */
  private logFinalStats(): void {
    console.log(`\n🏁 === FINAL STATISTICS ===`);
    this.logCurrentStats();
  }

  /**
   * Update bot filters
   */
  updateFilters(newFilters: Partial<typeof this.filters>): void {
    this.filters = { ...this.filters, ...newFilters };
    console.log(`🔧 Bot filters updated:`, this.filters);
  }

  /**
   * Clean up seen tokens to prevent memory leaks
   */
  private cleanupSeenTokens(): void {
    const beforeCount = this.seenTokens.size;
    if (this.seenTokens.size > 1000) {
      this.seenTokens.clear();
      console.log(`🧹 Cleaned up seen tokens. Before: ${beforeCount}, After: ${this.seenTokens.size}`);
    }
    
    this.cleanCache();
    console.log(`🧹 HTTP cache cleaned. Current size: ${this.httpCache.size}`);
  }

  /**
   * Get current bot statistics
   */
  getStats(): BotStats {
    return { 
      ...this.stats, 
      uptime: Date.now() - this.stats.startTime 
    };
  }

  /**
   * Check if bot is currently active
   */
  isRunning(): boolean {
    return this.isActive;
  }
}