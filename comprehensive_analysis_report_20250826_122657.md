# Solana Sniper Bot - Comprehensive Analysis Report

📅 **Generated:** 2025-08-26 12:28:32  
🎯 **Purpose:** Complete real-world testing and performance evaluation

## 📊 Executive Summary

### Test Results Overview

| Component | Status | Details |
|-----------|--------|----------|
| Environment | ✅ PASS | ✅ All variables valid |
| Compilation | ✅ PASS | Compiled successfully |
| Wallet | ✅ PASS | ✅ Balance: 0.0060 SOL |
| Rpc | ✅ PASS | ✅ Avg response: 156ms |
| Startup | ✅ PASS | ✅ Started in 1.26s |
| Real Time Performance | ❌ FAIL | ⚠️ Needs attention |

## 💡 Recommendations

1. Low wallet balance (0.0060 SOL). Add more SOL for trading.
2. Fix 214 code quality issues found in analysis

## 📋 Detailed Results

### Environment Test

```json
{
  "env_file_exists": true,
  "env_variables": {
    "SOLANA_PRIVATE_KEY": {
      "value": "1ihq9m1oxyA2oreV+v3waPtvb0pz0GlTw06ftZZz1/VoocBqQZXgoI64rqukPlCkBygXeX8DtHjLUYYNZTLioA==",
      "line": 1
    },
    "TRADE_AMOUNT": {
      "value": "0.0006",
      "line": 2
    },
    "AUTO_TRADE_ENABLED": {
      "value": "true",
      "line": 3
    },
    "SIMULATION_MODE": {
      "value": "false",
      "line": 4
    },
    "DRY_RUN": {
      "value": "false",
      "line": 5
    },
    "MAX_TRADES_PER_DAY": {
      "value": "1",
      "line": 6
    },
    "MAX_CONCURRENT_WORKERS": {
      "value": "1",
      "line": 9
    },
    "RPC_HTTP_LIST": {
      "value": "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f",
      "line": 12
    },
    "RPC_WS_URL": {
      "value": "wss://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f",
      "line": 13
    },
    "COMMITMENT_LEVEL": {
      "value": "confirmed",
      "line": 14
    },
    "MAX_SLIPPAGE": {
      "value": "0.03",
      "line": 17
    },
    "PRIORITY_FEE": {
      "value": "0.001",
      "line": 18
    }
  },
  "missing_variables": [],
  "invalid_values": []
}
```

### Compilation Test

```json
{
  "success": true,
  "returncode": 0,
  "stdout": "\n> pumpfun-sniper-bot@1.0.0 prebuild\n> rm -rf dist\n\n\n> pumpfun-sniper-bot@1.0.0 build\n> tsc\n\n",
  "stderr": "",
  "duration": 1756200420.1802328
}
```

### Wallet Test

```json
{
  "wallet_file_exists": true,
  "private_key_valid": true,
  "wallet_loaded": true,
  "connection_test": true,
  "balance_check": true,
  "balance_sol": 0.00599,
  "public_key": "83STN1WobnBtZZ6TCbkDswXdQtXAfANo2qbjk4gBXwAF"
}
```

### Rpc Test

```json
{
  "endpoints_tested": [
    {
      "url": "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f",
      "success": true,
      "response_time": 155.98297119140625,
      "error": null,
      "block_height": 362605718
    }
  ],
  "fastest_endpoint": "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f",
  "avg_response_time": 155.98297119140625,
  "failed_endpoints": [],
  "websocket_test": {
    "success": true,
    "connection_time": 190.0038719177246,
    "error": "'NoneType' object has no attribute 'sock'"
  },
  "helius_performance": {
    "api_key_valid": true,
    "rate_limit_status": "unknown",
    "enhanced_websocket": false,
    "priority_fee_support": false,
    "response_times": [
      {
        "method": "getSlot",
        "time_ms": 152.27603912353516,
        "success": true
      },
      {
        "method": "getLatestBlockhash",
        "time_ms": 317.14653968811035,
        "success": true
      },
      {
        "method": "getBalance",
        "time_ms": 150.2702236175537,
        "success": true
      },
      {
        "method": "getAccountInfo",
        "time_ms": 191.07580184936523,
        "success": true
      },
      {
        "method": "getProgramAccounts",
        "time_ms": 161.27490997314453,
        "success": true
      }
    ]
  }
}
```

### Startup Test

