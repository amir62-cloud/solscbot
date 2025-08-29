import { PumpFunTransaction, PumpFunBuyPattern, InstructionDetail, ProgramLog } from './TransactionLogger';
import fs from 'fs';
import path from 'path';

export interface StandardPattern {
  accountCount: number;
  requiredAccounts: string[];
  instructionStructure: InstructionStandard;
  expectedLogs: LogStandard[];
  balanceChangePattern: BalanceStandard;
  programFlow: ProgramFlowStandard;
}

export interface InstructionStandard {
  mainProgramId: string;
  expectedInstructionCount: number;
  expectedDataSize: number;
  requiredInnerInstructions: string[];
}

export interface LogStandard {
  programId: string;
  expectedMessages: string[];
  requiredKeywords: string[];
}

export interface BalanceStandard {
  expectedAccountChanges: number;
  minimumSolTransfer: number;
  maximumSolTransfer: number;
}

export interface ProgramFlowStandard {
  expectedPrograms: string[];
  programOrder: string[];
  criticalLogs: string[];
}

export interface ComparisonResult {
  transactionSignature: string;
  matches: {
    accountCount: boolean;
    accountStructure: boolean;
    instructionFormat: boolean;
    logPattern: boolean;
    balanceChanges: boolean;
    programFlow: boolean;
    instructionDetails: boolean;
  };
  differences: string[];
  confidence: number;
  extractedPattern: PumpFunBuyPattern | null;
  detailedAnalysis: {
    instructionAnalysis: InstructionAnalysis;
    logAnalysis: LogAnalysis;
    flowAnalysis: FlowAnalysis;
  };
}

export interface InstructionAnalysis {
  foundInstructions: InstructionDetail[];
  missingInstructions: string[];
  unexpectedInstructions: string[];
  dataFormatIssues: string[];
}

export interface LogAnalysis {
  foundLogs: ProgramLog[];
  missingLogs: string[];
  errorLogs: ProgramLog[];
  suspiciousPatterns: string[];
}

export interface FlowAnalysis {
  programSequence: string[];
  expectedSequence: string[];
  flowDeviations: string[];
  criticalMissing: string[];
}

export interface AggregatedAnalysis {
  totalTransactions: number;
  successfulMatches: number;
  commonPatterns: {
    accountCounts: { [count: number]: number };
    instructionSizes: { [size: number]: number };
    commonAccounts: { [account: string]: number };
    balanceChangePatterns: any[];
  };
  standardDeviations: {
    accountCountDeviation: number;
    instructionSizeDeviation: number;
  };
  recommendations: string[];
}

export class StandardsComparator {
  private expectedStandard: StandardPattern;
  private transactions: PumpFunTransaction[] = [];
  private comparisons: ComparisonResult[] = [];

  constructor() {
    // Define expected pump.fun buy standard based on our analysis
    this.expectedStandard = {
      accountCount: 14,
      requiredAccounts: [
        'mint_account',      // 0
        'bonding_curve',     // 1  
        'associated_bonding_curve', // 2
        'associated_user',   // 3
        'user',             // 4
        'system_program',   // 5
        'token_program',    // 6
        'rent',            // 7
        'event_authority', // 8
        'program'          // 9
      ],
      instructionStructure: {
        mainProgramId: '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P',
        expectedInstructionCount: 1,
        expectedDataSize: 24,
        requiredInnerInstructions: ['TokenProgram', 'SystemProgram']
      },
      expectedLogs: [
        {
          programId: '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P',
          expectedMessages: ['buy', 'invoke', 'success'],
          requiredKeywords: ['sol_amount', 'token_amount']
        }
      ],
      balanceChangePattern: {
        expectedAccountChanges: 3,
        minimumSolTransfer: 0.000001,
        maximumSolTransfer: 100.0
      },
      programFlow: {
        expectedPrograms: [
          '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P', // pump.fun
          'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',   // Token Program
          '11111111111111111111111111111111'               // System Program
        ],
        programOrder: [
          '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P',
          'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'
        ],
        criticalLogs: ['Program log: buy', 'sol_amount', 'token_amount']
      }
    };

    console.log('🔍 Standards Comparator initialized');
    console.log('📋 Expected standard loaded');
  }

