import { PumpFunTransaction } from './TransactionLogger';
import { ComparisonResult, AggregatedAnalysis } from './StandardsComparator';
import fs from 'fs';
import path from 'path';

export interface ProjectIssue {
  severity: 'critical' | 'high' | 'medium' | 'low';
  category: 'account_structure' | 'instruction_format' | 'balance_handling' | 'error_handling' | 'configuration';
  file: string;
  line?: number;
  description: string;
  recommendation: string;
  evidence: string[];
}

export interface AnalysisReport {
  summary: {
    totalTransactions: number;
    successfulAnalyses: number;
    successRate: number;
    confidenceScore: number;
  };
  findings: {
    criticalIssues: ProjectIssue[];
    highPriorityIssues: ProjectIssue[];
    mediumPriorityIssues: ProjectIssue[];
    lowPriorityIssues: ProjectIssue[];
  };
  standardsCompliance: {
    accountStructureCompliance: number;
    instructionFormatCompliance: number;
    logPatternCompliance: number;
    balanceChangeCompliance: number;
  };
  recommendations: {
    immediate: string[];
    shortTerm: string[];
    longTerm: string[];
  };
  codeAnalysis: {
    filesAnalyzed: string[];
    potentialProblems: ProjectIssue[];
    improvementSuggestions: string[];
  };
}

export class PumpFunAnalyzer {
  private projectRoot: string;
  private transactions: PumpFunTransaction[] = [];
  private comparisons: ComparisonResult[] = [];
  private aggregatedAnalysis: AggregatedAnalysis | null = null;
  private issues: ProjectIssue[] = [];

  constructor(projectRoot: string) {
    this.projectRoot = projectRoot;
    console.log('🔬 Pump.Fun Analyzer initialized');
    console.log(`📁 Project root: ${projectRoot}`);
  }

  /**
   * Load data from previous analysis steps
   */
  async loadAnalysisData(
    transactions: PumpFunTransaction[],
    comparisons: ComparisonResult[],
    aggregatedAnalysis: AggregatedAnalysis
  ): Promise<void> {
    this.transactions = transactions;
    this.comparisons = comparisons;
    this.aggregatedAnalysis = aggregatedAnalysis;

    console.log(`📊 Loaded ${transactions.length} transactions`);
    console.log(`📋 Loaded ${comparisons.length} comparisons`);
    console.log('✅ Analysis data loaded successfully');
  }

  /**
   * Perform comprehensive analysis
   */
  async performAnalysis(): Promise<AnalysisReport> {
    console.log('🔍 Starting comprehensive analysis...');

    // 1. Analyze transaction patterns
    await this.analyzeTransactionPatterns();

    // 2. Analyze project code
    await this.analyzeProjectCode();

    // 3. Cross-reference findings
    await this.crossReferenceFindings();

    // 4. Generate report
    const report = this.generateReport();

    console.log('✅ Analysis completed');
    return report;
  }

  /**
   * Analyze transaction patterns and identify issues
   */
  private async analyzeTransactionPatterns(): Promise<void> {
    console.log('📊 Analyzing transaction patterns...');

    if (!this.aggregatedAnalysis) return;

    // Check if we have any transactions to analyze
    if (this.aggregatedAnalysis.totalTransactions === 0) {
      console.log('ℹ️  No transactions to analyze - skipping pattern analysis');
      return;
    }

    // Check account count consistency
    const accountCounts = this.aggregatedAnalysis.commonPatterns.accountCounts;
    const totalTxs = this.aggregatedAnalysis.totalTransactions;
    
    // Check if we have account count data
    const accountCountEntries = Object.entries(accountCounts);
    if (accountCountEntries.length === 0) {
      console.log('ℹ️  No account count data available');
      return;
    }
    
    // Find most common account count
    const mostCommon = accountCountEntries.reduce((a, b) => a[1] > b[1] ? a : b);
    const mostCommonCount = parseInt(mostCommon[0]);
    const mostCommonPercentage = (mostCommon[1] / totalTxs) * 100;

    if (mostCommonCount !== 14) {
      this.issues.push({
        severity: 'critical',
        category: 'account_structure',
        file: 'src/platforms/pumpfun/instruction-builder.ts',
        description: `Expected 14 accounts but most transactions use ${mostCommonCount} accounts (${mostCommonPercentage.toFixed(1)}%)`,
        recommendation: `Update account structure to match the most common pattern of ${mostCommonCount} accounts`,
        evidence: [`${mostCommon[1]} out of ${totalTxs} transactions use ${mostCommonCount} accounts`]
      });
    }

    // Check success rate
    const successRate = (this.aggregatedAnalysis.successfulMatches / totalTxs) * 100;
    if (successRate < 80) {
      this.issues.push({
        severity: 'high',
        category: 'instruction_format',
        file: 'src/platforms/pumpfun/instruction-builder.ts',
        description: `Low transaction success rate: ${successRate.toFixed(1)}%`,
        recommendation: 'Review and fix instruction format and account ordering',
        evidence: [`Only ${this.aggregatedAnalysis.successfulMatches} out of ${totalTxs} transactions match expected pattern`]
      });
    }

    // Analyze individual comparison results
    for (const comparison of this.comparisons) {
      if (comparison.confidence < 50) {
        // Low confidence transactions indicate pattern issues
        if (!comparison.matches.accountCount) {
          this.issues.push({
            severity: 'medium',
            category: 'account_structure',
            file: 'src/platforms/pumpfun/instruction-builder.ts',
            description: 'Account count mismatch in real transactions',
            recommendation: 'Verify account structure matches blockchain reality',
            evidence: comparison.differences
          });
        }

        if (!comparison.matches.instructionFormat) {
          this.issues.push({
            severity: 'high',
            category: 'instruction_format',
            file: 'src/platforms/pumpfun/instruction-builder.ts',
            description: 'Instruction format does not match real transactions',
            recommendation: 'Update instruction building logic to match observed patterns',
            evidence: comparison.differences
          });
        }
      }
    }
  }

