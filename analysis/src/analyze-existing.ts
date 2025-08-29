#!/usr/bin/env node

import { PumpFunTransactionLogger } from './TransactionLogger';
import { StandardsComparator } from './StandardsComparator';
import { PumpFunAnalyzer } from './Analyzer';
import path from 'path';
import fs from 'fs';

/**
 * Analyze existing transaction data
 */
async function analyzeExisting() {
  console.log('🔬 Analyzing Existing Transaction Data');
  console.log('=====================================');

  const projectRoot = path.join(__dirname, '../..');
  const logsDir = path.join(projectRoot, 'logs'); // Fixed path
  const reportsDir = path.join(__dirname, '../reports');

  // Find the latest transaction log
  const logFiles = fs.readdirSync(logsDir).filter(f => f.endsWith('.json'));
  if (logFiles.length === 0) {
    console.error('❌ No transaction log files found!');
    return;
  }

  const latestLog = logFiles.sort().pop()!;
  const logFilePath = path.join(logsDir, latestLog);
  
  console.log(`📂 Using log file: ${latestLog}`);

  try {
    // Load environment variables
    require('dotenv').config({ path: path.join(projectRoot, '.env') });

    // Load transaction data
    const logData = JSON.parse(fs.readFileSync(logFilePath, 'utf-8'));
    const transactions = logData.transactions;
    
    console.log(`📊 Found ${transactions.length} transactions to analyze`);
    console.log('');

    // Step 1: Compare with standards
    console.log('🔍 STEP 1: Comparing with standards...');
    console.log('======================================');
    
    const comparator = new StandardsComparator();
    await comparator.loadTransactions(transactions);
    await comparator.compareAllTransactions();
    
    const comparisons = comparator.getComparisons();
    const aggregatedAnalysis = comparator.generateAggregatedAnalysis();
    
    // Save comparison results
    const comparisonFile = path.join(reportsDir, `detailed-comparison-${Date.now()}.json`);
    await comparator.saveResults(comparisonFile);
    
    console.log(`✅ Comparison completed: ${comparisons.length} results`);
    console.log(`💾 Results saved to: ${comparisonFile}`);
    console.log('');

    // Step 2: Comprehensive analysis
    console.log('🔬 STEP 2: Comprehensive analysis...');
    console.log('===================================');
    
    const analyzer = new PumpFunAnalyzer(projectRoot);
    await analyzer.loadAnalysisData(transactions, comparisons, aggregatedAnalysis);
    
    const finalReport = await analyzer.performAnalysis();
    
    // Save final report
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const reportFile = path.join(reportsDir, `detailed-analysis-report-${timestamp}.md`);
    const jsonReportFile = path.join(reportsDir, `detailed-analysis-report-${timestamp}.json`);
    
    await analyzer.saveReportAsMarkdown(reportFile, finalReport);
    await fs.promises.writeFile(jsonReportFile, JSON.stringify(finalReport, null, 2));
    
    console.log(`✅ Analysis completed successfully!`);
    console.log('');

    // Final summary with detailed breakdown
    console.log('📊 DETAILED ANALYSIS SUMMARY');
    console.log('============================');
    console.log(`🔢 Transactions analyzed: ${finalReport.summary.totalTransactions}`);
    console.log(`✅ Success rate: ${finalReport.summary.successRate.toFixed(1)}%`);
    console.log(`🎯 Confidence score: ${finalReport.summary.confidenceScore.toFixed(1)}%`);
    console.log('');
    
    // Detailed compliance breakdown
    console.log('📋 COMPLIANCE BREAKDOWN:');
    console.log('========================');
    const successfulComparisons = comparisons.filter(c => c.confidence > 70);
    const partialMatches = comparisons.filter(c => c.confidence >= 40 && c.confidence <= 70);
    const failedMatches = comparisons.filter(c => c.confidence < 40);
    
    console.log(`✅ Full compliance: ${successfulComparisons.length}/${comparisons.length} (${((successfulComparisons.length/comparisons.length)*100).toFixed(1)}%)`);
    console.log(`⚠️  Partial compliance: ${partialMatches.length}/${comparisons.length} (${((partialMatches.length/comparisons.length)*100).toFixed(1)}%)`);
    console.log(`❌ Failed compliance: ${failedMatches.length}/${comparisons.length} (${((failedMatches.length/comparisons.length)*100).toFixed(1)}%)`);
    console.log('');
    
    console.log('🚨 CRITICAL ISSUES FOUND:');
    console.log('=========================');
    finalReport.findings.criticalIssues.forEach((issue, index) => {
      console.log(`${index + 1}. ${issue.description}`);
      console.log(`   📁 File: ${issue.file}`);
      console.log(`   🔧 Fix: ${issue.recommendation}`);
      console.log('');
    });

    console.log('⚠️ HIGH PRIORITY ISSUES:');
    console.log('========================');
    finalReport.findings.highPriorityIssues.forEach((issue, index) => {
      console.log(`${index + 1}. ${issue.description}`);
      console.log(`   📁 File: ${issue.file}`);
      console.log(`   🔧 Fix: ${issue.recommendation}`);
      console.log('');
    });

    // Show transaction pattern analysis
    console.log('📊 TRANSACTION PATTERN ANALYSIS:');
    console.log('================================');
    
    // Account count analysis
    const accountCounts: { [key: string]: number } = {};
    transactions.forEach((tx: any) => {
      const count = tx.accounts.length;
      accountCounts[count] = (accountCounts[count] || 0) + 1;
    });
    
    console.log('Account count distribution:');
    Object.entries(accountCounts).sort((a, b) => (b[1] as number) - (a[1] as number)).forEach(([count, freq]) => {
      console.log(`  ${count} accounts: ${freq} transactions (${(((freq as number)/transactions.length)*100).toFixed(1)}%)`);
    });
    console.log('');

    // Instruction analysis
    console.log('🔍 INSTRUCTION ANALYSIS:');
    console.log('========================');
    const programCounts: { [key: string]: number } = {};
    transactions.forEach((tx: any) => {
      tx.instructionDetails?.forEach((instr: any) => {
        programCounts[instr.programId] = (programCounts[instr.programId] || 0) + 1;
      });
    });
    
    console.log('Most used programs:');
    Object.entries(programCounts).sort((a, b) => (b[1] as number) - (a[1] as number)).slice(0, 10).forEach(([program, count]) => {
      const programName = program === '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P' ? 'pump.fun' :
                         program === '11111111111111111111111111111111' ? 'System Program' :
                         program === 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA' ? 'Token Program' :
                         program === 'ComputeBudget111111111111111111111111111111' ? 'Compute Budget' :
                         program.substring(0, 8) + '...';
      console.log(`  ${programName}: ${count} times`);
    });
    console.log('');

    console.log('💰 SOL AMOUNT ANALYSIS:');
    console.log('=======================');
    const solAmounts = transactions.map((tx: any) => {
      const change = tx.accountChanges?.find((ac: any) => ac.change < 0)?.change || 0;
      return Math.abs(change) / 1e9; // Convert to SOL
    }).filter((amount: number) => amount > 0);
    
    if (solAmounts.length > 0) {
      const minAmount = Math.min(...solAmounts);
      const maxAmount = Math.max(...solAmounts);
      const avgAmount = solAmounts.reduce((a: number, b: number) => a + b, 0) / solAmounts.length;
      
      console.log(`  Min amount: ${minAmount.toFixed(6)} SOL`);
      console.log(`  Max amount: ${maxAmount.toFixed(6)} SOL`);
      console.log(`  Avg amount: ${avgAmount.toFixed(6)} SOL`);
    }
    console.log('');

    console.log('📄 REPORTS GENERATED:');
    console.log('=====================');
    console.log(`📋 Detailed Markdown: ${reportFile}`);
    console.log(`📊 JSON Report: ${jsonReportFile}`);
    console.log(`🔍 Comparison Data: ${comparisonFile}`);
    console.log('');

    console.log('⚡ IMMEDIATE ACTIONS REQUIRED:');
    console.log('=============================');
    finalReport.recommendations.immediate.forEach((rec, index) => {
      console.log(`${index + 1}. ${rec}`);
    });
    console.log('');

    console.log('🎉 Detailed analysis complete! Review the reports for comprehensive findings.');

  } catch (error) {
    console.error('❌ Analysis failed:', error);
    console.error('Troubleshooting:');
    console.error('1. Check transaction log file format');
    console.error('2. Ensure all required fields are present');
    console.error('3. Verify analysis classes are working correctly');
    
    process.exit(1);
  }
}

// Run analysis if this file is executed directly
if (require.main === module) {
  analyzeExisting().catch(error => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });
}

export { analyzeExisting };