  /**
   * Load transactions from logger or file
   */
  async loadTransactions(transactions?: PumpFunTransaction[], filePath?: string): Promise<void> {
    if (transactions) {
      this.transactions = transactions;
      console.log(`📊 Loaded ${transactions.length} transactions from memory`);
    } else if (filePath && fs.existsSync(filePath)) {
      const data = await fs.promises.readFile(filePath, 'utf-8');
      this.transactions = JSON.parse(data);
      console.log(`📊 Loaded ${this.transactions.length} transactions from file`);
    } else {
      console.log('⚠️  No transactions provided');
    }
  }

  /**
   * Compare all loaded transactions against the standard
   */
  async compareAllTransactions(): Promise<void> {
    console.log('🔄 Starting comparison of all transactions...');
    
    for (let i = 0; i < this.transactions.length; i++) {
      const tx = this.transactions[i];
      console.log(`📝 Comparing transaction ${i + 1}/${this.transactions.length}: ${tx.signature}`);
      
      const result = this.compareTransaction(tx);
      this.comparisons.push(result);
    }

    console.log('✅ All transactions compared');
    console.log(`📊 Successful matches: ${this.getSuccessfulMatches()}/${this.transactions.length}`);
  }

  /**
   * Compare single transaction against standard with detailed analysis
   */
  private compareTransaction(tx: PumpFunTransaction): ComparisonResult {
    const result: ComparisonResult = {
      transactionSignature: tx.signature,
      matches: {
        accountCount: false,
        accountStructure: false,
        instructionFormat: false,
        logPattern: false,
        balanceChanges: false,
        programFlow: false,
        instructionDetails: false
      },
      differences: [],
      confidence: 0,
      extractedPattern: null,
      detailedAnalysis: {
        instructionAnalysis: {
          foundInstructions: [],
          missingInstructions: [],
          unexpectedInstructions: [],
          dataFormatIssues: []
        },
        logAnalysis: {
          foundLogs: [],
          missingLogs: [],
          errorLogs: [],
          suspiciousPatterns: []
        },
        flowAnalysis: {
          programSequence: [],
          expectedSequence: this.expectedStandard.programFlow.programOrder,
          flowDeviations: [],
          criticalMissing: []
        }
      }
    };

    // 1. Check account count
    const actualAccountCount = tx.accounts.length;
    result.matches.accountCount = actualAccountCount === this.expectedStandard.accountCount;
    
    if (!result.matches.accountCount) {
      result.differences.push(`Account count mismatch: expected ${this.expectedStandard.accountCount}, got ${actualAccountCount}`);
    }

    // 2. Check account structure
    result.matches.accountStructure = this.checkAccountStructure(tx);
    if (!result.matches.accountStructure) {
      result.differences.push('Account structure does not match expected pattern');
    }

    // 3. Analyze instruction details
    result.detailedAnalysis.instructionAnalysis = this.analyzeInstructions(tx.instructionDetails);
    result.matches.instructionDetails = this.checkInstructionCompliance(result.detailedAnalysis.instructionAnalysis);
    
    // 4. Check instruction format (legacy)
    result.matches.instructionFormat = this.checkInstructionFormat(tx);
    if (!result.matches.instructionFormat) {
      result.differences.push('Instruction format does not match expected structure');
    }

    // 5. Analyze program logs
    result.detailedAnalysis.logAnalysis = this.analyzeLogs(tx.programLogs);
    result.matches.logPattern = this.checkLogCompliance(result.detailedAnalysis.logAnalysis);
    
    // 6. Check balance changes
    result.matches.balanceChanges = this.checkBalanceChanges(tx);
    if (!result.matches.balanceChanges) {
      result.differences.push('Balance change pattern does not match expected behavior');
    }

    // 7. Analyze program flow
    result.detailedAnalysis.flowAnalysis = this.analyzeProgramFlow(tx.instructionDetails, tx.programLogs);
    result.matches.programFlow = this.checkProgramFlow(result.detailedAnalysis.flowAnalysis);

    // Calculate confidence score
    const matchCount = Object.values(result.matches).filter(Boolean).length;
    result.confidence = (matchCount / Object.keys(result.matches).length) * 100;

    // Extract pattern if successful
    if (result.confidence > 70) {
      result.extractedPattern = this.extractPattern(tx);
    }

    return result;
  }

