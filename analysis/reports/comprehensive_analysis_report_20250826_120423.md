# Solana Sniper Bot - Comprehensive Analysis Report

📅 **Generated:** 2025-08-26 12:05:07  
🎯 **Purpose:** Complete real-world testing and performance evaluation

## 📊 Executive Summary

### Test Results Overview

| Component | Status | Details |
|-----------|--------|----------|
| Environment | ❌ FAIL | Failed |
| Compilation | ✅ PASS | Compiled successfully |
| Wallet | ❌ FAIL | Balance: 0.0060 SOL |
| Rpc | ❌ FAIL | Avg response: 140ms |
| Startup | ❌ FAIL | Started in 0.85s |

## 💡 Recommendations

1. Add missing environment variables: TRADE_AMOUNT
2. Low wallet balance (0.0060 SOL). Add more SOL for trading.
3. Fix 220 code quality issues found in analysis
4. Some RPC endpoints are failing. Consider using alternative providers.

## 📋 Detailed Results

### Environment Test

```json
{
  "env_file_exists": true,
  "env_variables": {
    "SOLANA_PRIVATE_KEY": {
      "value": "1ihq9m1oxyA2oreV+v3waPtvb0pz0GlTw06ftZZz1/VoocBqQZXgoI64rqukPlCkBygXeX8DtHjLUYYNZTLioA==                                                 TRADE_AMOUNT=0.0006",
      "line": 1
    },
    "AUTO_TRADE_ENABLED": {
      "value": "true",
      "line": 2
    },
    "SIMULATION_MODE": {
      "value": "false",
      "line": 3
    },
    "DRY_RUN": {
      "value": "false",
      "line": 4
    },
    "MAX_TRADES_PER_DAY": {
      "value": "1",
      "line": 5
    },
    "MAX_CONCURRENT_WORKERS": {
      "value": "1",
      "line": 8
    },
    "RPC_HTTP_LIST": {
      "value": "https://api.mainnet-beta.solana.com,https://solana-api.projectserum.com,https://rpc.ankr.com/solana",
      "line": 11
    },
    "RPC_WS_URL": {
      "value": "wss://api.mainnet-beta.solana.com",
      "line": 12
    },
    "COMMITMENT_LEVEL": {
      "value": "confirmed",
      "line": 13
    },
    "MAX_SLIPPAGE": {
      "value": "0.03",
      "line": 16
    },
    "PRIORITY_FEE": {
      "value": "0.0001",
      "line": 17
    }
  },
  "missing_variables": [
    "TRADE_AMOUNT"
  ],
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
  "duration": 1756199066.2876117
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
      "url": "https://api.mainnet-beta.solana.com",
      "success": true,
      "response_time": 140.1231288909912,
      "error": null,
      "block_height": 362602273
    },
    {
      "url": "https://solana-api.projectserum.com",
      "success": false,
      "response_time": 0,
      "error": "HTTPSConnectionPool(host='solana-api.projectserum.com', port=443): Max retries exceeded with url: / (Caused by ConnectTimeoutError(<urllib3.connection.HTTPSConnection object at 0xff2570f0a6c0>, 'Connection to solana-api.projectserum.com timed out. (connect timeout=10)'))",
      "block_height": null
    },
    {
      "url": "https://rpc.ankr.com/solana",
      "success": false,
      "response_time": 154.97589111328125,
      "error": "HTTP 403",
      "block_height": null
    }
  ],
  "fastest_endpoint": "https://api.mainnet-beta.solana.com",
  "avg_response_time": 140.1231288909912,
  "failed_endpoints": [
    "https://solana-api.projectserum.com",
    "https://rpc.ankr.com/solana"
  ],
  "websocket_test": {
    "success": false,
    "connection_time": 0,
    "error": "WebSocketApp.run_forever() got an unexpected keyword argument 'timeout'"
  }
}
```

### Startup Test

