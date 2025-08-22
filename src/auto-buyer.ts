import { Connection, PublicKey, Keypair, Transaction } from '@solana/web3.js';
import { createAssociatedTokenAccountInstruction } from '@solana/spl-token';
import BN from 'bn.js';
import { 
  PumpFunAddressProvider,
  PumpFunInstructionBuilder,
  PumpFunCurveManager
} from './platforms/pumpfun';
import { PriorityFeeManager } from './core/priority-fee';
import { CONFIG } from './config';

/**
 * Configuration for automatic buying
 */
export interface AutoBuyConfig {
  /** Amount to spend in SOL */
  buyAmountSol: number;
  /** Maximum slippage tolerance (0.1 = 10%) */
  maxSlippage: number;
  /** Maximum retries on failure */
  maxRetries: number;
  /** Delay after token detection before buying (ms) */
  stabilizationDelay: number;
  /** Use priority fees for faster execution */
  usePriorityFee: boolean;
  /** Minimum liquidity required before buying (in SOL) */
  minLiquidity?: number;
  /** Maximum market cap before buying (in SOL) */
  maxMarketCap?: number;
}

/**
 * Result of an auto-buy attempt
 */
export interface AutoBuyResult {
  success: boolean;
  signature?: string;
  tokensReceived?: BN;
  error?: string;
  executionTimeMs: number;
  finalPrice?: number;
  slippageActual?: number;
}

/**
 * Token information for auto-buying
 */
export interface TokenInfo {
  mint: PublicKey;
  bondingCurve: PublicKey;
  associatedBondingCurve: PublicKey;
  creator: PublicKey;
  name?: string;
  symbol?: string;
  detected_at: number;
}

/**
 * 🚀 Automatic Token Buyer - Chainstack Style
 * 
 * This class automatically executes buy orders immediately after token detection
 * with proper risk management, slippage protection, and retry logic.
 */
export class AutoBuyer {
  private connection: Connection;
  private wallet: Keypair;
  private config: AutoBuyConfig;
  private curveManager: PumpFunCurveManager;
  private priorityFeeManager?: PriorityFeeManager;

  constructor(
    connection: Connection,
    wallet: Keypair,
    config: AutoBuyConfig,
    priorityFeeManager?: PriorityFeeManager
  ) {
    this.connection = connection;
    this.wallet = wallet;
    this.config = config;
    this.curveManager = new PumpFunCurveManager(connection);
    this.priorityFeeManager = priorityFeeManager;

    console.log(`🤖 AutoBuyer initialized:`);
    console.log(`   💰 Buy Amount: ${config.buyAmountSol} SOL`);
    console.log(`   📊 Max Slippage: ${(config.maxSlippage * 100).toFixed(1)}%`);
    console.log(`   🔄 Max Retries: ${config.maxRetries}`);
    console.log(`   ⏱️ Stabilization: ${config.stabilizationDelay}ms`);
    console.log(`   🚀 Priority Fee: ${config.usePriorityFee ? 'Enabled' : 'Disabled'}`);
  }

  /**
   * Main entry point: Execute automatic buy for detected token
   * @param tokenInfo Token information from detection
   * @returns Auto-buy result
   */
  async executeBuy(tokenInfo: TokenInfo): Promise<AutoBuyResult> {
    const startTime = Date.now();
    
    try {
      console.log(`🎯 AUTO-BUY TRIGGERED for ${tokenInfo.mint.toString()}`);
      
      // 1. Wait for stabilization if configured
      if (this.config.stabilizationDelay > 0) {
        console.log(`⏳ Waiting ${this.config.stabilizationDelay}ms for market stabilization...`);
        await this.sleep(this.config.stabilizationDelay);
      }

      // 2. Pre-flight checks
      const preflightResult = await this.preflightChecks(tokenInfo);
      if (!preflightResult.passed) {
        return {
          success: false,
          error: preflightResult.reason,
          executionTimeMs: Date.now() - startTime
        };
      }

      // 3. Execute buy with retries
      let lastError: any;
      for (let attempt = 1; attempt <= this.config.maxRetries; attempt++) {
        try {
          console.log(`🔄 Buy attempt ${attempt}/${this.config.maxRetries}`);
          
          const result = await this.executeSingleBuy(tokenInfo);
          
          return {
            success: true,
            signature: result.signature,
            tokensReceived: result.tokensReceived,
            executionTimeMs: Date.now() - startTime,
            finalPrice: result.finalPrice,
            slippageActual: result.slippageActual
          };

        } catch (error) {
          lastError = error;
          console.error(`❌ Attempt ${attempt} failed:`, error);
          
          if (attempt < this.config.maxRetries) {
            const waitTime = Math.min(1000 * Math.pow(2, attempt - 1), 5000); // Exponential backoff, max 5s
            console.log(`⏱️ Retrying in ${waitTime}ms...`);
            await this.sleep(waitTime);
          }
        }
      }

      // All attempts failed
      return {
        success: false,
        error: `All ${this.config.maxRetries} attempts failed. Last error: ${lastError}`,
        executionTimeMs: Date.now() - startTime
      };

    } catch (error) {
      console.error('💥 Fatal error in auto-buy:', error);
      return {
        success: false,
        error: `Fatal error: ${error}`,
        executionTimeMs: Date.now() - startTime
      };
    }
  }