  /**
   * Analyze project code for potential issues
   */
  private async analyzeProjectCode(): Promise<void> {
    console.log('📁 Analyzing project code...');

    const srcPath = path.join(this.projectRoot, 'src');
    
    // Analyze key files
    await this.analyzeInstructionBuilder();
    await this.analyzePubkeysFile();
    await this.analyzeWalletManager();
    await this.analyzeConfigFile();
  }

  /**
   * Analyze instruction builder
   */
  private async analyzeInstructionBuilder(): Promise<void> {
    const filePath = path.join(this.projectRoot, 'src/platforms/pumpfun/instruction-builder.ts');
    
    if (!fs.existsSync(filePath)) {
      this.issues.push({
        severity: 'critical',
        category: 'configuration',
        file: filePath,
        description: 'Instruction builder file not found',
        recommendation: 'Ensure instruction builder file exists and is properly configured',
        evidence: ['File does not exist']
      });
      return;
    }

    const content = await fs.promises.readFile(filePath, 'utf8');
    
    // Check for hardcoded account count
    if (content.includes('14') && content.includes('account')) {
      this.issues.push({
        severity: 'high',
        category: 'account_structure',
        file: filePath,
        description: 'Hardcoded 14-account structure may not match real transactions',
        recommendation: 'Make account structure configurable based on analysis results',
        evidence: ['Hardcoded account count found in code']
      });
    }

    // Check for proper error handling
    if (!content.includes('try') || !content.includes('catch')) {
      this.issues.push({
        severity: 'medium',
        category: 'error_handling',
        file: filePath,
        description: 'Insufficient error handling in instruction builder',
        recommendation: 'Add comprehensive error handling for transaction building',
        evidence: ['Limited try-catch blocks found']
      });
    }

    // Check for balance validation
    if (!content.includes('balance') || !content.includes('validate')) {
      this.issues.push({
        severity: 'medium',
        category: 'balance_handling',
        file: filePath,
        description: 'Missing balance validation in instruction builder',
        recommendation: 'Add balance validation before transaction creation',
        evidence: ['No balance validation logic found']
      });
    }
  }

  /**
   * Analyze pubkeys file
   */
  private async analyzePubkeysFile(): Promise<void> {
    const filePath = path.join(this.projectRoot, 'src/core/pubkeys.ts');
    
    if (!fs.existsSync(filePath)) {
      this.issues.push({
        severity: 'high',
        category: 'configuration',
        file: filePath,
        description: 'Pubkeys file not found',
        recommendation: 'Create pubkeys file with proper PDA calculations',
        evidence: ['File does not exist']
      });
      return;
    }

    const content = await fs.promises.readFile(filePath, 'utf8');
    
    // Check for pump.fun program ID
    if (!content.includes('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P')) {
      this.issues.push({
        severity: 'critical',
        category: 'configuration',
        file: filePath,
        description: 'Missing or incorrect pump.fun program ID',
        recommendation: 'Ensure correct pump.fun program ID is used',
        evidence: ['Program ID not found in pubkeys file']
      });
    }

    // Check for PDA calculations
    if (!content.includes('findProgramAddress') && !content.includes('PDA')) {
      this.issues.push({
        severity: 'high',
        category: 'account_structure',
        file: filePath,
        description: 'Missing PDA calculation logic',
        recommendation: 'Implement proper PDA calculations for pump.fun accounts',
        evidence: ['No PDA calculation methods found']
      });
    }
  }

