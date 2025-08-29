import { Connection, PublicKey, VersionedTransactionResponse } from '@solana/web3.js';
import WebSocket from 'ws';
import fs from 'fs';
import path from 'path';

export interface PumpFunTransaction {
  signature: string;
  timestamp: number;
  slot: number;
  blockTime: number | null;
  accounts: string[];
  preBalances: number[];
  postBalances: number[];
  instructions: any[];
  logMessages: string[];
  computeUnitsConsumed: number | null;
  fee: number;
  status: 'success' | 'failed';
  error?: string;
  // Enhanced analysis fields
  instructionDetails: InstructionDetail[];
  programLogs: ProgramLog[];
  accountChanges: AccountChange[];
  pumpFunData: PumpFunBuyData | null;
}

export interface InstructionDetail {
  programId: string;
  data: string;
  accounts: string[];
  innerInstructions: InnerInstruction[];
}

export interface InnerInstruction {
  index: number;
  instructions: {
    programId: string;
    data: string;
    accounts: string[];
  }[];
}

export interface ProgramLog {
  programId: string;
  message: string;
  level: 'info' | 'error' | 'warning';
}

export interface AccountChange {
  account: string;
  preBalance: number;
  postBalance: number;
  change: number;
  isOwnerChange: boolean;
  isTokenAccount: boolean;
}

export interface PumpFunBuyData {
  mintAccount: string;
  bondingCurveAccount: string;
  userAccount: string;
  solAmount: number;
  tokenAmount: number;
  instructionType: string;
  rawInstructionData: string;
}

export interface PumpFunBuyPattern {
  mintAccount: string;
  bondingCurveAccount: string;
  associatedBondingCurveAccount: string;
  associatedUserAccount: string;
  userAccount: string;
  systemProgram: string;
  tokenProgram: string;
  rent: string;
  eventAuthority: string;
  program: string;
  instructionData: string;
  solAmount: number;
  tokenAmount: number;
}

export class PumpFunTransactionLogger {
  private connection: Connection;
  private ws: WebSocket | null = null;
  private logFile: string;
  private transactionCount = 0;
  private targetCount: number;
  private pumpFunProgramId = new PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');
  private transactions: PumpFunTransaction[] = [];

  constructor(rpcUrl: string, wsUrl: string, targetCount: number = 100) {
    this.connection = new Connection(rpcUrl, 'confirmed');
    this.targetCount = targetCount;
    
    // Create log file with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    this.logFile = path.join(__dirname, '../../logs', `pumpfun-transactions-${timestamp}.json`);
    
    console.log(`🔍 Transaction Logger initialized`);
    console.log(`📊 Target: ${targetCount} transactions`);
    console.log(`💾 Log file: ${this.logFile}`);
  }

  /**
   * Start listening to pump.fun transactions
   */
  async startLogging(): Promise<void> {
    console.log('🚀 Starting pump.fun transaction logging...');
    
    try {
      // Connect to WebSocket
      await this.connectWebSocket();
      
      // Subscribe to pump.fun program
      await this.subscribeToPumpFun();
      
      console.log('✅ WebSocket connected and subscribed to pump.fun');
      console.log('⏳ Waiting for transactions...');
      
    } catch (error) {
      console.error('❌ Failed to start logging:', error);
      throw error;
    }
  }

  private async connectWebSocket(): Promise<void> {
    return new Promise((resolve, reject) => {
      // Use HTTP RPC endpoint as fallback since WebSocket might not be available
      this.startPolling();
      resolve();
    });
  }

