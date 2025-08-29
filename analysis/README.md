# Pump.Fun Transaction Analysis Tool

🔍 Advanced blockchain transaction analysis tool for pump.fun trading patterns

## Overview

This analysis tool performs comprehensive blockchain transaction analysis to identify discrepancies between your trading bot implementation and real pump.fun transactions on Solana.

## Features

✅ **Real Transaction Logging** - Captures live pump.fun transactions from Solana blockchain  
✅ **Standards Comparison** - Compares your code against 100+ real transactions  
✅ **Comprehensive Analysis** - Cross-references findings with project code  
✅ **Detailed Reports** - Generates actionable Markdown reports  
✅ **Issue Classification** - Categorizes problems by severity and type  

## Architecture

### 🔧 Component Overview

```
analysis/
├── src/
│   ├── TransactionLogger.ts    # Captures pump.fun transactions
│   ├── StandardsComparator.ts  # Compares with expected patterns  
│   ├── Analyzer.ts            # Comprehensive code analysis
│   └── main.ts               # Main orchestrator
├── logs/                     # Transaction logs
├── reports/                 # Analysis reports
└── package.json            # Dependencies
```

### 📊 Analysis Flow

1. **Transaction Logging**: Captures 100+ real pump.fun buy transactions
2. **Pattern Extraction**: Extracts account structures, instruction formats, and patterns
3. **Standards Comparison**: Compares real transactions with your bot's expected format
4. **Code Analysis**: Analyzes your project files for potential issues
5. **Report Generation**: Creates comprehensive Markdown report with findings

## 🚀 Quick Start

### Installation

```bash
cd analysis
npm install
```

### Configuration

The tool uses the main project's `.env` file:

```bash
# Required: RPC endpoint
RPC_HTTP_LIST=https://mainnet.helius-rpc.com/?api-key=your_key

# Optional: Analysis settings
ANALYSIS_TARGET_TRANSACTIONS=100
```

### Run Analysis

```bash
# Build and run complete analysis
npm run analyze

# Development mode
npm run dev

# Build only
npm run build
```

## 📊 Output Reports

The tool generates three types of reports:

### 1. Markdown Report (`analysis-report-TIMESTAMP.md`)
Human-readable report with:
- Executive summary
- Critical issues
- Compliance rates
- Recommendations
- Next steps

### 2. JSON Report (`analysis-report-TIMESTAMP.json`)
Machine-readable data for:
- Integration with other tools
- Automated processing
- Detailed metrics

### 3. Comparison Results (`comparison-results-TIMESTAMP.json`)
Raw comparison data including:
- Individual transaction analysis
- Pattern matching results
- Statistical aggregations

## 🔍 Analysis Categories

### Issue Types
- **Critical**: Must fix before trading
- **High**: Significant impact on success rate
- **Medium**: Moderate improvements needed
- **Low**: Nice-to-have optimizations

### Categories
- **account_structure**: Account ordering and count issues
- **instruction_format**: Transaction instruction problems
- **balance_handling**: Balance validation issues
- **error_handling**: Missing error handling
- **configuration**: Setup and config problems

## 📋 Example Report Structure

```markdown
# Pump.Fun Trading Bot Analysis Report

## Executive Summary
| Metric | Value |
|--------|-------|
| Total Transactions Analyzed | 100 |
| Success Rate | 75.2% |
| Average Confidence | 82.1% |

## 🚨 Critical Issues (2)
### Account count mismatch: expected 14, got 12 accounts (65%)
- **File**: src/platforms/pumpfun/instruction-builder.ts
- **Fix**: Update account structure to match real transactions

## 📊 Standards Compliance
| Standard | Compliance |
|----------|------------|
| Account Structure | 65.2% |
| Instruction Format | 78.9% |
| Log Patterns | 92.1% |
```

## 🛠️ Troubleshooting

### Common Issues

**RPC Connection Errors**
```bash
# Check RPC endpoint
curl -X POST -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"getHealth"}' \
  YOUR_RPC_URL
```

**Insufficient Transactions**
- Increase timeout in TransactionLogger
- Check pump.fun activity levels
- Verify program ID is correct

**Analysis Failures**
- Ensure all project files exist
- Check TypeScript compilation
- Verify environment variables

### Debug Mode

Enable verbose logging:
```bash
DEBUG=true npm run analyze
```

## 🔧 Customization

### Adjust Transaction Count
```typescript
// In main.ts
const targetTransactions = 50; // Reduce for faster testing
```

### Modify Standards
```typescript
// In StandardsComparator.ts
this.expectedStandard = {
  accountCount: 12, // Adjust based on findings
  // ... other parameters
};
```

### Add Custom Analysis
```typescript
// In Analyzer.ts
private async analyzeCustomFile(): Promise<void> {
  // Your custom analysis logic
}
```

## 📈 Performance

- **Transaction Logging**: ~2-5 minutes for 100 transactions
- **Comparison**: ~10-30 seconds
- **Code Analysis**: ~5-15 seconds
- **Report Generation**: ~1-3 seconds

**Total Runtime**: ~3-7 minutes

## 🔒 Security Notes

- Analysis is read-only (no transactions are sent)
- Logs may contain wallet addresses (review before sharing)
- RPC usage follows rate limits
- No private keys are required for analysis

## 📚 Advanced Usage

### Continuous Monitoring
```bash
# Run analysis every hour
crontab -e
0 * * * * cd /path/to/analysis && npm run analyze
```

### Integration with CI/CD
```yaml
# GitHub Actions example
- name: Run Pump.Fun Analysis
  run: |
    cd analysis
    npm install
    npm run analyze
    
- name: Upload Reports
  uses: actions/upload-artifact@v2
  with:
    name: analysis-reports
    path: analysis/reports/
```

### Automated Alerts
```bash
# Alert on critical issues
if grep -q "Critical Issues" reports/latest.md; then
  echo "Critical issues found!" | mail -s "Bot Analysis Alert" admin@domain.com
fi
```

## 🤝 Contributing

1. Add new analysis methods to `Analyzer.ts`
2. Extend pattern detection in `StandardsComparator.ts`
3. Improve transaction filtering in `TransactionLogger.ts`
4. Update documentation and examples

## 📞 Support

For questions or issues:
1. Check the troubleshooting section
2. Review generated reports for specific guidance
3. Verify your project structure matches expected patterns
4. Ensure RPC endpoints are accessible and properly configured

---

*This tool analyzes real blockchain data to help optimize your pump.fun trading bot.*