  /**
   * Analyze instruction details for compliance
   */
  private analyzeInstructions(instructions: InstructionDetail[]): InstructionAnalysis {
    const analysis: InstructionAnalysis = {
      foundInstructions: instructions,
      missingInstructions: [],
      unexpectedInstructions: [],
      dataFormatIssues: []
    };

    // Check for pump.fun main instruction
    const pumpFunInstr = instructions.find(instr => 
      instr.programId === this.expectedStandard.instructionStructure.mainProgramId
    );

    if (!pumpFunInstr) {
      analysis.missingInstructions.push('Main pump.fun instruction');
    } else {
      // Check data size
      const dataBuffer = Buffer.from(pumpFunInstr.data, 'base64');
      if (dataBuffer.length !== this.expectedStandard.instructionStructure.expectedDataSize) {
        analysis.dataFormatIssues.push(
          `Data size mismatch: expected ${this.expectedStandard.instructionStructure.expectedDataSize}, got ${dataBuffer.length}`
        );
      }
    }

    // Check for unexpected programs
    instructions.forEach(instr => {
      if (!this.expectedStandard.programFlow.expectedPrograms.includes(instr.programId)) {
        analysis.unexpectedInstructions.push(instr.programId);
      }
    });

    return analysis;
  }

  /**
   * Analyze program logs for compliance
   */
  private analyzeLogs(logs: ProgramLog[]): LogAnalysis {
    const analysis: LogAnalysis = {
      foundLogs: logs,
      missingLogs: [],
      errorLogs: logs.filter(log => log.level === 'error'),
      suspiciousPatterns: []
    };

    // Check for required logs
    this.expectedStandard.programFlow.criticalLogs.forEach(requiredLog => {
      const found = logs.some(log => log.message.includes(requiredLog));
      if (!found) {
        analysis.missingLogs.push(requiredLog);
      }
    });

    // Check for suspicious patterns
    logs.forEach(log => {
      if (log.message.toLowerCase().includes('failed') || 
          log.message.toLowerCase().includes('error') ||
          log.message.toLowerCase().includes('revert')) {
        analysis.suspiciousPatterns.push(log.message);
      }
    });

    return analysis;
  }

  /**
   * Analyze program execution flow
   */
  private analyzeProgramFlow(instructions: InstructionDetail[], logs: ProgramLog[]): FlowAnalysis {
    const analysis: FlowAnalysis = {
      programSequence: instructions.map(instr => instr.programId),
      expectedSequence: this.expectedStandard.programFlow.programOrder,
      flowDeviations: [],
      criticalMissing: []
    };

    // Check program order
    let expectedIndex = 0;
    for (const programId of analysis.programSequence) {
      if (expectedIndex < analysis.expectedSequence.length) {
        if (programId === analysis.expectedSequence[expectedIndex]) {
          expectedIndex++;
        } else if (analysis.expectedSequence.includes(programId)) {
          analysis.flowDeviations.push(`Program ${programId} appeared out of order`);
        }
      }
    }

    // Check for missing critical programs
    analysis.expectedSequence.forEach(expectedProgram => {
      if (!analysis.programSequence.includes(expectedProgram)) {
        analysis.criticalMissing.push(expectedProgram);
      }
    });

    return analysis;
  }

  /**
   * Check instruction compliance based on analysis
   */
  private checkInstructionCompliance(analysis: InstructionAnalysis): boolean {
    return analysis.missingInstructions.length === 0 && 
           analysis.dataFormatIssues.length === 0 &&
           analysis.unexpectedInstructions.length <= 1; // Allow some flexibility
  }

  /**
   * Check log compliance based on analysis
   */
  private checkLogCompliance(analysis: LogAnalysis): boolean {
    return analysis.missingLogs.length === 0 && 
           analysis.errorLogs.length === 0 &&
           analysis.suspiciousPatterns.length === 0;
  }

  /**
   * Check program flow compliance
   */
  private checkProgramFlow(analysis: FlowAnalysis): boolean {
    return analysis.criticalMissing.length === 0 && 
           analysis.flowDeviations.length <= 1; // Allow minor deviations
  }