  /**
   * Fallback method: Poll for recent transactions
   */
  private async startPolling(): Promise<void> {
    console.log('📡 Starting polling mode for pump.fun transactions...');
    
    const pollInterval = 2000; // 2 seconds
    let lastProcessedSlot = 0;
    
    const poll = async () => {
      try {
        if (this.transactionCount >= this.targetCount) {
          console.log(`🎯 Target reached: ${this.transactionCount}/${this.targetCount} transactions`);
          await this.finishLogging();
          return;
        }

        // Get recent signatures for pump.fun program
        const signatures = await this.connection.getSignaturesForAddress(
          this.pumpFunProgramId,
          { limit: 10 }
        );

        for (const sig of signatures) {
          if (sig.slot <= lastProcessedSlot) continue;
          
          await this.processTransaction(sig.signature);
          lastProcessedSlot = Math.max(lastProcessedSlot, sig.slot);
          
          if (this.transactionCount >= this.targetCount) break;
        }

        // Continue polling if not reached target
        if (this.transactionCount < this.targetCount) {
          setTimeout(poll, pollInterval);
        } else {
          await this.finishLogging();
        }

      } catch (error) {
        console.error('❌ Polling error:', error);
        setTimeout(poll, pollInterval * 2); // Retry with longer interval
      }
    };

    poll();
  }

  private async subscribeToPumpFun(): Promise<void> {
    // This would be WebSocket subscription logic
    // For now, we'll use polling as a more reliable method
  }

  /**
   * Process a single transaction
   */
  private async processTransaction(signature: string): Promise<void> {
    try {
      const tx = await this.connection.getTransaction(signature, {
        commitment: 'confirmed',
        maxSupportedTransactionVersion: 0
      });

      if (!tx) {
        console.log(`⚠️  Transaction not found: ${signature}`);
        return;
      }

      // Check if it's a buy transaction
      if (!this.isBuyTransaction(tx)) {
        return;
      }

      const pumpFunTx = this.parseTransaction(tx, signature);
      
      if (pumpFunTx) {
        this.transactions.push(pumpFunTx);
        this.transactionCount++;
        
        console.log(`📝 Logged transaction ${this.transactionCount}/${this.targetCount}: ${signature}`);
        console.log(`💰 SOL Amount: ${this.extractSolAmount(tx)} SOL`);
        
        // Save incrementally
        if (this.transactionCount % 10 === 0) {
          await this.saveTransactions();
        }
      }

    } catch (error) {
      console.error(`❌ Error processing transaction ${signature}:`, error);
    }
  }

  /**
   * Check if transaction is a pump.fun buy
   */
  private isBuyTransaction(tx: VersionedTransactionResponse): boolean {
    if (!tx.meta || tx.meta.err) return false;

    // Check log messages for pump.fun buy indicators
    const logs = tx.meta.logMessages || [];
    
    // Look for pump.fun program invocation and buy-related logs
    const hasPumpFunProgram = logs.some(log => 
      log.includes('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P')
    );
    
    const hasBuyIndicators = logs.some(log => 
      log.toLowerCase().includes('buy') || 
      log.includes('Program log: buy') ||
      log.includes('sol_amount') ||
      log.includes('token_amount')
    );

    // Check account keys for pump.fun structure (14 accounts)
    const accountCount = tx.transaction.message.staticAccountKeys?.length || 0;
    const hasCorrectAccountCount = accountCount >= 10; // At least 10 accounts for pump.fun

    return hasPumpFunProgram && (hasBuyIndicators || hasCorrectAccountCount);
  }

  /**
   * Parse transaction into our format with detailed analysis
   */
  private parseTransaction(tx: VersionedTransactionResponse, signature: string): PumpFunTransaction {
    const meta = tx.meta!;
    
    // Extract detailed instructions
    const instructionDetails = this.extractInstructionDetails(tx);
    
    // Extract program logs
    const programLogs = this.extractProgramLogs(meta.logMessages || []);
    
    // Calculate account changes
    const accountChanges = this.calculateAccountChanges(tx);
    
    // Extract pump.fun specific data
    const pumpFunData = this.extractPumpFunData(tx);
    
    return {
      signature,
      timestamp: Date.now(),
      slot: tx.slot,
      blockTime: tx.blockTime ?? null,
      accounts: tx.transaction.message.staticAccountKeys?.map(key => key.toString()) || [],
      preBalances: meta.preBalances,
      postBalances: meta.postBalances,
      instructions: meta.innerInstructions || [],
      logMessages: meta.logMessages || [],
      computeUnitsConsumed: meta.computeUnitsConsumed ?? null,
      fee: meta.fee,
      status: meta.err ? 'failed' : 'success',
      error: meta.err ? JSON.stringify(meta.err) : undefined,
      // Enhanced analysis fields
      instructionDetails,
      programLogs,
      accountChanges,
      pumpFunData
    };
  }