  /**
   * Pre-flight checks before buying
   */
  private async preflightChecks(tokenInfo: TokenInfo): Promise<{ passed: boolean; reason?: string }> {
    try {
      // Check if curve exists and get state
      const curveState = await this.curveManager.getBondingCurveState(tokenInfo.bondingCurve);
      if (!curveState) {
        return { passed: false, reason: 'Bonding curve not found or invalid' };
      }

      // Check if curve is complete
      if (this.curveManager.isCurveComplete(curveState)) {
        return { passed: false, reason: 'Bonding curve already completed (migrated to Raydium)' };
      }

      // Check minimum liquidity
      if (this.config.minLiquidity) {
        const realSolReserves = curveState.realSolReserves.toNumber() / 1e9; // Convert to SOL
        if (realSolReserves < this.config.minLiquidity) {
          return { 
            passed: false, 
            reason: `Insufficient liquidity: ${realSolReserves.toFixed(4)} SOL < ${this.config.minLiquidity} SOL` 
          };
        }
      }

      // Check maximum market cap
      if (this.config.maxMarketCap) {
        const price = this.curveManager.calculatePrice(curveState);
        const marketCap = price * (curveState.tokenTotalSupply.toNumber() / 1e6); // Assuming 6 decimals
        if (marketCap > this.config.maxMarketCap) {
          return { 
            passed: false, 
            reason: `Market cap too high: ${marketCap.toFixed(4)} SOL > ${this.config.maxMarketCap} SOL` 
          };
        }
      }

      // Check wallet balance
      const walletBalance = await this.connection.getBalance(this.wallet.publicKey);
      const requiredBalance = (this.config.buyAmountSol * 1.1) * 1e9; // 10% buffer for fees
      if (walletBalance < requiredBalance) {
        return { 
          passed: false, 
          reason: `Insufficient wallet balance: ${(walletBalance / 1e9).toFixed(4)} SOL < ${(requiredBalance / 1e9).toFixed(4)} SOL` 
        };
      }

      console.log(`✅ Pre-flight checks passed:`);
      console.log(`   📊 Curve Progress: ${this.curveManager.getCurveProgress(curveState).toFixed(2)}%`);
      console.log(`   💰 Current Price: ${this.curveManager.calculatePrice(curveState).toFixed(8)} SOL`);
      console.log(`   💧 Real SOL Reserves: ${(curveState.realSolReserves.toNumber() / 1e9).toFixed(4)} SOL`);

      return { passed: true };

    } catch (error) {
      return { passed: false, reason: `Pre-flight check failed: ${error}` };
    }
  }