```json
{
  "process_started": true,
  "startup_time": 0.8456213474273682,
  "initialization_logs": [
    {
      "timestamp": 1756199078.1569328,
      "message": "[dotenv@17.2.1] injecting env (0) from .env -- tip: \ud83d\udee0\ufe0f  run anywhere with `dotenvx run -- yourcommand`"
    },
    {
      "timestamp": 1756199078.1624384,
      "message": ""
    },
    {
      "timestamp": 1756199078.1624467,
      "message": "============================================================"
    },
    {
      "timestamp": 1756199078.1624637,
      "message": "\ud83d\ude80 PUMP.FUN SNIPER BOT - CHAINSTACK ARCHITECTURE"
    },
    {
      "timestamp": 1756199078.1624668,
      "message": "============================================================"
    },
    {
      "timestamp": 1756199078.162473,
      "message": "\ud83d\udce1 RPC Endpoint: https://api.mainnet-beta.solana.com"
    },
    {
      "timestamp": 1756199078.162533,
      "message": "\ud83d\udcb0 Position Size: 0.0006 SOL"
    },
    {
      "timestamp": 1756199078.16259,
      "message": "\ud83d\udcca Max Slippage: 3.0%"
    },
    {
      "timestamp": 1756199078.162643,
      "message": "\ud83d\udd04 Max Retries: 3"
    },
    {
      "timestamp": 1756199078.1630285,
      "message": "\ud83d\ude80 Priority Fees: Dynamic"
    },
    {
      "timestamp": 1756199078.1631382,
      "message": "\u26a1 Max Priority Fee: 500000 microlamports"
    },
    {
      "timestamp": 1756199078.163223,
      "message": "============================================================"
    },
    {
      "timestamp": 1756199078.1632292,
      "message": ""
    },
    {
      "timestamp": 1756199078.163443,
      "message": "\u001b[36m[2025-08-26T09:04:38.163Z] INFO:\u001b[0m \ud83d\udd0d Validating environment and configuration..."
    },
    {
      "timestamp": 1756199078.1640167,
      "message": "\u001b[32m[2025-08-26T09:04:38.163Z] SUCCESS:\u001b[0m Environment validation passed"
    },
    {
      "timestamp": 1756199078.1641798,
      "message": "\u001b[35m[2025-08-26T09:04:38.164Z] \u23f1\ufe0f  TIMING:\u001b[0m Environment Validation completed in 1.90ms"
    },
    {
      "timestamp": 1756199078.1642702,
      "message": "\u001b[36m[2025-08-26T09:04:38.164Z] INFO:\u001b[0m \ud83d\udd11 Loading wallet..."
    },
    {
      "timestamp": 1756199078.1644578,
      "message": "\u001b[36m[2025-08-26T09:04:38.164Z] INFO:\u001b[0m Loading wallet from environment variable..."
    },
    {
      "timestamp": 1756199078.2599816,
      "message": "\u001b[32m[2025-08-26T09:04:38.259Z] SUCCESS:\u001b[0m Wallet loaded successfully from environment: 83STN1WobnBtZZ6TCbkDswXdQtXAfANo2qbjk4gBXwAF"
    },
    {
      "timestamp": 1756199078.2600787,
      "message": "\u001b[35m[2025-08-26T09:04:38.259Z] \u23f1\ufe0f  TIMING:\u001b[0m Wallet Loading completed in 95.76ms"
    },
    {
      "timestamp": 1756199078.260145,
      "message": "\u001b[36m[2025-08-26T09:04:38.260Z] INFO:\u001b[0m \ufffd Initializing Solana connection..."
    },
    {
      "timestamp": 1756199078.5201104,
      "message": "\u001b[32m[2025-08-26T09:04:38.519Z] SUCCESS:\u001b[0m Connected to Solana RPC. Latest blockhash: Ce35yDod..."
    },
    {
      "timestamp": 1756199078.5201206,
      "message": "\u001b[35m[2025-08-26T09:04:38.519Z] \u23f1\ufe0f  TIMING:\u001b[0m Connection Setup completed in 259.31ms"
    },
    {
      "timestamp": 1756199078.5201252,
      "message": "\u001b[36m[2025-08-26T09:04:38.519Z] INFO:\u001b[0m \ud83d\udcb0 Checking wallet balance..."
    },
    {
      "timestamp": 1756199078.555445,
      "message": "\u001b[32m[2025-08-26T09:04:38.555Z] SUCCESS:\u001b[0m Wallet balance: 0.0060 SOL"
    },
    {
      "timestamp": 1756199078.5555341,
      "message": "\u001b[35m[2025-08-26T09:04:38.555Z] \u23f1\ufe0f  TIMING:\u001b[0m Balance Check completed in 36.03ms"
    },
    {
      "timestamp": 1756199078.555594,
      "message": "\u001b[36m[2025-08-26T09:04:38.555Z] INFO:\u001b[0m \ud83d\ude80 Initializing Priority Fee Manager..."
    },
    {
      "timestamp": 1756199078.5557916,
      "message": "\u001b[32m[2025-08-26T09:04:38.555Z] SUCCESS:\u001b[0m Priority Fee Manager initialized"
    },
    {
      "timestamp": 1756199078.5558615,
      "message": "\u001b[35m[2025-08-26T09:04:38.555Z] \u23f1\ufe0f  TIMING:\u001b[0m Priority Fee Setup completed in 0.27ms"
    },
    {
      "timestamp": 1756199078.555915,
      "message": "\u001b[36m[2025-08-26T09:04:38.555Z] INFO:\u001b[0m \ud83e\udd16 Initializing PumpFunBot..."
    },
    {
      "timestamp": 1756199078.5573194,
      "message": "\ud83d\udcdd Trade log initialized: /root/solana-sniper-bot-v2/trade-log-2025-08-26T09-04-38-556Z.json"
    },
    {
      "timestamp": 1756199078.5573976,
      "message": "\ud83c\udfd7\ufe0f Worker Pool Configuration: 1 max workers (from ENV: 1)"
    },
    {
      "timestamp": 1756199078.5581326,
      "message": "\ud83d\udcb3 Wallet logged: 83STN1WobnBtZZ6TCbkDswXdQtXAfANo2qbjk4gBXwAF (0.000000 SOL)"
    },
    {
      "timestamp": 1756199078.558318,
      "message": "\ud83e\udd16 PumpFunBot initialized"
    },
    {
      "timestamp": 1756199078.5583863,
      "message": "\ud83d\udce1 Endpoint: https://api.mainnet-beta.solana.com"
    },
    {
      "timestamp": 1756199078.558541,
      "message": "\ud83d\udc5b Wallet: 83STN1WobnBtZZ6TCbkDswXdQtXAfANo2qbjk4gBXwAF"
    },
    {
      "timestamp": 1756199078.5585847,
      "message": "\ud83d\udcb0 Buy Amount: 0.0006 SOL"
    },
    {
      "timestamp": 1756199078.593767,
      "message": "\u001b[35m[2025-08-26T09:04:38.593Z] \u23f1\ufe0f  TIMING:\u001b[0m Bot Initialization completed in 37.80ms"
    },
    {
      "timestamp": 1756199078.5939846,
      "message": "\u001b[36m[2025-08-26T09:04:38.593Z] INFO:\u001b[0m \ufffd Starting PumpFun Sniper Bot..."
    },
    {
      "timestamp": 1756199078.594217,
      "message": "\ud83d\ude80 Starting PumpFun Sniper Bot..."
    },
    {
      "timestamp": 1756199078.5944033,
      "message": "\ud83d\udce1 Connecting to PumpPortal WebSocket..."
    },
    {
      "timestamp": 1756199078.5990162,
      "message": "\ud83d\udce1 Starting pump.fun program logs subscription..."
    },
    {
      "timestamp": 1756199078.6018531,
      "message": "\u2705 Pump.fun logs subscription started (ID: 0)"
    },
    {
      "timestamp": 1756199078.6021838,
      "message": "\u2705 Bot started successfully! Waiting for new tokens..."
    },
    {
      "timestamp": 1756199078.6022637,
      "message": "\u001b[35m[2025-08-26T09:04:38.602Z] \u23f1\ufe0f  TIMING:\u001b[0m Total Startup completed in 439.99ms"
    },
    {
      "timestamp": 1756199078.6023269,
      "message": "\u001b[32m[2025-08-26T09:04:38.602Z] SUCCESS:\u001b[0m \ud83c\udfaf Bot is now active and monitoring for new tokens!"
    }
  ],
  "errors": [
    {
      "timestamp": 1756199079.420189,
      "error": "Server responded with 429 Too Many Requests.  Retrying after 500ms delay..."
    },
    {
      "timestamp": 1756199080.0187507,
      "error": "Server responded with 429 Too Many Requests.  Retrying after 1000ms delay..."
    },
    {
      "timestamp": 1756199081.115033,
      "error": "Server responded with 429 Too Many Requests.  Retrying after 2000ms delay..."
    },
    {
      "timestamp": 1756199083.215612,
      "error": "Server responded with 429 Too Many Requests.  Retrying after 4000ms delay..."
    },
    {
      "timestamp": 1756199087.3131363,
      "error": "\u26a0\ufe0f Could not extract creator for mint 7ohRdx9xKXZfDYRZTqsZDFkknvo5FvdFqQTwbFrapump after 3 attempts."
    },
    {
      "timestamp": 1756199087.6100452,
      "error": "\u274c \u062e\u0637\u0627 \u062f\u0631 executeBuy: SendTransactionError: Simulation failed."
    },
    {
      "timestamp": 1756199087.6100552,
      "error": "Message: Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6."
    },
    {
      "timestamp": 1756199087.610056,
      "error": "Logs:"
    },
    {
      "timestamp": 1756199087.6100569,
      "error": "["
    },
    {
      "timestamp": 1756199087.6100593,
      "error": "\"Program log: Instruction: Buy\","
    },
    {
      "timestamp": 1756199087.6100605,
      "error": "\"Program 11111111111111111111111111111111 invoke [2]\","
    },
    {
      "timestamp": 1756199087.6100624,
      "error": "\"Program 11111111111111111111111111111111 success\","
    },
    {
      "timestamp": 1756199087.6100636,
      "error": "\"Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.\","
    },
    {
      "timestamp": 1756199087.6100643,
      "error": "\"Program log: Left:\","
    },
    {
      "timestamp": 1756199087.610065,
      "error": "\"Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa\","
    },
    {
      "timestamp": 1756199087.6100655,
      "error": "\"Program log: Right:\","
    },
    {
      "timestamp": 1756199087.610066,
      "error": "\"Program log: 6HwiqrBfdPKdJtjgnxYK9wJCHMVqr4rDaCq6rihrpxbq\","
    },
    {
      "timestamp": 1756199087.61007,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 35330 of 179393 compute units\","
    },
    {
      "timestamp": 1756199087.610072,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6\""
    },
    {
      "timestamp": 1756199087.6100724,
      "error": "]."
    },
    {
      "timestamp": 1756199087.6100729,
      "error": "Catch the `SendTransactionError` and call `getLogs()` on it for full details."
    },
    {
      "timestamp": 1756199087.6100738,
      "error": "at Connection.sendEncodedTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8208:13)"
    },
    {
      "timestamp": 1756199087.6100752,
      "error": "at process.processTicksAndRejections (node:internal/process/task_queues:95:5)"
    },
    {
      "timestamp": 1756199087.6100757,
      "error": "at async Connection.sendRawTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8173:20)"
    },
    {
      "timestamp": 1756199087.6100767,
      "error": "at async Connection.sendTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8130:14)"
    },
    {
      "timestamp": 1756199087.610078,
      "error": "at async AutoBuyer.executeBuy (/root/solana-sniper-bot-v2/dist/auto-buyer.js:84:31)"
    },
    {
      "timestamp": 1756199087.6100788,
      "error": "at async PumpFunBot.processJob (/root/solana-sniper-bot-v2/dist/pump-bot.js:471:24) {"
    },
    {
      "timestamp": 1756199087.6100793,
      "error": "signature: '',"
    },
    {
      "timestamp": 1756199087.6100798,
      "error": "transactionMessage: 'Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6',"
    },
    {
      "timestamp": 1756199087.6100802,
      "error": "transactionLogs: ["
    },
    {
      "timestamp": 1756199087.6100807,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756199087.6100814,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756199087.6100821,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756199087.610083,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756199087.6100833,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL invoke [1]',"
    },
    {
      "timestamp": 1756199087.6100838,
      "error": "'Program log: Create',"
    },
    {
      "timestamp": 1756199087.610084,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756199087.6100845,
      "error": "'Program log: Instruction: GetAccountDataSize',"
    },
    {
      "timestamp": 1756199087.610085,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1569 of 194333 compute units',"
    },
    {
      "timestamp": 1756199087.6100855,
      "error": "'Program return: TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA pQAAAAAAAAA=',"
    },
    {
      "timestamp": 1756199087.610086,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756199087.6100872,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756199087.6100876,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756199087.610088,
      "error": "'Program log: Initialize the associated token account',"
    },
    {
      "timestamp": 1756199087.6100883,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756199087.6100912,
      "error": "'Program log: Instruction: InitializeImmutableOwner',"
    },
    {
      "timestamp": 1756199087.6100914,
      "error": "'Program log: Please upgrade to SPL Token 2022 for immutable owner support',"
    },
    {
      "timestamp": 1756199087.610092,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1405 of 187746 compute units',"
    },
    {
      "timestamp": 1756199087.6100926,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756199087.6100929,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756199087.6100934,
      "error": "'Program log: Instruction: InitializeAccount3',"
    },
    {
      "timestamp": 1756199087.6100936,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 4188 of 183864 compute units',"
    },
    {
      "timestamp": 1756199087.610094,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756199087.6100953,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL consumed 20307 of 199700 compute units',"
    },
    {
      "timestamp": 1756199087.6100955,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL success',"
    },
    {
      "timestamp": 1756199087.6100962,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P invoke [1]',"
    },
    {
      "timestamp": 1756199087.6100965,
      "error": "'Program log: Instruction: Buy',"
    },
    {
      "timestamp": 1756199087.610097,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756199087.6100974,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756199087.6100976,
      "error": "'Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.',"
    },
    {
      "timestamp": 1756199087.6101003,
      "error": "'Program log: Left:',"
    },
    {
      "timestamp": 1756199087.6101007,
      "error": "'Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa',"
    },
    {
      "timestamp": 1756199087.610101,
      "error": "'Program log: Right:',"
    },
    {
      "timestamp": 1756199087.6101015,
      "error": "'Program log: 6HwiqrBfdPKdJtjgnxYK9wJCHMVqr4rDaCq6rihrpxbq',"
    },
    {
      "timestamp": 1756199087.6101017,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 35330 of 179393 compute units',"
    },
    {
      "timestamp": 1756199087.610103,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6'"
    },
    {
      "timestamp": 1756199087.6101031,
      "error": "]"
    },
    {
      "timestamp": 1756199087.6101058,
      "error": "}"
    },
    {
      "timestamp": 1756199087.6414514,
      "error": "Server responded with 429 Too Many Requests.  Retrying after 500ms delay..."
    },
    {
      "timestamp": 1756199088.2474995,
      "error": "Server responded with 429 Too Many Requests.  Retrying after 1000ms delay..."
    },
    {
      "timestamp": 1756199089.3446374,
      "error": "Server responded with 429 Too Many Requests.  Retrying after 2000ms delay..."
    },
    {
      "timestamp": 1756199091.4461565,
      "error": "Server responded with 429 Too Many Requests.  Retrying after 4000ms delay..."
    },
    {
      "timestamp": 1756199095.6378987,
      "error": "Server responded with 429 Too Many Requests.  Retrying after 500ms delay..."
    },
    {
      "timestamp": 1756199096.2383986,
      "error": "Server responded with 429 Too Many Requests.  Retrying after 1000ms delay..."
    },
    {
      "timestamp": 1756199097.3357396,
      "error": "Server responded with 429 Too Many Requests.  Retrying after 2000ms delay..."
    },
    {
      "timestamp": 1756199099.4326963,
      "error": "Server responded with 429 Too Many Requests.  Retrying after 4000ms delay..."
    },
    {
      "timestamp": 1756199103.6263664,
      "error": "Server responded with 429 Too Many Requests.  Retrying after 500ms delay..."
    },
    {
      "timestamp": 1756199104.2233596,
      "error": "Server responded with 429 Too Many Requests.  Retrying after 1000ms delay..."
    },
    {
      "timestamp": 1756199105.3192983,
      "error": "Server responded with 429 Too Many Requests.  Retrying after 2000ms delay..."
    },
    {
      "timestamp": 1756199107.4149184,
      "error": "Server responded with 429 Too Many Requests.  Retrying after 4000ms delay..."
    }
  ],
  "graceful_shutdown": true
}
```