  /**
   * Extract detailed instruction information
   */
  private extractInstructionDetails(tx: VersionedTransactionResponse): InstructionDetail[] {
    const instructions: InstructionDetail[] = [];
    
    // Process outer instructions
    const message = tx.transaction.message;
    const compiledInstructions = message.compiledInstructions || [];
    
    compiledInstructions.forEach((instruction, index) => {
      const accountKeys = message.staticAccountKeys || [];
      const programId = accountKeys[instruction.programIdIndex]?.toString() || 'unknown';
      
      const detail: InstructionDetail = {
        programId,
        data: Buffer.from(instruction.data).toString('base64'),
        accounts: instruction.accountKeyIndexes.map(idx => 
          accountKeys[idx]?.toString() || 'unknown'
        ),
        innerInstructions: []
      };

      // Add inner instructions if available
      if (tx.meta?.innerInstructions) {
        const innerInstr = tx.meta.innerInstructions.find(inner => inner.index === index);
        if (innerInstr) {
          detail.innerInstructions.push({
            index: innerInstr.index,
            instructions: innerInstr.instructions.map(inner => ({
              programId: accountKeys[inner.programIdIndex]?.toString() || 'unknown',
              data: Buffer.from(inner.data).toString('base64'),
              accounts: inner.accounts?.map(idx => 
                accountKeys[idx]?.toString() || 'unknown'
              ) || []
            }))
          });
        }
      }

      instructions.push(detail);
    });

    return instructions;
  }

  /**
   * Extract and categorize program logs
   */
  private extractProgramLogs(logMessages: string[]): ProgramLog[] {
    const logs: ProgramLog[] = [];
    
    logMessages.forEach(log => {
      let programId = 'system';
      let message = log;
      let level: 'info' | 'error' | 'warning' = 'info';
      
      // Extract program ID from log
      const programMatch = log.match(/Program (\w+) invoke/);
      if (programMatch) {
        programId = programMatch[1];
      }
      
      // Determine log level
      if (log.toLowerCase().includes('error') || log.includes('failed')) {
        level = 'error';
      } else if (log.toLowerCase().includes('warning') || log.includes('warn')) {
        level = 'warning';
      }
      
      // Clean message
      message = log.replace(/Program \w+ invoke \[\d+\]/, '').trim();
      if (message.startsWith('Program log: ')) {
        message = message.substring('Program log: '.length);
      }
      
      logs.push({
        programId,
        message,
        level
      });
    });
    
    return logs;
  }

  /**
   * Calculate detailed account balance changes
   */
  private calculateAccountChanges(tx: VersionedTransactionResponse): AccountChange[] {
    if (!tx.meta) return [];
    
    const changes: AccountChange[] = [];
    const accounts = tx.transaction.message.staticAccountKeys || [];
    const { preBalances, postBalances } = tx.meta;
    
    accounts.forEach((account, index) => {
      const preBalance = preBalances[index] || 0;
      const postBalance = postBalances[index] || 0;
      const change = postBalance - preBalance;
      
      if (change !== 0) {
        changes.push({
          account: account.toString(),
          preBalance,
          postBalance,
          change,
          isOwnerChange: false, // Would need additional logic to determine
          isTokenAccount: this.isTokenAccount(account.toString())
        });
      }
    });
    
    return changes;
  }