```json
{
  "process_started": true,
  "startup_time": 1.2649595737457275,
  "initialization_logs": [
    {
      "timestamp": 1756200422.965303,
      "message": "[dotenv@17.2.1] injecting env (0) from .env -- tip: \u2699\ufe0f  override existing env vars with { override: true }"
    },
    {
      "timestamp": 1756200422.9723341,
      "message": ""
    },
    {
      "timestamp": 1756200422.9723375,
      "message": "============================================================"
    },
    {
      "timestamp": 1756200422.9724402,
      "message": "\ud83d\ude80 PUMP.FUN SNIPER BOT - CHAINSTACK ARCHITECTURE"
    },
    {
      "timestamp": 1756200422.9725168,
      "message": "============================================================"
    },
    {
      "timestamp": 1756200422.9725895,
      "message": "\ud83d\udce1 RPC Endpoint: https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"
    },
    {
      "timestamp": 1756200422.9726675,
      "message": "\ud83d\udcb0 Position Size: 0.0006 SOL"
    },
    {
      "timestamp": 1756200422.9727523,
      "message": "\ud83d\udcca Max Slippage: 3.0%"
    },
    {
      "timestamp": 1756200422.9728105,
      "message": "\ud83d\udd04 Max Retries: 3"
    },
    {
      "timestamp": 1756200422.9733286,
      "message": "\ud83d\ude80 Priority Fees: Dynamic"
    },
    {
      "timestamp": 1756200422.973475,
      "message": "\u26a1 Max Priority Fee: 500000 microlamports"
    },
    {
      "timestamp": 1756200422.9735487,
      "message": "============================================================"
    },
    {
      "timestamp": 1756200422.973551,
      "message": ""
    },
    {
      "timestamp": 1756200422.9738708,
      "message": "\u001b[36m[2025-08-26T09:27:02.973Z] INFO:\u001b[0m \ud83d\udd0d Validating environment and configuration..."
    },
    {
      "timestamp": 1756200422.9746263,
      "message": "\u001b[32m[2025-08-26T09:27:02.974Z] SUCCESS:\u001b[0m Environment validation passed"
    },
    {
      "timestamp": 1756200422.9747887,
      "message": "\u001b[35m[2025-08-26T09:27:02.974Z] \u23f1\ufe0f  TIMING:\u001b[0m Environment Validation completed in 2.61ms"
    },
    {
      "timestamp": 1756200422.9749033,
      "message": "\u001b[36m[2025-08-26T09:27:02.974Z] INFO:\u001b[0m \ud83d\udd11 Loading wallet..."
    },
    {
      "timestamp": 1756200422.9751878,
      "message": "\u001b[36m[2025-08-26T09:27:02.975Z] INFO:\u001b[0m Loading wallet from environment variable..."
    },
    {
      "timestamp": 1756200423.0941713,
      "message": "\u001b[32m[2025-08-26T09:27:03.093Z] SUCCESS:\u001b[0m Wallet loaded successfully from environment: 83STN1WobnBtZZ6TCbkDswXdQtXAfANo2qbjk4gBXwAF"
    },
    {
      "timestamp": 1756200423.0941966,
      "message": "\u001b[35m[2025-08-26T09:27:03.094Z] \u23f1\ufe0f  TIMING:\u001b[0m Wallet Loading completed in 119.32ms"
    },
    {
      "timestamp": 1756200423.0942442,
      "message": "\u001b[36m[2025-08-26T09:27:03.094Z] INFO:\u001b[0m \ufffd Initializing Solana connection..."
    },
    {
      "timestamp": 1756200423.5170937,
      "message": "\u001b[32m[2025-08-26T09:27:03.516Z] SUCCESS:\u001b[0m Connected to Solana RPC. Latest blockhash: 5EjKvtgy..."
    },
    {
      "timestamp": 1756200423.520079,
      "message": "\u001b[35m[2025-08-26T09:27:03.517Z] \u23f1\ufe0f  TIMING:\u001b[0m Connection Setup completed in 422.89ms"
    },
    {
      "timestamp": 1756200423.520092,
      "message": "\u001b[36m[2025-08-26T09:27:03.517Z] INFO:\u001b[0m \ud83d\udcb0 Checking wallet balance..."
    },
    {
      "timestamp": 1756200423.5888228,
      "message": "\u001b[32m[2025-08-26T09:27:03.588Z] SUCCESS:\u001b[0m Wallet balance: 0.0060 SOL"
    },
    {
      "timestamp": 1756200423.5888562,
      "message": "\u001b[35m[2025-08-26T09:27:03.588Z] \u23f1\ufe0f  TIMING:\u001b[0m Balance Check completed in 71.61ms"
    },
    {
      "timestamp": 1756200423.5888622,
      "message": "\u001b[36m[2025-08-26T09:27:03.588Z] INFO:\u001b[0m \ud83d\ude80 Initializing Priority Fee Manager..."
    },
    {
      "timestamp": 1756200423.5891814,
      "message": "\u001b[32m[2025-08-26T09:27:03.589Z] SUCCESS:\u001b[0m Priority Fee Manager initialized"
    },
    {
      "timestamp": 1756200423.58925,
      "message": "\u001b[35m[2025-08-26T09:27:03.589Z] \u23f1\ufe0f  TIMING:\u001b[0m Priority Fee Setup completed in 0.32ms"
    },
    {
      "timestamp": 1756200423.5893261,
      "message": "\u001b[36m[2025-08-26T09:27:03.589Z] INFO:\u001b[0m \ud83e\udd16 Initializing PumpFunBot..."
    },
    {
      "timestamp": 1756200423.591159,
      "message": "\ud83d\udcdd Trade log initialized: /root/solana-sniper-bot-v2/trade-log-2025-08-26T09-27-03-589Z.json"
    },
    {
      "timestamp": 1756200423.5911784,
      "message": "\ud83c\udfd7\ufe0f Worker Pool Configuration: 1 max workers (from ENV: 1)"
    },
    {
      "timestamp": 1756200423.5925484,
      "message": "\ud83d\udcb3 Wallet logged: 83STN1WobnBtZZ6TCbkDswXdQtXAfANo2qbjk4gBXwAF (0.000000 SOL)"
    },
    {
      "timestamp": 1756200423.5926626,
      "message": "\ud83e\udd16 PumpFunBot initialized"
    },
    {
      "timestamp": 1756200423.592803,
      "message": "\ud83d\udce1 Endpoint: https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"
    },
    {
      "timestamp": 1756200423.5930493,
      "message": "\ud83d\udc5b Wallet: 83STN1WobnBtZZ6TCbkDswXdQtXAfANo2qbjk4gBXwAF"
    },
    {
      "timestamp": 1756200423.5931034,
      "message": "\ud83d\udcb0 Buy Amount: 0.0006 SOL"
    },
    {
      "timestamp": 1756200423.6645923,
      "message": "\u001b[35m[2025-08-26T09:27:03.664Z] \u23f1\ufe0f  TIMING:\u001b[0m Bot Initialization completed in 75.15ms"
    },
    {
      "timestamp": 1756200423.6648407,
      "message": "\u001b[36m[2025-08-26T09:27:03.664Z] INFO:\u001b[0m \ufffd Starting PumpFun Sniper Bot..."
    },
    {
      "timestamp": 1756200423.6652248,
      "message": "\ud83d\ude80 Starting PumpFun Sniper Bot..."
    },
    {
      "timestamp": 1756200423.6654503,
      "message": "\ud83d\udce1 Connecting to PumpPortal WebSocket..."
    },
    {
      "timestamp": 1756200423.670859,
      "message": "\ud83d\udce1 Starting pump.fun program logs subscription..."
    },
    {
      "timestamp": 1756200423.6741273,
      "message": "\u2705 Pump.fun logs subscription started (ID: 0)"
    },
    {
      "timestamp": 1756200423.674472,
      "message": "\u2705 Bot started successfully! Waiting for new tokens..."
    },
    {
      "timestamp": 1756200423.6745687,
      "message": "\u001b[35m[2025-08-26T09:27:03.674Z] \u23f1\ufe0f  TIMING:\u001b[0m Total Startup completed in 702.38ms"
    },
    {
      "timestamp": 1756200423.674635,
      "message": "\u001b[32m[2025-08-26T09:27:03.674Z] SUCCESS:\u001b[0m \ud83c\udfaf Bot is now active and monitoring for new tokens!"
    }
  ],
  "errors": [
    {
      "timestamp": 1756200438.3639026,
      "error": "\u26a0\ufe0f Could not extract creator for mint 851J2WmMWgGx9GUnqrL9rkhUzZaYwXvUFXcEqsCbpump after 3 attempts."
    },
    {
      "timestamp": 1756200438.8950956,
      "error": "\u274c \u062e\u0637\u0627 \u062f\u0631 executeBuy: SendTransactionError: Simulation failed."
    },
    {
      "timestamp": 1756200438.8951056,
      "error": "Message: Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6."
    },
    {
      "timestamp": 1756200438.895107,
      "error": "Logs:"
    },
    {
      "timestamp": 1756200438.8951092,
      "error": "["
    },
    {
      "timestamp": 1756200438.8951123,
      "error": "\"Program log: Instruction: Buy\","
    },
    {
      "timestamp": 1756200438.895114,
      "error": "\"Program 11111111111111111111111111111111 invoke [2]\","
    },
    {
      "timestamp": 1756200438.8951156,
      "error": "\"Program 11111111111111111111111111111111 success\","
    },
    {
      "timestamp": 1756200438.8951168,
      "error": "\"Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.\","
    },
    {
      "timestamp": 1756200438.8951178,
      "error": "\"Program log: Left:\","
    },
    {
      "timestamp": 1756200438.8951182,
      "error": "\"Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa\","
    },
    {
      "timestamp": 1756200438.8951197,
      "error": "\"Program log: Right:\","
    },
    {
      "timestamp": 1756200438.8951201,
      "error": "\"Program log: 63ctZTuWzNZuYDr2w3Q5uKyjUjTh6eYPZQem7TbaW17N\","
    },
    {
      "timestamp": 1756200438.8951209,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 35330 of 179393 compute units\","
    },
    {
      "timestamp": 1756200438.8951228,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6\""
    },
    {
      "timestamp": 1756200438.8951232,
      "error": "]."
    },
    {
      "timestamp": 1756200438.895124,
      "error": "Catch the `SendTransactionError` and call `getLogs()` on it for full details."
    },
    {
      "timestamp": 1756200438.8951252,
      "error": "at Connection.sendEncodedTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8208:13)"
    },
    {
      "timestamp": 1756200438.8951268,
      "error": "at process.processTicksAndRejections (node:internal/process/task_queues:95:5)"
    },
    {
      "timestamp": 1756200438.8951273,
      "error": "at async Connection.sendRawTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8173:20)"
    },
    {
      "timestamp": 1756200438.895128,
      "error": "at async Connection.sendTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8130:14)"
    },
    {
      "timestamp": 1756200438.8951287,
      "error": "at async AutoBuyer.executeBuy (/root/solana-sniper-bot-v2/dist/auto-buyer.js:85:31)"
    },
    {
      "timestamp": 1756200438.8951297,
      "error": "at async PumpFunBot.processJob (/root/solana-sniper-bot-v2/dist/pump-bot.js:471:24) {"
    },
    {
      "timestamp": 1756200438.8951304,
      "error": "signature: '',"
    },
    {
      "timestamp": 1756200438.895131,
      "error": "transactionMessage: 'Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6',"
    },
    {
      "timestamp": 1756200438.8951323,
      "error": "transactionLogs: ["
    },
    {
      "timestamp": 1756200438.8951335,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200438.895134,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200438.8951344,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200438.895135,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200438.8951354,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL invoke [1]',"
    },
    {
      "timestamp": 1756200438.895136,
      "error": "'Program log: Create',"
    },
    {
      "timestamp": 1756200438.8951368,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200438.8951375,
      "error": "'Program log: Instruction: GetAccountDataSize',"
    },
    {
      "timestamp": 1756200438.8951385,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1569 of 194333 compute units',"
    },
    {
      "timestamp": 1756200438.895139,
      "error": "'Program return: TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA pQAAAAAAAAA=',"
    },
    {
      "timestamp": 1756200438.8951397,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200438.8951402,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200438.8951406,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200438.8951414,
      "error": "'Program log: Initialize the associated token account',"
    },
    {
      "timestamp": 1756200438.8951418,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200438.8951476,
      "error": "'Program log: Instruction: InitializeImmutableOwner',"
    },
    {
      "timestamp": 1756200438.8951507,
      "error": "'Program log: Please upgrade to SPL Token 2022 for immutable owner support',"
    },
    {
      "timestamp": 1756200438.8951511,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1405 of 187746 compute units',"
    },
    {
      "timestamp": 1756200438.8951516,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200438.895152,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200438.8951526,
      "error": "'Program log: Instruction: InitializeAccount3',"
    },
    {
      "timestamp": 1756200438.8951535,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 4188 of 183864 compute units',"
    },
    {
      "timestamp": 1756200438.8951538,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200438.8951545,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL consumed 20307 of 199700 compute units',"
    },
    {
      "timestamp": 1756200438.8951547,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL success',"
    },
    {
      "timestamp": 1756200438.8951552,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P invoke [1]',"
    },
    {
      "timestamp": 1756200438.8951557,
      "error": "'Program log: Instruction: Buy',"
    },
    {
      "timestamp": 1756200438.8951578,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200438.895158,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200438.8951588,
      "error": "'Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.',"
    },
    {
      "timestamp": 1756200438.8951592,
      "error": "'Program log: Left:',"
    },
    {
      "timestamp": 1756200438.8951597,
      "error": "'Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa',"
    },
    {
      "timestamp": 1756200438.8951604,
      "error": "'Program log: Right:',"
    },
    {
      "timestamp": 1756200438.8951612,
      "error": "'Program log: 63ctZTuWzNZuYDr2w3Q5uKyjUjTh6eYPZQem7TbaW17N',"
    },
    {
      "timestamp": 1756200438.8951616,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 35330 of 179393 compute units',"
    },
    {
      "timestamp": 1756200438.8951623,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6'"
    },
    {
      "timestamp": 1756200438.8951628,
      "error": "]"
    },
    {
      "timestamp": 1756200438.8951633,
      "error": "}"
    },
    {
      "timestamp": 1756200439.355485,
      "error": "\u26a0\ufe0f Could not extract creator for mint 7vBaP29ekz2KqTrM25WAdQKnffYaVCmE1M9GdQyepump after 3 attempts."
    },
    {
      "timestamp": 1756200439.7783277,
      "error": "\u274c \u062e\u0637\u0627 \u062f\u0631 executeBuy: SendTransactionError: Simulation failed."
    },
    {
      "timestamp": 1756200439.7783358,
      "error": "Message: Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6."
    },
    {
      "timestamp": 1756200439.778337,
      "error": "Logs:"
    },
    {
      "timestamp": 1756200439.7783377,
      "error": "["
    },
    {
      "timestamp": 1756200439.7783394,
      "error": "\"Program log: Instruction: Buy\","
    },
    {
      "timestamp": 1756200439.7783408,
      "error": "\"Program 11111111111111111111111111111111 invoke [2]\","
    },
    {
      "timestamp": 1756200439.7783418,
      "error": "\"Program 11111111111111111111111111111111 success\","
    },
    {
      "timestamp": 1756200439.7783434,
      "error": "\"Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.\","
    },
    {
      "timestamp": 1756200439.778344,
      "error": "\"Program log: Left:\","
    },
    {
      "timestamp": 1756200439.7783458,
      "error": "\"Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa\","
    },
    {
      "timestamp": 1756200439.7783465,
      "error": "\"Program log: Right:\","
    },
    {
      "timestamp": 1756200439.7783473,
      "error": "\"Program log: GzS33dm2qww83SAovp18CJXQUjVFMnnnbgKQRuX4S27B\","
    },
    {
      "timestamp": 1756200439.7783532,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 30830 of 179393 compute units\","
    },
    {
      "timestamp": 1756200439.7783537,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6\""
    },
    {
      "timestamp": 1756200439.7783542,
      "error": "]."
    },
    {
      "timestamp": 1756200439.778355,
      "error": "Catch the `SendTransactionError` and call `getLogs()` on it for full details."
    },
    {
      "timestamp": 1756200439.778356,
      "error": "at Connection.sendEncodedTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8208:13)"
    },
    {
      "timestamp": 1756200439.7783575,
      "error": "at process.processTicksAndRejections (node:internal/process/task_queues:95:5)"
    },
    {
      "timestamp": 1756200439.778358,
      "error": "at async Connection.sendRawTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8173:20)"
    },
    {
      "timestamp": 1756200439.7783587,
      "error": "at async Connection.sendTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8130:14)"
    },
    {
      "timestamp": 1756200439.7783597,
      "error": "at async AutoBuyer.executeBuy (/root/solana-sniper-bot-v2/dist/auto-buyer.js:85:31)"
    },
    {
      "timestamp": 1756200439.7783604,
      "error": "at async PumpFunBot.processJob (/root/solana-sniper-bot-v2/dist/pump-bot.js:471:24) {"
    },
    {
      "timestamp": 1756200439.778361,
      "error": "signature: '',"
    },
    {
      "timestamp": 1756200439.7783616,
      "error": "transactionMessage: 'Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6',"
    },
    {
      "timestamp": 1756200439.7783623,
      "error": "transactionLogs: ["
    },
    {
      "timestamp": 1756200439.7783632,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200439.7783637,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200439.7783644,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200439.778365,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200439.7783654,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL invoke [1]',"
    },
    {
      "timestamp": 1756200439.7783659,
      "error": "'Program log: Create',"
    },
    {
      "timestamp": 1756200439.7783666,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200439.7783673,
      "error": "'Program log: Instruction: GetAccountDataSize',"
    },
    {
      "timestamp": 1756200439.7783678,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1569 of 194333 compute units',"
    },
    {
      "timestamp": 1756200439.7783682,
      "error": "'Program return: TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA pQAAAAAAAAA=',"
    },
    {
      "timestamp": 1756200439.7783716,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200439.7783723,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200439.7783728,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200439.7783735,
      "error": "'Program log: Initialize the associated token account',"
    },
    {
      "timestamp": 1756200439.778374,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200439.7783744,
      "error": "'Program log: Instruction: InitializeImmutableOwner',"
    },
    {
      "timestamp": 1756200439.7783773,
      "error": "'Program log: Please upgrade to SPL Token 2022 for immutable owner support',"
    },
    {
      "timestamp": 1756200439.7783778,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1405 of 187746 compute units',"
    },
    {
      "timestamp": 1756200439.7783785,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200439.7783787,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200439.7783792,
      "error": "'Program log: Instruction: InitializeAccount3',"
    },
    {
      "timestamp": 1756200439.7783797,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 4188 of 183864 compute units',"
    },
    {
      "timestamp": 1756200439.7783804,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200439.7783806,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL consumed 20307 of 199700 compute units',"
    },
    {
      "timestamp": 1756200439.778381,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL success',"
    },
    {
      "timestamp": 1756200439.7783816,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P invoke [1]',"
    },
    {
      "timestamp": 1756200439.778382,
      "error": "'Program log: Instruction: Buy',"
    },
    {
      "timestamp": 1756200439.7783828,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200439.7783833,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200439.778384,
      "error": "'Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.',"
    },
    {
      "timestamp": 1756200439.778385,
      "error": "'Program log: Left:',"
    },
    {
      "timestamp": 1756200439.7783854,
      "error": "'Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa',"
    },
    {
      "timestamp": 1756200439.778386,
      "error": "'Program log: Right:',"
    },
    {
      "timestamp": 1756200439.7783864,
      "error": "'Program log: GzS33dm2qww83SAovp18CJXQUjVFMnnnbgKQRuX4S27B',"
    },
    {
      "timestamp": 1756200439.7783873,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 30830 of 179393 compute units',"
    },
    {
      "timestamp": 1756200439.7783883,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6'"
    },
    {
      "timestamp": 1756200439.7783887,
      "error": "]"
    },
    {
      "timestamp": 1756200439.7783895,
      "error": "}"
    },
    {
      "timestamp": 1756200446.4447749,
      "error": "\u26a0\ufe0f Could not extract creator for mint 57y9qXifMhxZQWvdzPTVNBnhvK9MmANw6aMhexawpump after 3 attempts."
    },
    {
      "timestamp": 1756200446.9382472,
      "error": "\u274c \u062e\u0637\u0627 \u062f\u0631 executeBuy: SendTransactionError: Simulation failed."
    },
    {
      "timestamp": 1756200446.938258,
      "error": "Message: Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6."
    },
    {
      "timestamp": 1756200446.9382715,
      "error": "Logs:"
    },
    {
      "timestamp": 1756200446.9382725,
      "error": "["
    },
    {
      "timestamp": 1756200446.9382741,
      "error": "\"Program log: Instruction: Buy\","
    },
    {
      "timestamp": 1756200446.9382756,
      "error": "\"Program 11111111111111111111111111111111 invoke [2]\","
    },
    {
      "timestamp": 1756200446.9382768,
      "error": "\"Program 11111111111111111111111111111111 success\","
    },
    {
      "timestamp": 1756200446.9382782,
      "error": "\"Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.\","
    },
    {
      "timestamp": 1756200446.9382787,
      "error": "\"Program log: Left:\","
    },
    {
      "timestamp": 1756200446.938282,
      "error": "\"Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa\","
    },
    {
      "timestamp": 1756200446.9382825,
      "error": "\"Program log: Right:\","
    },
    {
      "timestamp": 1756200446.938283,
      "error": "\"Program log: 3rYL1Uvuzz9fw2kTkwJNUpMcuqhc3kkpTfgQopZ9H7kJ\","
    },
    {
      "timestamp": 1756200446.9382832,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 39830 of 179393 compute units\","
    },
    {
      "timestamp": 1756200446.938284,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6\""
    },
    {
      "timestamp": 1756200446.9382844,
      "error": "]."
    },
    {
      "timestamp": 1756200446.9382849,
      "error": "Catch the `SendTransactionError` and call `getLogs()` on it for full details."
    },
    {
      "timestamp": 1756200446.9382856,
      "error": "at Connection.sendEncodedTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8208:13)"
    },
    {
      "timestamp": 1756200446.9382868,
      "error": "at process.processTicksAndRejections (node:internal/process/task_queues:95:5)"
    },
    {
      "timestamp": 1756200446.9382873,
      "error": "at async Connection.sendRawTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8173:20)"
    },
    {
      "timestamp": 1756200446.9382882,
      "error": "at async Connection.sendTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8130:14)"
    },
    {
      "timestamp": 1756200446.9382896,
      "error": "at async AutoBuyer.executeBuy (/root/solana-sniper-bot-v2/dist/auto-buyer.js:85:31)"
    },
    {
      "timestamp": 1756200446.93829,
      "error": "at async PumpFunBot.processJob (/root/solana-sniper-bot-v2/dist/pump-bot.js:471:24) {"
    },
    {
      "timestamp": 1756200446.9382904,
      "error": "signature: '',"
    },
    {
      "timestamp": 1756200446.9382913,
      "error": "transactionMessage: 'Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6',"
    },
    {
      "timestamp": 1756200446.9382915,
      "error": "transactionLogs: ["
    },
    {
      "timestamp": 1756200446.938292,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200446.9382925,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200446.938293,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200446.9382932,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200446.9382937,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL invoke [1]',"
    },
    {
      "timestamp": 1756200446.9382968,
      "error": "'Program log: Create',"
    },
    {
      "timestamp": 1756200446.9382973,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200446.9382975,
      "error": "'Program log: Instruction: GetAccountDataSize',"
    },
    {
      "timestamp": 1756200446.9382982,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1569 of 194333 compute units',"
    },
    {
      "timestamp": 1756200446.9382987,
      "error": "'Program return: TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA pQAAAAAAAAA=',"
    },
    {
      "timestamp": 1756200446.938299,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200446.9382997,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200446.9383,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200446.9383004,
      "error": "'Program log: Initialize the associated token account',"
    },
    {
      "timestamp": 1756200446.9383008,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200446.938301,
      "error": "'Program log: Instruction: InitializeImmutableOwner',"
    },
    {
      "timestamp": 1756200446.9383018,
      "error": "'Program log: Please upgrade to SPL Token 2022 for immutable owner support',"
    },
    {
      "timestamp": 1756200446.938302,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1405 of 187746 compute units',"
    },
    {
      "timestamp": 1756200446.9383025,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200446.938303,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200446.9383035,
      "error": "'Program log: Instruction: InitializeAccount3',"
    },
    {
      "timestamp": 1756200446.9383037,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 4188 of 183864 compute units',"
    },
    {
      "timestamp": 1756200446.9383042,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200446.9383075,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL consumed 20307 of 199700 compute units',"
    },
    {
      "timestamp": 1756200446.9383078,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL success',"
    },
    {
      "timestamp": 1756200446.9383082,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P invoke [1]',"
    },
    {
      "timestamp": 1756200446.938309,
      "error": "'Program log: Instruction: Buy',"
    },
    {
      "timestamp": 1756200446.9383094,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200446.93831,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200446.9383104,
      "error": "'Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.',"
    },
    {
      "timestamp": 1756200446.9383109,
      "error": "'Program log: Left:',"
    },
    {
      "timestamp": 1756200446.938311,
      "error": "'Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa',"
    },
    {
      "timestamp": 1756200446.9383116,
      "error": "'Program log: Right:',"
    },
    {
      "timestamp": 1756200446.938312,
      "error": "'Program log: 3rYL1Uvuzz9fw2kTkwJNUpMcuqhc3kkpTfgQopZ9H7kJ',"
    },
    {
      "timestamp": 1756200446.9383125,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 39830 of 179393 compute units',"
    },
    {
      "timestamp": 1756200446.9383166,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6'"
    },
    {
      "timestamp": 1756200446.9383168,
      "error": "]"
    },
    {
      "timestamp": 1756200446.9383175,
      "error": "}"
    },
    {
      "timestamp": 1756200450.1640828,
      "error": "\u26a0\ufe0f Could not extract creator for mint CyK1R9no4QT9E4Hz4ZqNvSENZNYTsW1UppgmzWeMpump after 3 attempts."
    },
    {
      "timestamp": 1756200450.5764277,
      "error": "\u274c \u062e\u0637\u0627 \u062f\u0631 executeBuy: SendTransactionError: Simulation failed."
    },
    {
      "timestamp": 1756200450.5764368,
      "error": "Message: Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6."
    },
    {
      "timestamp": 1756200450.5764382,
      "error": "Logs:"
    },
    {
      "timestamp": 1756200450.5764587,
      "error": "["
    },
    {
      "timestamp": 1756200450.5764604,
      "error": "\"Program log: Instruction: Buy\","
    },
    {
      "timestamp": 1756200450.576462,
      "error": "\"Program 11111111111111111111111111111111 invoke [2]\","
    },
    {
      "timestamp": 1756200450.5764632,
      "error": "\"Program 11111111111111111111111111111111 success\","
    },
    {
      "timestamp": 1756200450.5764642,
      "error": "\"Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.\","
    },
    {
      "timestamp": 1756200450.5764663,
      "error": "\"Program log: Left:\","
    },
    {
      "timestamp": 1756200450.576467,
      "error": "\"Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa\","
    },
    {
      "timestamp": 1756200450.5764675,
      "error": "\"Program log: Right:\","
    },
    {
      "timestamp": 1756200450.576468,
      "error": "\"Program log: HdomfNAQJqea5JMbT5sVBYjfsZjxBAy8tv2fBjzWHLZr\","
    },
    {
      "timestamp": 1756200450.5764716,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 33830 of 179393 compute units\","
    },
    {
      "timestamp": 1756200450.576475,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6\""
    },
    {
      "timestamp": 1756200450.5764754,
      "error": "]."
    },
    {
      "timestamp": 1756200450.5764759,
      "error": "Catch the `SendTransactionError` and call `getLogs()` on it for full details."
    },
    {
      "timestamp": 1756200450.5764766,
      "error": "at Connection.sendEncodedTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8208:13)"
    },
    {
      "timestamp": 1756200450.576478,
      "error": "at process.processTicksAndRejections (node:internal/process/task_queues:95:5)"
    },
    {
      "timestamp": 1756200450.5764785,
      "error": "at async Connection.sendRawTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8173:20)"
    },
    {
      "timestamp": 1756200450.5764792,
      "error": "at async Connection.sendTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8130:14)"
    },
    {
      "timestamp": 1756200450.5764837,
      "error": "at async AutoBuyer.executeBuy (/root/solana-sniper-bot-v2/dist/auto-buyer.js:85:31)"
    },
    {
      "timestamp": 1756200450.5764847,
      "error": "at async PumpFunBot.processJob (/root/solana-sniper-bot-v2/dist/pump-bot.js:471:24) {"
    },
    {
      "timestamp": 1756200450.5764852,
      "error": "signature: '',"
    },
    {
      "timestamp": 1756200450.5764885,
      "error": "transactionMessage: 'Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6',"
    },
    {
      "timestamp": 1756200450.576489,
      "error": "transactionLogs: ["
    },
    {
      "timestamp": 1756200450.5764892,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200450.5764897,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200450.5764902,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200450.5764904,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200450.576491,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL invoke [1]',"
    },
    {
      "timestamp": 1756200450.5764914,
      "error": "'Program log: Create',"
    },
    {
      "timestamp": 1756200450.5764918,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200450.5764923,
      "error": "'Program log: Instruction: GetAccountDataSize',"
    },
    {
      "timestamp": 1756200450.5764928,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1569 of 194333 compute units',"
    },
    {
      "timestamp": 1756200450.5764933,
      "error": "'Program return: TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA pQAAAAAAAAA=',"
    },
    {
      "timestamp": 1756200450.5764935,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200450.576494,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200450.5764942,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200450.576495,
      "error": "'Program log: Initialize the associated token account',"
    },
    {
      "timestamp": 1756200450.5764954,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200450.576496,
      "error": "'Program log: Instruction: InitializeImmutableOwner',"
    },
    {
      "timestamp": 1756200450.5764961,
      "error": "'Program log: Please upgrade to SPL Token 2022 for immutable owner support',"
    },
    {
      "timestamp": 1756200450.5764966,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1405 of 187746 compute units',"
    },
    {
      "timestamp": 1756200450.576497,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200450.5764973,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200450.576498,
      "error": "'Program log: Instruction: InitializeAccount3',"
    },
    {
      "timestamp": 1756200450.5764983,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 4188 of 183864 compute units',"
    },
    {
      "timestamp": 1756200450.5764987,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200450.5764992,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL consumed 20307 of 199700 compute units',"
    },
    {
      "timestamp": 1756200450.5764995,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL success',"
    },
    {
      "timestamp": 1756200450.5765,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P invoke [1]',"
    },
    {
      "timestamp": 1756200450.5765002,
      "error": "'Program log: Instruction: Buy',"
    },
    {
      "timestamp": 1756200450.576501,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200450.5765038,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200450.5765052,
      "error": "'Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.',"
    },
    {
      "timestamp": 1756200450.5765057,
      "error": "'Program log: Left:',"
    },
    {
      "timestamp": 1756200450.576506,
      "error": "'Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa',"
    },
    {
      "timestamp": 1756200450.5765064,
      "error": "'Program log: Right:',"
    },
    {
      "timestamp": 1756200450.5765066,
      "error": "'Program log: HdomfNAQJqea5JMbT5sVBYjfsZjxBAy8tv2fBjzWHLZr',"
    },
    {
      "timestamp": 1756200450.576507,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 33830 of 179393 compute units',"
    },
    {
      "timestamp": 1756200450.5765102,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6'"
    },
    {
      "timestamp": 1756200450.5765104,
      "error": "]"
    },
    {
      "timestamp": 1756200450.5765111,
      "error": "}"
    }
  ],
  "graceful_shutdown": true
}
```

### Real_Time_Performance Test

```json
{
  "monitoring_duration": 60,
  "websocket_stability": true,
  "memory_usage": [],
  "token_detection_rate": 9.0,
  "response_times": [],
  "error_count": 17,
  "success_metrics": {
    "uptime_percentage": 100,
    "tokens_per_minute": 9.0,
    "error_rate": 17.0,
    "overall_health": "needs_attention"
  },
  "errors": [
    {
      "timestamp": 1756200457.9698954,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200463.4907148,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200472.8508372,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200473.5783532,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200473.9440663,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200474.314976,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200474.6776278,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200480.039171,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200480.6366842,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200482.180338,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    }
  ]
}
```