  /**
   * Analyze wallet manager
   */
  private async analyzeWalletManager(): Promise<void> {
    const filePath = path.join(this.projectRoot, 'src/wallet-manager.ts');
    
    if (!fs.existsSync(filePath)) return;

    const content = await fs.promises.readFile(filePath, 'utf8');
    
    // Check for proper key loading
    if (!content.includes('fromSecretKey')) {
      this.issues.push({
        severity: 'medium',
        category: 'configuration',
        file: filePath,
        description: 'Potential issue with wallet key loading',
        recommendation: 'Verify wallet loading mechanism',
        evidence: ['Standard key loading pattern not found']
      });
    }
  }

  /**
   * Analyze config file
   */
  private async analyzeConfigFile(): Promise<void> {
    const filePath = path.join(this.projectRoot, 'src/config.ts');
    
    if (!fs.existsSync(filePath)) return;

    const content = await fs.promises.readFile(filePath, 'utf8');
    
    // Check for RPC configuration
    if (!content.includes('RPC') || !content.includes('mainnet')) {
      this.issues.push({
        severity: 'low',
        category: 'configuration',
        file: filePath,
        description: 'RPC configuration may need review',
        recommendation: 'Ensure RPC endpoints are properly configured',
        evidence: ['RPC configuration not clearly defined']
      });
    }
  }

  /**
   * Cross-reference findings from different analysis methods
   */
  private async crossReferenceFindings(): Promise<void> {
    console.log('🔗 Cross-referencing findings...');

    if (!this.aggregatedAnalysis) return;

    // Skip cross-referencing if no transactions were analyzed
    if (this.aggregatedAnalysis.totalTransactions === 0) {
      console.log('ℹ️  No transactions to cross-reference');
      return;
    }

    // If we found account count issues in transactions AND hardcoded values in code
    const hasAccountIssues = this.issues.some(i => i.category === 'account_structure');
    const accountCounts = this.aggregatedAnalysis.commonPatterns.accountCounts;
    
    const accountCountEntries = Object.entries(accountCounts);
    if (accountCountEntries.length === 0) return;
    
    const mostCommonCount = accountCountEntries.reduce((a, b) => a[1] > b[1] ? a : b)[0];

    if (hasAccountIssues && mostCommonCount !== '14') {
      // Upgrade severity since both transaction data and code analysis confirm the issue
      const accountIssue = this.issues.find(i => i.category === 'account_structure' && i.description.includes('14 accounts'));
      if (accountIssue && accountIssue.severity !== 'critical') {
        accountIssue.severity = 'critical';
        accountIssue.evidence.push('Cross-verified with blockchain transaction analysis');
      }
    }
  }

  /**
   * Generate comprehensive report
   */
  private generateReport(): AnalysisReport {
    const totalTxs = this.transactions.length;
    const successfulMatches = this.comparisons.filter(c => c.confidence >= 80).length;
    const successRate = (successfulMatches / totalTxs) * 100;
    
    // Calculate average confidence
    const avgConfidence = this.comparisons.reduce((sum, c) => sum + c.confidence, 0) / this.comparisons.length;

    // Calculate compliance rates
    const accountCompliance = (this.comparisons.filter(c => c.matches.accountCount).length / totalTxs) * 100;
    const instructionCompliance = (this.comparisons.filter(c => c.matches.instructionFormat).length / totalTxs) * 100;
    const logCompliance = (this.comparisons.filter(c => c.matches.logPattern).length / totalTxs) * 100;
    const balanceCompliance = (this.comparisons.filter(c => c.matches.balanceChanges).length / totalTxs) * 100;

    // Categorize issues
    const criticalIssues = this.issues.filter(i => i.severity === 'critical');
    const highIssues = this.issues.filter(i => i.severity === 'high');
    const mediumIssues = this.issues.filter(i => i.severity === 'medium');
    const lowIssues = this.issues.filter(i => i.severity === 'low');

    // Generate recommendations
    const immediate: string[] = [];
    const shortTerm: string[] = [];
    const longTerm: string[] = [];

    if (criticalIssues.length > 0) {
      immediate.push('Fix critical account structure and configuration issues immediately');
    }
    if (successRate < 50) {
      immediate.push('Halt trading operations until instruction format is fixed');
    }
    if (accountCompliance < 70) {
      shortTerm.push('Revise account structure based on blockchain analysis');
    }
    if (instructionCompliance < 70) {
      shortTerm.push('Update instruction building logic');
    }
    
    longTerm.push('Implement continuous monitoring of pump.fun transaction patterns');
    longTerm.push('Add automated testing against real blockchain data');

    return {
      summary: {
        totalTransactions: totalTxs,
        successfulAnalyses: successfulMatches,
        successRate: successRate,
        confidenceScore: avgConfidence
      },
      findings: {
        criticalIssues,
        highPriorityIssues: highIssues,
        mediumPriorityIssues: mediumIssues,
        lowPriorityIssues: lowIssues
      },
      standardsCompliance: {
        accountStructureCompliance: accountCompliance,
        instructionFormatCompliance: instructionCompliance,
        logPatternCompliance: logCompliance,
        balanceChangeCompliance: balanceCompliance
      },
      recommendations: {
        immediate,
        shortTerm,
        longTerm
      },
      codeAnalysis: {
        filesAnalyzed: [
          'src/platforms/pumpfun/instruction-builder.ts',
          'src/core/pubkeys.ts',
          'src/wallet-manager.ts',
          'src/config.ts'
        ],
        potentialProblems: this.issues,
        improvementSuggestions: [
          'Implement dynamic account structure based on transaction analysis',
          'Add comprehensive error handling and retry logic',
          'Implement real-time transaction pattern monitoring',
          'Add balance validation and simulation before transactions',
          'Create automated testing framework against live blockchain data'
        ]
      }
    };
  }