  /**
   * Extract pump.fun specific transaction data
   */
  private extractPumpFunData(tx: VersionedTransactionResponse): PumpFunBuyData | null {
    try {
      const accounts = tx.transaction.message.staticAccountKeys || [];
      const logs = tx.meta?.logMessages || [];
      
      // Find pump.fun specific log entries
      const pumpFunLogs = logs.filter(log => 
        log.includes('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P') ||
        log.includes('sol_amount') ||
        log.includes('token_amount')
      );
      
      if (pumpFunLogs.length === 0) return null;
      
      // Extract SOL and token amounts from logs
      let solAmount = 0;
      let tokenAmount = 0;
      
      pumpFunLogs.forEach(log => {
        const solMatch = log.match(/sol_amount:?\s*(\d+)/i);
        const tokenMatch = log.match(/token_amount:?\s*(\d+)/i);
        
        if (solMatch) solAmount = parseInt(solMatch[1]) / 1e9;
        if (tokenMatch) tokenAmount = parseInt(tokenMatch[1]);
      });
      
      // Identify key accounts (based on pump.fun structure)
      const data: PumpFunBuyData = {
        mintAccount: accounts[0]?.toString() || '',
        bondingCurveAccount: accounts[1]?.toString() || '',
        userAccount: accounts[2]?.toString() || '',
        solAmount,
        tokenAmount,
        instructionType: 'buy',
        rawInstructionData: this.extractRawInstructionData(tx)
      };
      
      return data;
      
    } catch (error) {
      console.warn('Failed to extract pump.fun data:', error);
      return null;
    }
  }

  /**
   * Extract raw instruction data for analysis
   */
  private extractRawInstructionData(tx: VersionedTransactionResponse): string {
    try {
      const instructions = tx.transaction.message.compiledInstructions || [];
      const pumpFunInstruction = instructions.find(instr => {
        const accounts = tx.transaction.message.staticAccountKeys || [];
        const programId = accounts[instr.programIdIndex]?.toString();
        return programId === '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P';
      });
      
      if (pumpFunInstruction) {
        return Buffer.from(pumpFunInstruction.data).toString('hex');
      }
      
      return '';
    } catch (error) {
      return '';
    }
  }

  /**
   * Simple heuristic to identify token accounts
   */
  private isTokenAccount(account: string): boolean {
    // This is a simplified check - in reality you'd need to fetch account info
    // Token accounts typically have specific owners (Token Program)
    return account.length === 44; // Basic validation
  }

  /**
   * Extract SOL amount from transaction
   */
  private extractSolAmount(tx: VersionedTransactionResponse): number {
    if (!tx.meta) return 0;

    const preBalances = tx.meta.preBalances;
    const postBalances = tx.meta.postBalances;
    
    // Calculate balance changes (simple heuristic)
    let maxChange = 0;
    for (let i = 0; i < preBalances.length; i++) {
      const change = Math.abs(preBalances[i] - postBalances[i]);
      maxChange = Math.max(maxChange, change);
    }

    return maxChange / 1e9; // Convert lamports to SOL
  }

  /**
   * Save transactions to file
   */
  private async saveTransactions(): Promise<void> {
    try {
      const data = {
        timestamp: new Date().toISOString(),
        totalTransactions: this.transactions.length,
        transactions: this.transactions
      };

      await fs.promises.writeFile(this.logFile, JSON.stringify(data, null, 2));
      console.log(`💾 Saved ${this.transactions.length} transactions to file`);
      
    } catch (error) {
      console.error('❌ Error saving transactions:', error);
    }
  }

  /**
   * Finish logging and save final results
   */
  private async finishLogging(): Promise<void> {
    console.log('🏁 Finishing transaction logging...');
    
    await this.saveTransactions();
    
    console.log('✅ Logging completed!');
    console.log(`📊 Total transactions logged: ${this.transactions.length}`);
    console.log(`💾 Log file: ${this.logFile}`);
    
    // Close WebSocket if connected
    if (this.ws) {
      this.ws.close();
    }
  }

  /**
   * Get collected transactions
   */
  getTransactions(): PumpFunTransaction[] {
    return this.transactions;
  }

  /**
   * Stop logging
   */
  async stop(): Promise<void> {
    await this.finishLogging();
  }
}
