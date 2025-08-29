#!/usr/bin/env node

import { PumpFunAnalyzer } from './Analyzer';
import { PumpFunTransaction } from './TransactionLogger';
import { ComparisonResult, AggregatedAnalysis } from './StandardsComparator';
import path from 'path';
import fs from 'fs';

/**
 * Demo analysis runner - analyzes code without requiring live transactions
 * This provides immediate feedback on potential issues in the project
 */
async function runDemoAnalysis() {
  console.log('🎯 Running Demo Analysis (Code-Only)');
  console.log('====================================');
  console.log('This analysis focuses on code structure without requiring live transactions');
  console.log('');

  const projectRoot = path.join(__dirname, '../..');
  const reportsDir = path.join(__dirname, '../reports');

  // Ensure reports directory exists
  if (!fs.existsSync(reportsDir)) fs.mkdirSync(reportsDir, { recursive: true });

  try {
    console.log('🔬 Starting code analysis...');
    
    const analyzer = new PumpFunAnalyzer(projectRoot);
    
    // Create mock data for demo
    const mockTransactions: PumpFunTransaction[] = [];
    const mockComparisons: ComparisonResult[] = [];
    const mockAggregatedAnalysis: AggregatedAnalysis = {
      totalTransactions: 0,
      successfulMatches: 0,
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
      recommendations: ['Demo mode: No live transactions analyzed']
    };

    await analyzer.loadAnalysisData(mockTransactions, mockComparisons, mockAggregatedAnalysis);
    const finalReport = await analyzer.performAnalysis();
    
    // Save demo report
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const reportFile = path.join(reportsDir, `demo-analysis-report-${timestamp}.md`);
    const jsonReportFile = path.join(reportsDir, `demo-analysis-report-${timestamp}.json`);
    
    await analyzer.saveReportAsMarkdown(reportFile, finalReport);
    await fs.promises.writeFile(jsonReportFile, JSON.stringify(finalReport, null, 2));
    
    console.log('✅ Demo analysis completed successfully!');
    console.log('');

    // Summary
    console.log('📊 DEMO ANALYSIS SUMMARY');
    console.log('========================');
    console.log(`🚨 Critical issues found: ${finalReport.findings.criticalIssues.length}`);
    console.log(`⚠️  High priority issues: ${finalReport.findings.highPriorityIssues.length}`);
    console.log(`📋 Medium priority issues: ${finalReport.findings.mediumPriorityIssues.length}`);
    console.log(`📝 Low priority issues: ${finalReport.findings.lowPriorityIssues.length}`);
    console.log('');

    // Show critical issues
    if (finalReport.findings.criticalIssues.length > 0) {
      console.log('🚨 CRITICAL ISSUES FOUND:');
      console.log('=========================');
      finalReport.findings.criticalIssues.forEach((issue, index) => {
        console.log(`${index + 1}. ${issue.description}`);
        console.log(`   📁 File: ${issue.file}`);
        console.log(`   🔧 Fix: ${issue.recommendation}`);
        console.log('');
      });
    }

    // Show high priority issues
    if (finalReport.findings.highPriorityIssues.length > 0) {
      console.log('⚠️  HIGH PRIORITY ISSUES:');
      console.log('=========================');
      finalReport.findings.highPriorityIssues.forEach((issue, index) => {
        console.log(`${index + 1}. ${issue.description}`);
        console.log(`   📁 File: ${issue.file}`);
        console.log(`   🔧 Fix: ${issue.recommendation}`);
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

    console.log('📄 Reports generated:');
    console.log(`   📋 Markdown: ${reportFile}`);
    console.log(`   📊 JSON: ${jsonReportFile}`);
    console.log('');
    console.log('💡 This demo analysis focuses on code structure.');
    console.log('   For complete analysis with live transactions, use: npm run analyze');

  } catch (error) {
    console.error('❌ Demo analysis failed:', error);
    process.exit(1);
  }
}

// Run demo analysis if this file is executed directly
if (require.main === module) {
  runDemoAnalysis().catch(error => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });
}

export { runDemoAnalysis };