  /**
   * Save analysis report as Markdown
   */
  async saveReportAsMarkdown(outputPath: string, report: AnalysisReport): Promise<void> {
    const md = this.generateMarkdownReport(report);
    await fs.promises.writeFile(outputPath, md);
    console.log(`📄 Markdown report saved to: ${outputPath}`);
  }

  /**
   * Generate Markdown report
   */
  private generateMarkdownReport(report: AnalysisReport): string {
    const timestamp = new Date().toISOString();
    
    return `# Pump.Fun Trading Bot Analysis Report

*Generated on: ${timestamp}*

## Executive Summary

| Metric | Value |
|--------|-------|
| **Total Transactions Analyzed** | ${report.summary.totalTransactions} |
| **Successful Analyses** | ${report.summary.successfulAnalyses} |
| **Success Rate** | ${report.summary.successRate.toFixed(1)}% |
| **Average Confidence Score** | ${report.summary.confidenceScore.toFixed(1)}% |

## 🚨 Critical Issues (${report.findings.criticalIssues.length})

${report.findings.criticalIssues.map(issue => `
### ${issue.description}
- **File**: \`${issue.file}\`
- **Category**: ${issue.category}
- **Recommendation**: ${issue.recommendation}
- **Evidence**: ${issue.evidence.join(', ')}
`).join('\n')}

## ⚠️ High Priority Issues (${report.findings.highPriorityIssues.length})

${report.findings.highPriorityIssues.map(issue => `
### ${issue.description}
- **File**: \`${issue.file}\`
- **Category**: ${issue.category}
- **Recommendation**: ${issue.recommendation}
- **Evidence**: ${issue.evidence.join(', ')}
`).join('\n')}

## 📊 Standards Compliance

| Standard | Compliance Rate |
|----------|----------------|
| **Account Structure** | ${report.standardsCompliance.accountStructureCompliance.toFixed(1)}% |
| **Instruction Format** | ${report.standardsCompliance.instructionFormatCompliance.toFixed(1)}% |
| **Log Patterns** | ${report.standardsCompliance.logPatternCompliance.toFixed(1)}% |
| **Balance Changes** | ${report.standardsCompliance.balanceChangeCompliance.toFixed(1)}% |

## 🎯 Recommendations

### Immediate Actions Required
${report.recommendations.immediate.map(rec => `- ${rec}`).join('\n')}

### Short-term Improvements
${report.recommendations.shortTerm.map(rec => `- ${rec}`).join('\n')}

### Long-term Strategy
${report.recommendations.longTerm.map(rec => `- ${rec}`).join('\n')}

## 🔍 Detailed Code Analysis

### Files Analyzed
${report.codeAnalysis.filesAnalyzed.map(file => `- \`${file}\``).join('\n')}

### Medium Priority Issues (${report.findings.mediumPriorityIssues.length})

${report.findings.mediumPriorityIssues.map(issue => `
#### ${issue.description}
- **File**: \`${issue.file}\`
- **Recommendation**: ${issue.recommendation}
`).join('\n')}

### Low Priority Issues (${report.findings.lowPriorityIssues.length})

${report.findings.lowPriorityIssues.map(issue => `
#### ${issue.description}
- **File**: \`${issue.file}\`
- **Recommendation**: ${issue.recommendation}
`).join('\n')}

## 💡 Improvement Suggestions

${report.codeAnalysis.improvementSuggestions.map(suggestion => `- ${suggestion}`).join('\n')}

## 📋 Next Steps

1. **Address Critical Issues**: Fix all critical issues before proceeding with trading
2. **Update Code**: Implement recommendations for high priority issues
3. **Test Changes**: Validate fixes against new transaction samples
4. **Monitor Performance**: Set up continuous monitoring of transaction success rates
5. **Iterate**: Regularly update analysis based on new pump.fun transaction patterns

---

*This report was generated by automated analysis of ${report.summary.totalTransactions} real pump.fun transactions from the Solana blockchain.*
`;
  }
}
