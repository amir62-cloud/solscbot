import { Connection, PublicKey, Keypair, Transaction, VersionedTransaction, TransactionMessage, SystemProgram, SYSVAR_RENT_PUBKEY, ComputeBudgetProgram, TransactionInstruction } from '@solana/web3.js';
import { createAssociatedTokenAccountInstruction, getAssociatedTokenAddress, TOKEN_PROGRAM_ID } from '@solana/spl-token';
import BN from 'bn.js';
import { 
  PumpFunInstructionBuilder,
  PumpFunCurveManager,
  getRequiredAddressesForBuy,
  PriorityFeeManager
} from './';
import { getBondingCurveStatus } from './platforms/pumpfun/curve-manager';
import { TradeLogger } from './trade-logger';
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
  timestamp: number;
  tokenAddress: string;
  solSpent?: number;
  executionTimeMs?: number;
  finalPrice?: number;
}

/**
 * Token information for buying
 */
export interface TokenInfo {
  mint: PublicKey;
  bondingCurve: PublicKey;
  associatedBondingCurve?: PublicKey;
  creator?: PublicKey;
  symbol?: string;
  name?: string;
  uri?: string;
  secondsSinceCreation?: number;
  detected_at?: number;
  createdTimestamp?: number;
}

export class AutoBuyer {
  private connection: Connection;
  private wallet: Keypair;
  private config: AutoBuyConfig;
  private priorityFeeManager: PriorityFeeManager;
  private tradeLogger: TradeLogger;

  constructor(
    connection: Connection,
    wallet: Keypair,
    config: AutoBuyConfig,
    priorityFeeManager: PriorityFeeManager,
    tradeLogger: TradeLogger
  ) {
    this.connection = connection;
    this.wallet = wallet;
    this.config = config;
    this.priorityFeeManager = priorityFeeManager;
    this.tradeLogger = tradeLogger;
  }

  static getDefaultConfig(): AutoBuyConfig {
    return {
      buyAmountSol: 0.01,
      maxSlippage: 0.1,
      maxRetries: 3,
      stabilizationDelay: 2000,
      usePriorityFee: true
    };
  }

  // متد اصلی executeBuy که توسط pump-bot فراخوانی میشه
  async executeBuy(tokenInfo: TokenInfo): Promise<AutoBuyResult> {
    const startTime = Date.now();
    console.log(`🎯 شروع خرید token: ${tokenInfo.mint.toString()}`);

    try {
      // شبیه‌سازی تراکنش قبل از ارسال
      console.log(`🔍 شبیه‌سازی تراکنش...`);
      const simulationResult = await this.simulateTransaction(tokenInfo);
      
      if (!simulationResult.success) {
        console.error(`❌ شبیه‌سازی ناموفق: ${simulationResult.error}`);
        return {
          success: false,
          error: simulationResult.error,
          timestamp: Date.now(),
          tokenAddress: tokenInfo.mint.toString()
        };
      }
      
      console.log(`✅ شبیه‌سازی موفق! ارسال تراکنش واقعی...`);
      
      // ارسال تراکنش واقعی
      const transaction = simulationResult.transaction!;
      const signature = await this.connection.sendTransaction(transaction);
      
      console.log(`📋 Signature: ${signature}`);
      
      // تأیید تراکنش
      const confirmation = await this.connection.confirmTransaction(signature, 'confirmed');
      
      if (confirmation.value.err) {
        console.error(`❌ تراکنش رد شد:`, confirmation.value.err);
        return {
          success: false,
          error: `تراکنش رد شد: ${JSON.stringify(confirmation.value.err)}`,
          timestamp: Date.now(),
          tokenAddress: tokenInfo.mint.toString()
        };
      }
      
      console.log(`✅ تراکنش تأیید شد!`);
      
      return {
        success: true,
        signature,
        timestamp: Date.now(),
        tokenAddress: tokenInfo.mint.toString(),
        solSpent: this.config.buyAmountSol
      };
      
    } catch (error) {
      console.error(`❌ خطا در executeBuy:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
        timestamp: Date.now(),
        tokenAddress: tokenInfo.mint.toString()
      };
    }
  }

  // متد جدید برای شبیه‌سازی تراکنش
  private async simulateTransaction(
    tokenInfo: TokenInfo
  ): Promise<{ success: boolean; transaction?: VersionedTransaction; error?: string }> {
    try {
      // دریافت creator از curve data اگر وجود نداره
      let creator = tokenInfo.creator;
      if (!creator) {
        // برای تست از wallet خودمون استفاده میکنیم
        creator = this.wallet.publicKey;
      }
      
      // دریافت آدرس‌های مورد نیاز
      const addresses = await getRequiredAddressesForBuy(
        tokenInfo.mint,
        creator,
        this.wallet.publicKey
      );
      
      // محاسبه مقدار tokens
      const solAmountLamports = new BN(this.config.buyAmountSol * 1e9);
      const curveData = await getBondingCurveStatus(this.connection, addresses.bondingCurve);
      
      if (!curveData) {
        return {
          success: false,
          error: 'خطا در دریافت curve data'
        };
      }
      
      const curveManager = new PumpFunCurveManager(this.connection);
      
      // محاسبه tokens با استفاده از curve data
      const virtualSolReserves = curveData.virtualSolReserves;
      const virtualTokenReserves = curveData.virtualTokenReserves;
      
      const expectedTokens = solAmountLamports
        .mul(virtualTokenReserves)
        .div(virtualSolReserves.add(solAmountLamports));

      // ساخت instruction خرید
      const buyIx = PumpFunInstructionBuilder.createBuyInstruction({
        mint: addresses.mint,
        bondingCurve: addresses.bondingCurve,
        associatedBondingCurve: addresses.associatedBondingCurve,
        userTokenAccount: addresses.associatedUser,
        creatorVault: addresses.creatorVault,
        buyer: addresses.user,
        solAmount: solAmountLamports,
        minTokenAmount: expectedTokens
      });

      const instructions = [
        ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 100000 }),
        ComputeBudgetProgram.setComputeUnitLimit({ units: 200000 })
      ];

      // بررسی وجود ATA و ایجاد در صورت نیاز
      const ataInfo = await this.connection.getAccountInfo(addresses.associatedUser);
      if (!ataInfo) {
        instructions.push(
          createAssociatedTokenAccountInstruction(
            this.wallet.publicKey,
            addresses.associatedUser,
            this.wallet.publicKey,
            tokenInfo.mint
          )
        );
      }

      instructions.push(buyIx);

      // ساخت تراکنش
      const { blockhash } = await this.connection.getLatestBlockhash();
      const messageV0 = new TransactionMessage({
        payerKey: this.wallet.publicKey,
        recentBlockhash: blockhash,
        instructions,
      }).compileToV0Message();

      const transaction = new VersionedTransaction(messageV0);
      transaction.sign([this.wallet]);

      // شبیه‌سازی
      const simulation = await this.connection.simulateTransaction(transaction, {
        replaceRecentBlockhash: true,
        commitment: 'confirmed'
      });

      if (simulation.value.err) {
        return {
          success: false,
          error: `شبیه‌سازی ناموفق: ${JSON.stringify(simulation.value.err)}`
        };
      }

      return {
        success: true,
        transaction
      };

    } catch (error) {
      return {
        success: false,
        error: `خطا در شبیه‌سازی: ${error instanceof Error ? error.message : String(error)}`
      };
    }
  }
}