  /**
   * Check if account structure matches expected pattern
   */
  private checkAccountStructure(tx: PumpFunTransaction): boolean {
    // Check if we have the minimum required accounts
    if (tx.accounts.length < 10) return false;

    // Check for pump.fun program ID
    const pumpFunProgram = '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P';
    const hasProgram = tx.accounts.includes(pumpFunProgram);

    // Check for system program
    const systemProgram = '11111111111111111111111111111111';
    const hasSystem = tx.accounts.includes(systemProgram);

    // Check for token program
    const tokenProgram = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
    const hasToken = tx.accounts.includes(tokenProgram);

    return hasProgram && hasSystem && hasToken;
  }

  /**
   * Check instruction format (legacy check)
   */
  private checkInstructionFormat(tx: PumpFunTransaction): boolean {
    // Check if we have instructions
    if (!tx.instructions || tx.instructions.length === 0) return false;

    // Look for pump.fun program in logs
    const logs = tx.logMessages.join(' ');
    return logs.includes('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');
  }

  /**
   * Check balance changes pattern
   */
  private checkBalanceChanges(tx: PumpFunTransaction): boolean {
    if (!tx.preBalances || !tx.postBalances) return false;

    let hasChanges = false;
    for (let i = 0; i < tx.preBalances.length; i++) {
      if (tx.preBalances[i] !== tx.postBalances[i]) {
        hasChanges = true;
        break;
      }
    }

    return hasChanges;
  }

  /**
   * Extract pattern from successful transaction
   */
  private extractPattern(tx: PumpFunTransaction): PumpFunBuyPattern | null {
    if (!tx.pumpFunData) return null;

    return {
      mintAccount: tx.pumpFunData.mintAccount,
      bondingCurveAccount: tx.pumpFunData.bondingCurveAccount,
      associatedBondingCurveAccount: '', // Would need more detailed extraction
      associatedUserAccount: '',         // Would need more detailed extraction
      userAccount: tx.pumpFunData.userAccount,
      systemProgram: '11111111111111111111111111111111',
      tokenProgram: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
      rent: 'SysvarRent111111111111111111111111111111111',
      eventAuthority: '', // Would need extraction
      program: '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P',
      instructionData: tx.pumpFunData.rawInstructionData,
      solAmount: tx.pumpFunData.solAmount,
      tokenAmount: tx.pumpFunData.tokenAmount
    };
  }

  /**
   * Get number of successful matches
   */
  getSuccessfulMatches(): number {
    return this.comparisons.filter(comp => comp.confidence > 70).length;
  }

  /**
   * Get all comparison results
   */
  getComparisons(): ComparisonResult[] {
    return this.comparisons;
  }

  /**
   * Generate aggregated analysis
   */
  generateAggregatedAnalysis(): AggregatedAnalysis {
    const analysis: AggregatedAnalysis = {
      totalTransactions: this.transactions.length,
      successfulMatches: this.getSuccessfulMatches(),
      commonPatterns: {
        accountCounts: {},
        instructionSizes: {},
        commonAccounts: {},
        balanceChangePatterns: []
      },
      standardDeviations: {
        accountCountDeviation: 0,
        instructionSizeDeviation: 0
      },
      recommendations: []
    };

    // Analyze account counts
    this.transactions.forEach(tx => {
      const count = tx.accounts.length;
      analysis.commonPatterns.accountCounts[count] = 
        (analysis.commonPatterns.accountCounts[count] || 0) + 1;
    });

    // Generate recommendations
    const successRate = (analysis.successfulMatches / analysis.totalTransactions) * 100;
    
    if (successRate < 50) {
      analysis.recommendations.push('Critical: Less than 50% of transactions match expected pattern');
      analysis.recommendations.push('Review pump.fun program implementation');
    } else if (successRate < 80) {
      analysis.recommendations.push('Warning: Some transactions deviate from expected pattern');
      analysis.recommendations.push('Consider optimizing transaction structure');
    } else {
      analysis.recommendations.push('Good: Most transactions follow expected pattern');
    }

    return analysis;
  }

  /**
   * Save comparison results to file
   */
  async saveResults(filePath: string): Promise<void> {
    const results = {
      comparisons: this.comparisons,
      aggregatedAnalysis: this.generateAggregatedAnalysis(),
      timestamp: new Date().toISOString()
    };

    await fs.promises.writeFile(filePath, JSON.stringify(results, null, 2));
    console.log(`💾 Comparison results saved to: ${filePath}`);
  }
}
