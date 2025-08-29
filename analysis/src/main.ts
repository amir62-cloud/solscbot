#!/usr/bin/env node

import { PumpFunTransactionLogger } from './TransactionLogger';
import { StandardsComparator } from './StandardsComparator';
import { PumpFunAnalyzer } from './Analyzer';
import path from 'path';
import fs from 'fs';

/**
 * Main analysis runner for pump.fun transaction analysis
 * This script orchestrates the complete analysis process
 */
async function runAnalysis() {
  console.log('🚀 Starting Pump.Fun Transaction Analysis');
  console.log('==========================================');

  const projectRoot = path.join(__dirname, '../..');
  const logsDir = path.join(__dirname, '../logs');
  const reportsDir = path.join(__dirname, '../reports');

  // Ensure directories exist
  if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });
  if (!fs.existsSync(reportsDir)) fs.mkdirSync(reportsDir, { recursive: true });

  try {
    // Load environment variables
    require('dotenv').config({ path: path.join(projectRoot, '.env') });

    const rpcUrl = process.env.RPC_HTTP_LIST || 'https://api.mainnet-beta.solana.com';
    const wsUrl = process.env.RPC_WS_URL || 'wss://api.mainnet-beta.solana.com';
    const targetTransactions = parseInt(process.env.ANALYSIS_TARGET_TRANSACTIONS || '100'); // Set to 100 for comprehensive analysis

    console.log(`🔗 RPC URL: ${rpcUrl}`);
    console.log(`🎯 Target transactions: ${targetTransactions}`);
    console.log('');

    // Step 1: Log transactions
    console.log('📝 STEP 1: Logging pump.fun transactions...');
    console.log('===========================================');
    
    const logger = new PumpFunTransactionLogger(rpcUrl, wsUrl, targetTransactions);
    
    // Start logging (this will run until target is reached)
    await logger.startLogging();
    
    const transactions = logger.getTransactions();
    console.log(`✅ Collected ${transactions.length} transactions`);
    console.log('');

    // Step 2: Compare with standards
    console.log('🔍 STEP 2: Comparing with standards...');
    console.log('======================================');
    
    const comparator = new StandardsComparator();
    await comparator.loadTransactions(transactions);
    await comparator.compareAllTransactions();
    
    const comparisons = comparator.getComparisons();
    const aggregatedAnalysis = comparator.generateAggregatedAnalysis();
    
    // Save comparison results
    const comparisonFile = path.join(reportsDir, `comparison-results-${Date.now()}.json`);
    await comparator.saveResults(comparisonFile);
    
    console.log(`✅ Comparison completed: ${comparisons.length} results`);
    console.log(`💾 Results saved to: ${comparisonFile}`);
    console.log('');

    // Step 3: Comprehensive analysis
    console.log('🔬 STEP 3: Comprehensive analysis...');
    console.log('===================================');
    
    const analyzer = new PumpFunAnalyzer(projectRoot);
    await analyzer.loadAnalysisData(transactions, comparisons, aggregatedAnalysis);
    
    const finalReport = await analyzer.performAnalysis();
    
    // Save final report
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const reportFile = path.join(reportsDir, `analysis-report-${timestamp}.md`);
    const jsonReportFile = path.join(reportsDir, `analysis-report-${timestamp}.json`);
    
    await analyzer.saveReportAsMarkdown(reportFile, finalReport);
    await fs.promises.writeFile(jsonReportFile, JSON.stringify(finalReport, null, 2));
    
    console.log(`✅ Analysis completed successfully!`);
    console.log('');

    // Final summary
    console.log('📊 FINAL SUMMARY');
    console.log('================');
    console.log(`🔢 Transactions analyzed: ${finalReport.summary.totalTransactions}`);
    console.log(`✅ Success rate: ${finalReport.summary.successRate.toFixed(1)}%`);
    console.log(`🎯 Confidence score: ${finalReport.summary.confidenceScore.toFixed(1)}%`);
    console.log('');
    console.log(`🚨 Critical issues: ${finalReport.findings.criticalIssues.length}`);
    console.log(`⚠️  High priority issues: ${finalReport.findings.highPriorityIssues.length}`);
    console.log(`📋 Medium priority issues: ${finalReport.findings.mediumPriorityIssues.length}`);
    console.log(`📝 Low priority issues: ${finalReport.findings.lowPriorityIssues.length}`);
    console.log('');
    console.log('📄 Reports generated:');
    console.log(`   📋 Markdown: ${reportFile}`);
    console.log(`   📊 JSON: ${jsonReportFile}`);
    console.log(`   🔍 Comparison: ${comparisonFile}`);
    console.log('');

    // Highlight critical issues
    if (finalReport.findings.criticalIssues.length > 0) {
      console.log('🚨 CRITICAL ISSUES FOUND:');
      console.log('=========================');
      finalReport.findings.criticalIssues.forEach((issue, index) => {
        console.log(`${index + 1}. ${issue.description}`);
        console.log(`   File: ${issue.file}`);
        console.log(`   Fix: ${issue.recommendation}`);
        console.log('');
      });
    }

    // Show immediate recommendations
    if (finalReport.recommendations.immediate.length > 0) {
      console.log('⚡ IMMEDIATE ACTIONS REQUIRED:');
      console.log('=============================');
      finalReport.recommendations.immediate.forEach((rec, index) => {
        console.log(`${index + 1}. ${rec}`);
      });
      console.log('');
    }

    console.log('🎉 Analysis complete! Review the reports for detailed findings.');

  } catch (error) {
    console.error('❌ Analysis failed:', error);
    console.error('');
    console.error('Troubleshooting:');
    console.error('1. Check your RPC endpoint configuration');
    console.error('2. Ensure you have a stable internet connection');
    console.error('3. Verify environment variables are set correctly');
    console.error('4. Check if pump.fun program is accessible');
    
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Analysis interrupted by user');
  console.log('💾 Partial results may be available in the logs directory');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Analysis terminated');
  process.exit(0);
});

// Run analysis if this file is executed directly
if (require.main === module) {
  runAnalysis().catch(error => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });
}

export { runAnalysis };