  /**
   * Execute single buy attempt
   */
  private async executeSingleBuy(tokenInfo: TokenInfo): Promise<{
    signature: string;
    tokensReceived: BN;
    finalPrice: number;
    slippageActual: number;
  }> {
    // 1. Get all required addresses
    const addresses = await PumpFunAddressProvider.getRequiredAddressesForBuy(
      tokenInfo.mint,
      this.wallet.publicKey
    );

    // 2. Get current curve state for calculations
    const curveState = await this.curveManager.getBondingCurveState(addresses.bondingCurve);
    if (!curveState) {
      throw new Error('Unable to fetch curve state');
    }

    // 3. Calculate amounts
    const buyAmountLamports = new BN(this.config.buyAmountSol * 1e9);
    const maxSolCost = buyAmountLamports.mul(new BN(Math.floor((1 + this.config.maxSlippage) * 1000))).div(new BN(1000));
    
    // Calculate expected tokens
    const expectedTokens = this.curveManager.calculateTokensOut(curveState, buyAmountLamports);
    const preBuyPrice = this.curveManager.calculatePrice(curveState);

    console.log(`📋 Trade Details:`);
    console.log(`   💰 Buy Amount: ${this.config.buyAmountSol} SOL`);
    console.log(`   🎯 Expected Tokens: ${(expectedTokens.toNumber() / 1e6).toFixed(6)}`);
    console.log(`   💲 Pre-buy Price: ${preBuyPrice.toFixed(8)} SOL`);
    console.log(`   🛡️ Max SOL Cost: ${(maxSolCost.toNumber() / 1e9).toFixed(6)} SOL`);

    // 4. Build transaction
    const instructions = [];

    // Check if user token account exists, create if not
    const userTokenAccountInfo = await this.connection.getAccountInfo(addresses.userTokenAccount);
    if (!userTokenAccountInfo) {
      const createAtaIx = createAssociatedTokenAccountInstruction(
        this.wallet.publicKey,        // payer
        addresses.userTokenAccount,   // ata
        this.wallet.publicKey,        // owner
        addresses.mint                // mint
      );
      instructions.push(createAtaIx);
      console.log(`📝 Adding create ATA instruction`);
    }

    // Add priority fee if enabled
    if (this.config.usePriorityFee && this.priorityFeeManager) {
      const priorityFee = await this.priorityFeeManager.calculatePriorityFee([
        addresses.bondingCurve,
        addresses.mint
      ]);
      
      if (priorityFee) {
        // Note: Priority fee logic would go here
        // This would require additional Solana transaction modifiers
        console.log(`🚀 Priority fee: ${priorityFee} microlamports`);
      }
    }

    // Build buy instruction
    const buyIx = PumpFunInstructionBuilder.createBuyInstruction({
      mint: addresses.mint,
      bondingCurve: addresses.bondingCurve,
      associatedBondingCurve: addresses.associatedBondingCurve,
      userTokenAccount: addresses.userTokenAccount,
      buyer: addresses.buyer,
      global: addresses.global,
      amount: buyAmountLamports,
      maxSolCost: maxSolCost
    });

    instructions.push(buyIx);

    // 5. Create and send transaction
    const transaction = new Transaction().add(...instructions);
    const { blockhash } = await this.connection.getLatestBlockhash('confirmed');
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = this.wallet.publicKey;

    // Sign and send
    transaction.sign(this.wallet);
    const signature = await this.connection.sendRawTransaction(transaction.serialize(), {
      skipPreflight: false,
      preflightCommitment: 'confirmed'
    });

    console.log(`🚀 Transaction sent: ${signature}`);

    // 6. Confirm transaction
    const confirmation = await this.connection.confirmTransaction(signature, 'confirmed');
    if (confirmation.value.err) {
      throw new Error(`Transaction failed: ${JSON.stringify(confirmation.value.err)}`);
    }

    console.log(`✅ AUTO-BUY SUCCESS: ${signature}`);

    // 7. Calculate actual results
    const tokensReceived = expectedTokens; // Simplified - in reality, parse transaction logs
    const actualSlippage = 0; // Would calculate from actual execution

    return {
      signature,
      tokensReceived,
      finalPrice: preBuyPrice, // Simplified
      slippageActual: actualSlippage
    };
  }

  /**
   * Utility: Sleep for given milliseconds
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get default auto-buy configuration
   */
  static getDefaultConfig(): AutoBuyConfig {
    return {
      buyAmountSol: CONFIG.BASE_POSITION_SIZE,
      maxSlippage: CONFIG.MAX_SLIPPAGE,
      maxRetries: CONFIG.MAX_RETRIES,
      stabilizationDelay: 2000, // 2 seconds
      usePriorityFee: CONFIG.PRIORITY_FEES.ENABLE_DYNAMIC,
      minLiquidity: 1.0, // 1 SOL minimum
      maxMarketCap: 100.0 // 100 SOL maximum
    };
  }

  /**
   * Create auto-buyer with default configuration
   */
  static createDefault(
    connection: Connection,
    wallet: Keypair,
    priorityFeeManager?: PriorityFeeManager
  ): AutoBuyer {
    return new AutoBuyer(
      connection,
      wallet,
      AutoBuyer.getDefaultConfig(),
      priorityFeeManager
    );
  }
}
