# Solana Sniper Bot - Comprehensive Analysis Report

📅 **Generated:** 2025-08-26 12:26:03  
🎯 **Purpose:** Complete real-world testing and performance evaluation

## 📊 Executive Summary

### Test Results Overview

| Component | Status | Details |
|-----------|--------|----------|
| Environment | ❌ FAIL | ✅ All variables valid |
| Compilation | ✅ PASS | Compiled successfully |
| Wallet | ❌ FAIL | ✅ Balance: 0.0060 SOL |
| Rpc | ❌ FAIL | ✅ Avg response: 153ms |
| Startup | ❌ FAIL | ✅ Started in 1.10s |
| Real_Time_Performance | ❌ FAIL | ⚠️ Needs attention |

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
  "duration": 1756200271.3773541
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
      "response_time": 152.8174877166748,
      "error": null,
      "block_height": 362605337
    }
  ],
  "fastest_endpoint": "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f",
  "avg_response_time": 152.8174877166748,
  "failed_endpoints": [],
  "websocket_test": {
    "success": true,
    "connection_time": 192.15106964111328,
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
        "time_ms": 152.16302871704102,
        "success": true
      },
      {
        "method": "getLatestBlockhash",
        "time_ms": 249.4339942932129,
        "success": true
      },
      {
        "method": "getBalance",
        "time_ms": 121.89173698425293,
        "success": true
      },
      {
        "method": "getAccountInfo",
        "time_ms": 156.96454048156738,
        "success": true
      },
      {
        "method": "getProgramAccounts",
        "time_ms": 188.7490749359131,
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
  "startup_time": 1.1025619506835938,
  "initialization_logs": [
    {
      "timestamp": 1756200273.8133447,
      "message": "[dotenv@17.2.1] injecting env (0) from .env -- tip: \ud83d\udce1 observe env with Radar: https://dotenvx.com/radar"
    },
    {
      "timestamp": 1756200273.8195343,
      "message": ""
    },
    {
      "timestamp": 1756200273.8195386,
      "message": "============================================================"
    },
    {
      "timestamp": 1756200273.819603,
      "message": "\ud83d\ude80 PUMP.FUN SNIPER BOT - CHAINSTACK ARCHITECTURE"
    },
    {
      "timestamp": 1756200273.8196638,
      "message": "============================================================"
    },
    {
      "timestamp": 1756200273.8197215,
      "message": "\ud83d\udce1 RPC Endpoint: https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"
    },
    {
      "timestamp": 1756200273.8197892,
      "message": "\ud83d\udcb0 Position Size: 0.0006 SOL"
    },
    {
      "timestamp": 1756200273.8198485,
      "message": "\ud83d\udcca Max Slippage: 3.0%"
    },
    {
      "timestamp": 1756200273.8198998,
      "message": "\ud83d\udd04 Max Retries: 3"
    },
    {
      "timestamp": 1756200273.8202558,
      "message": "\ud83d\ude80 Priority Fees: Dynamic"
    },
    {
      "timestamp": 1756200273.820353,
      "message": "\u26a1 Max Priority Fee: 500000 microlamports"
    },
    {
      "timestamp": 1756200273.8204145,
      "message": "============================================================"
    },
    {
      "timestamp": 1756200273.8204167,
      "message": ""
    },
    {
      "timestamp": 1756200273.8206036,
      "message": "\u001b[36m[2025-08-26T09:24:33.820Z] INFO:\u001b[0m \ud83d\udd0d Validating environment and configuration..."
    },
    {
      "timestamp": 1756200273.8211997,
      "message": "\u001b[32m[2025-08-26T09:24:33.820Z] SUCCESS:\u001b[0m Environment validation passed"
    },
    {
      "timestamp": 1756200273.821336,
      "message": "\u001b[35m[2025-08-26T09:24:33.821Z] \u23f1\ufe0f  TIMING:\u001b[0m Environment Validation completed in 1.92ms"
    },
    {
      "timestamp": 1756200273.8214176,
      "message": "\u001b[36m[2025-08-26T09:24:33.821Z] INFO:\u001b[0m \ud83d\udd11 Loading wallet..."
    },
    {
      "timestamp": 1756200273.8216648,
      "message": "\u001b[36m[2025-08-26T09:24:33.821Z] INFO:\u001b[0m Loading wallet from environment variable..."
    },
    {
      "timestamp": 1756200273.9210455,
      "message": "\u001b[32m[2025-08-26T09:24:33.920Z] SUCCESS:\u001b[0m Wallet loaded successfully from environment: 83STN1WobnBtZZ6TCbkDswXdQtXAfANo2qbjk4gBXwAF"
    },
    {
      "timestamp": 1756200273.9210813,
      "message": "\u001b[35m[2025-08-26T09:24:33.920Z] \u23f1\ufe0f  TIMING:\u001b[0m Wallet Loading completed in 99.64ms"
    },
    {
      "timestamp": 1756200273.9239419,
      "message": "\u001b[36m[2025-08-26T09:24:33.921Z] INFO:\u001b[0m \ufffd Initializing Solana connection..."
    },
    {
      "timestamp": 1756200274.3277996,
      "message": "\u001b[32m[2025-08-26T09:24:34.327Z] SUCCESS:\u001b[0m Connected to Solana RPC. Latest blockhash: 9DPmsaKX..."
    },
    {
      "timestamp": 1756200274.3301027,
      "message": "\u001b[35m[2025-08-26T09:24:34.327Z] \u23f1\ufe0f  TIMING:\u001b[0m Connection Setup completed in 406.73ms"
    },
    {
      "timestamp": 1756200274.330114,
      "message": "\u001b[36m[2025-08-26T09:24:34.327Z] INFO:\u001b[0m \ud83d\udcb0 Checking wallet balance..."
    },
    {
      "timestamp": 1756200274.4004319,
      "message": "\u001b[32m[2025-08-26T09:24:34.400Z] SUCCESS:\u001b[0m Wallet balance: 0.0060 SOL"
    },
    {
      "timestamp": 1756200274.4005237,
      "message": "\u001b[35m[2025-08-26T09:24:34.400Z] \u23f1\ufe0f  TIMING:\u001b[0m Balance Check completed in 72.56ms"
    },
    {
      "timestamp": 1756200274.4005861,
      "message": "\u001b[36m[2025-08-26T09:24:34.400Z] INFO:\u001b[0m \ud83d\ude80 Initializing Priority Fee Manager..."
    },
    {
      "timestamp": 1756200274.4007816,
      "message": "\u001b[32m[2025-08-26T09:24:34.400Z] SUCCESS:\u001b[0m Priority Fee Manager initialized"
    },
    {
      "timestamp": 1756200274.4008422,
      "message": "\u001b[35m[2025-08-26T09:24:34.400Z] \u23f1\ufe0f  TIMING:\u001b[0m Priority Fee Setup completed in 0.26ms"
    },
    {
      "timestamp": 1756200274.4008985,
      "message": "\u001b[36m[2025-08-26T09:24:34.400Z] INFO:\u001b[0m \ud83e\udd16 Initializing PumpFunBot..."
    },
    {
      "timestamp": 1756200274.402427,
      "message": "\ud83d\udcdd Trade log initialized: /root/solana-sniper-bot-v2/trade-log-2025-08-26T09-24-34-401Z.json"
    },
    {
      "timestamp": 1756200274.4025052,
      "message": "\ud83c\udfd7\ufe0f Worker Pool Configuration: 1 max workers (from ENV: 1)"
    },
    {
      "timestamp": 1756200274.4032867,
      "message": "\ud83d\udcb3 Wallet logged: 83STN1WobnBtZZ6TCbkDswXdQtXAfANo2qbjk4gBXwAF (0.000000 SOL)"
    },
    {
      "timestamp": 1756200274.4034507,
      "message": "\ud83e\udd16 PumpFunBot initialized"
    },
    {
      "timestamp": 1756200274.4035451,
      "message": "\ud83d\udce1 Endpoint: https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"
    },
    {
      "timestamp": 1756200274.4037035,
      "message": "\ud83d\udc5b Wallet: 83STN1WobnBtZZ6TCbkDswXdQtXAfANo2qbjk4gBXwAF"
    },
    {
      "timestamp": 1756200274.4037485,
      "message": "\ud83d\udcb0 Buy Amount: 0.0006 SOL"
    },
    {
      "timestamp": 1756200274.4719481,
      "message": "\u001b[35m[2025-08-26T09:24:34.471Z] \u23f1\ufe0f  TIMING:\u001b[0m Bot Initialization completed in 71.00ms"
    },
    {
      "timestamp": 1756200274.4722323,
      "message": "\u001b[36m[2025-08-26T09:24:34.472Z] INFO:\u001b[0m \ufffd Starting PumpFun Sniper Bot..."
    },
    {
      "timestamp": 1756200274.4724805,
      "message": "\ud83d\ude80 Starting PumpFun Sniper Bot..."
    },
    {
      "timestamp": 1756200274.4726732,
      "message": "\ud83d\udce1 Connecting to PumpPortal WebSocket..."
    },
    {
      "timestamp": 1756200274.4775639,
      "message": "\ud83d\udce1 Starting pump.fun program logs subscription..."
    },
    {
      "timestamp": 1756200274.4815328,
      "message": "\u2705 Pump.fun logs subscription started (ID: 0)"
    },
    {
      "timestamp": 1756200274.4818332,
      "message": "\u2705 Bot started successfully! Waiting for new tokens..."
    },
    {
      "timestamp": 1756200274.4819195,
      "message": "\u001b[35m[2025-08-26T09:24:34.481Z] \u23f1\ufe0f  TIMING:\u001b[0m Total Startup completed in 662.50ms"
    },
    {
      "timestamp": 1756200274.4819846,
      "message": "\u001b[32m[2025-08-26T09:24:34.481Z] SUCCESS:\u001b[0m \ud83c\udfaf Bot is now active and monitoring for new tokens!"
    }
  ],
  "errors": [
    {
      "timestamp": 1756200276.0289855,
      "error": "\u26a0\ufe0f Could not extract creator for mint GXd1Ae551S887wPyJNbM3JwpsffsZ1g2whW2BtQepump after 3 attempts."
    },
    {
      "timestamp": 1756200276.554165,
      "error": "\u274c \u062e\u0637\u0627 \u062f\u0631 executeBuy: SendTransactionError: Simulation failed."
    },
    {
      "timestamp": 1756200276.554175,
      "error": "Message: Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6."
    },
    {
      "timestamp": 1756200276.5541766,
      "error": "Logs:"
    },
    {
      "timestamp": 1756200276.5541778,
      "error": "["
    },
    {
      "timestamp": 1756200276.5541801,
      "error": "\"Program log: Instruction: Buy\","
    },
    {
      "timestamp": 1756200276.5541816,
      "error": "\"Program 11111111111111111111111111111111 invoke [2]\","
    },
    {
      "timestamp": 1756200276.5541832,
      "error": "\"Program 11111111111111111111111111111111 success\","
    },
    {
      "timestamp": 1756200276.5541847,
      "error": "\"Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.\","
    },
    {
      "timestamp": 1756200276.5541856,
      "error": "\"Program log: Left:\","
    },
    {
      "timestamp": 1756200276.5541863,
      "error": "\"Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa\","
    },
    {
      "timestamp": 1756200276.5541873,
      "error": "\"Program log: Right:\","
    },
    {
      "timestamp": 1756200276.554188,
      "error": "\"Program log: AeemnTA7eTcpd24Ltj92HNykjv6RFUZEXrfMiXe82oCh\","
    },
    {
      "timestamp": 1756200276.5541887,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 32330 of 179393 compute units\","
    },
    {
      "timestamp": 1756200276.554191,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6\""
    },
    {
      "timestamp": 1756200276.5541918,
      "error": "]."
    },
    {
      "timestamp": 1756200276.5541925,
      "error": "Catch the `SendTransactionError` and call `getLogs()` on it for full details."
    },
    {
      "timestamp": 1756200276.554194,
      "error": "at Connection.sendEncodedTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8208:13)"
    },
    {
      "timestamp": 1756200276.5541952,
      "error": "at process.processTicksAndRejections (node:internal/process/task_queues:95:5)"
    },
    {
      "timestamp": 1756200276.5541956,
      "error": "at async Connection.sendRawTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8173:20)"
    },
    {
      "timestamp": 1756200276.5541966,
      "error": "at async Connection.sendTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8130:14)"
    },
    {
      "timestamp": 1756200276.5541978,
      "error": "at async AutoBuyer.executeBuy (/root/solana-sniper-bot-v2/dist/auto-buyer.js:85:31)"
    },
    {
      "timestamp": 1756200276.5541985,
      "error": "at async PumpFunBot.processJob (/root/solana-sniper-bot-v2/dist/pump-bot.js:471:24) {"
    },
    {
      "timestamp": 1756200276.5541992,
      "error": "signature: '',"
    },
    {
      "timestamp": 1756200276.5542002,
      "error": "transactionMessage: 'Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6',"
    },
    {
      "timestamp": 1756200276.5542014,
      "error": "transactionLogs: ["
    },
    {
      "timestamp": 1756200276.554202,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200276.5542028,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200276.5542035,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200276.554204,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200276.5542045,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL invoke [1]',"
    },
    {
      "timestamp": 1756200276.554205,
      "error": "'Program log: Create',"
    },
    {
      "timestamp": 1756200276.5542054,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200276.5542064,
      "error": "'Program log: Instruction: GetAccountDataSize',"
    },
    {
      "timestamp": 1756200276.5542073,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1569 of 194333 compute units',"
    },
    {
      "timestamp": 1756200276.5542078,
      "error": "'Program return: TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA pQAAAAAAAAA=',"
    },
    {
      "timestamp": 1756200276.5542083,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200276.5542085,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200276.5542092,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200276.5542097,
      "error": "'Program log: Initialize the associated token account',"
    },
    {
      "timestamp": 1756200276.5542102,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200276.554215,
      "error": "'Program log: Instruction: InitializeImmutableOwner',"
    },
    {
      "timestamp": 1756200276.5542178,
      "error": "'Program log: Please upgrade to SPL Token 2022 for immutable owner support',"
    },
    {
      "timestamp": 1756200276.5542183,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1405 of 187746 compute units',"
    },
    {
      "timestamp": 1756200276.5542188,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200276.5542192,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200276.55422,
      "error": "'Program log: Instruction: InitializeAccount3',"
    },
    {
      "timestamp": 1756200276.554221,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 4188 of 183864 compute units',"
    },
    {
      "timestamp": 1756200276.5542214,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200276.5542219,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL consumed 20307 of 199700 compute units',"
    },
    {
      "timestamp": 1756200276.5542223,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL success',"
    },
    {
      "timestamp": 1756200276.5542226,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P invoke [1]',"
    },
    {
      "timestamp": 1756200276.554223,
      "error": "'Program log: Instruction: Buy',"
    },
    {
      "timestamp": 1756200276.554224,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200276.5542247,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200276.5542252,
      "error": "'Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.',"
    },
    {
      "timestamp": 1756200276.5542262,
      "error": "'Program log: Left:',"
    },
    {
      "timestamp": 1756200276.5542266,
      "error": "'Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa',"
    },
    {
      "timestamp": 1756200276.5542269,
      "error": "'Program log: Right:',"
    },
    {
      "timestamp": 1756200276.5542278,
      "error": "'Program log: AeemnTA7eTcpd24Ltj92HNykjv6RFUZEXrfMiXe82oCh',"
    },
    {
      "timestamp": 1756200276.5542283,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 32330 of 179393 compute units',"
    },
    {
      "timestamp": 1756200276.5542285,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6'"
    },
    {
      "timestamp": 1756200276.554229,
      "error": "]"
    },
    {
      "timestamp": 1756200276.5542295,
      "error": "}"
    },
    {
      "timestamp": 1756200277.033081,
      "error": "\u26a0\ufe0f Could not extract creator for mint HUjo2ibxbgRc5Fp59wHMBLEuvamefXoc9qMGxfQrpump after 3 attempts."
    },
    {
      "timestamp": 1756200277.4453888,
      "error": "\u274c \u062e\u0637\u0627 \u062f\u0631 executeBuy: SendTransactionError: Simulation failed."
    },
    {
      "timestamp": 1756200277.4453998,
      "error": "Message: Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6."
    },
    {
      "timestamp": 1756200277.4454012,
      "error": "Logs:"
    },
    {
      "timestamp": 1756200277.4454024,
      "error": "["
    },
    {
      "timestamp": 1756200277.4454038,
      "error": "\"Program log: Instruction: Buy\","
    },
    {
      "timestamp": 1756200277.4454055,
      "error": "\"Program 11111111111111111111111111111111 invoke [2]\","
    },
    {
      "timestamp": 1756200277.4454067,
      "error": "\"Program 11111111111111111111111111111111 success\","
    },
    {
      "timestamp": 1756200277.4454076,
      "error": "\"Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.\","
    },
    {
      "timestamp": 1756200277.4454098,
      "error": "\"Program log: Left:\","
    },
    {
      "timestamp": 1756200277.4454105,
      "error": "\"Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa\","
    },
    {
      "timestamp": 1756200277.4454117,
      "error": "\"Program log: Right:\","
    },
    {
      "timestamp": 1756200277.4454122,
      "error": "\"Program log: GT2FGvAZmTVKyNAfbfgXAHsctmFDVtvdP4F42VUm1ccz\","
    },
    {
      "timestamp": 1756200277.445414,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 41330 of 170393 compute units\","
    },
    {
      "timestamp": 1756200277.4454145,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6\""
    },
    {
      "timestamp": 1756200277.4454155,
      "error": "]."
    },
    {
      "timestamp": 1756200277.4454162,
      "error": "Catch the `SendTransactionError` and call `getLogs()` on it for full details."
    },
    {
      "timestamp": 1756200277.4454212,
      "error": "at Connection.sendEncodedTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8208:13)"
    },
    {
      "timestamp": 1756200277.4454231,
      "error": "at process.processTicksAndRejections (node:internal/process/task_queues:95:5)"
    },
    {
      "timestamp": 1756200277.4454236,
      "error": "at async Connection.sendRawTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8173:20)"
    },
    {
      "timestamp": 1756200277.4454243,
      "error": "at async Connection.sendTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8130:14)"
    },
    {
      "timestamp": 1756200277.4454248,
      "error": "at async AutoBuyer.executeBuy (/root/solana-sniper-bot-v2/dist/auto-buyer.js:85:31)"
    },
    {
      "timestamp": 1756200277.4454255,
      "error": "at async PumpFunBot.processJob (/root/solana-sniper-bot-v2/dist/pump-bot.js:471:24) {"
    },
    {
      "timestamp": 1756200277.445426,
      "error": "signature: '',"
    },
    {
      "timestamp": 1756200277.4454267,
      "error": "transactionMessage: 'Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6',"
    },
    {
      "timestamp": 1756200277.4454272,
      "error": "transactionLogs: ["
    },
    {
      "timestamp": 1756200277.445428,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200277.4454281,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200277.4454288,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200277.4454296,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200277.4454303,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL invoke [1]',"
    },
    {
      "timestamp": 1756200277.4454305,
      "error": "'Program log: Create',"
    },
    {
      "timestamp": 1756200277.4454312,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200277.4454317,
      "error": "'Program log: Instruction: GetAccountDataSize',"
    },
    {
      "timestamp": 1756200277.445432,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1569 of 185333 compute units',"
    },
    {
      "timestamp": 1756200277.4454343,
      "error": "'Program return: TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA pQAAAAAAAAA=',"
    },
    {
      "timestamp": 1756200277.4454348,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200277.4454353,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200277.445436,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200277.4454365,
      "error": "'Program log: Initialize the associated token account',"
    },
    {
      "timestamp": 1756200277.445437,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200277.4454372,
      "error": "'Program log: Instruction: InitializeImmutableOwner',"
    },
    {
      "timestamp": 1756200277.4454377,
      "error": "'Program log: Please upgrade to SPL Token 2022 for immutable owner support',"
    },
    {
      "timestamp": 1756200277.445438,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1405 of 178746 compute units',"
    },
    {
      "timestamp": 1756200277.4454386,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200277.4454389,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200277.4454396,
      "error": "'Program log: Instruction: InitializeAccount3',"
    },
    {
      "timestamp": 1756200277.4454417,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 4188 of 174864 compute units',"
    },
    {
      "timestamp": 1756200277.4454422,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200277.445443,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL consumed 29307 of 199700 compute units',"
    },
    {
      "timestamp": 1756200277.4454434,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL success',"
    },
    {
      "timestamp": 1756200277.445444,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P invoke [1]',"
    },
    {
      "timestamp": 1756200277.4454446,
      "error": "'Program log: Instruction: Buy',"
    },
    {
      "timestamp": 1756200277.445445,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200277.4454453,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200277.4454463,
      "error": "'Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.',"
    },
    {
      "timestamp": 1756200277.445447,
      "error": "'Program log: Left:',"
    },
    {
      "timestamp": 1756200277.4454474,
      "error": "'Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa',"
    },
    {
      "timestamp": 1756200277.4454477,
      "error": "'Program log: Right:',"
    },
    {
      "timestamp": 1756200277.4454482,
      "error": "'Program log: GT2FGvAZmTVKyNAfbfgXAHsctmFDVtvdP4F42VUm1ccz',"
    },
    {
      "timestamp": 1756200277.4454484,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 41330 of 170393 compute units',"
    },
    {
      "timestamp": 1756200277.4454489,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6'"
    },
    {
      "timestamp": 1756200277.4454496,
      "error": "]"
    },
    {
      "timestamp": 1756200277.4454503,
      "error": "}"
    },
    {
      "timestamp": 1756200281.7291644,
      "error": "\u26a0\ufe0f Could not extract creator for mint 3ccDCjMXdwVfHQE8v87TXkRM2xK7cAbJifSWotpQpump after 3 attempts."
    },
    {
      "timestamp": 1756200282.1463554,
      "error": "\u274c \u062e\u0637\u0627 \u062f\u0631 executeBuy: SendTransactionError: Simulation failed."
    },
    {
      "timestamp": 1756200282.146368,
      "error": "Message: Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6."
    },
    {
      "timestamp": 1756200282.1463687,
      "error": "Logs:"
    },
    {
      "timestamp": 1756200282.14637,
      "error": "["
    },
    {
      "timestamp": 1756200282.1463716,
      "error": "\"Program log: Instruction: Buy\","
    },
    {
      "timestamp": 1756200282.1463733,
      "error": "\"Program 11111111111111111111111111111111 invoke [2]\","
    },
    {
      "timestamp": 1756200282.1463745,
      "error": "\"Program 11111111111111111111111111111111 success\","
    },
    {
      "timestamp": 1756200282.1463754,
      "error": "\"Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.\","
    },
    {
      "timestamp": 1756200282.146376,
      "error": "\"Program log: Left:\","
    },
    {
      "timestamp": 1756200282.1463764,
      "error": "\"Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa\","
    },
    {
      "timestamp": 1756200282.1463768,
      "error": "\"Program log: Right:\","
    },
    {
      "timestamp": 1756200282.1463773,
      "error": "\"Program log: q7bfFzWmhriNgNq2uovKEtMMp4Aidp6HMHVhL2JPa6H\","
    },
    {
      "timestamp": 1756200282.1463778,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 36830 of 179393 compute units\","
    },
    {
      "timestamp": 1756200282.1463783,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6\""
    },
    {
      "timestamp": 1756200282.1463785,
      "error": "]."
    },
    {
      "timestamp": 1756200282.146379,
      "error": "Catch the `SendTransactionError` and call `getLogs()` on it for full details."
    },
    {
      "timestamp": 1756200282.1463797,
      "error": "at Connection.sendEncodedTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8208:13)"
    },
    {
      "timestamp": 1756200282.1463814,
      "error": "at process.processTicksAndRejections (node:internal/process/task_queues:95:5)"
    },
    {
      "timestamp": 1756200282.1463819,
      "error": "at async Connection.sendRawTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8173:20)"
    },
    {
      "timestamp": 1756200282.1463823,
      "error": "at async Connection.sendTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8130:14)"
    },
    {
      "timestamp": 1756200282.1463842,
      "error": "at async AutoBuyer.executeBuy (/root/solana-sniper-bot-v2/dist/auto-buyer.js:85:31)"
    },
    {
      "timestamp": 1756200282.1463847,
      "error": "at async PumpFunBot.processJob (/root/solana-sniper-bot-v2/dist/pump-bot.js:471:24) {"
    },
    {
      "timestamp": 1756200282.1463852,
      "error": "signature: '',"
    },
    {
      "timestamp": 1756200282.1463857,
      "error": "transactionMessage: 'Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6',"
    },
    {
      "timestamp": 1756200282.1464095,
      "error": "transactionLogs: ["
    },
    {
      "timestamp": 1756200282.14641,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200282.1464102,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200282.1464107,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200282.1464112,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200282.1464143,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL invoke [1]',"
    },
    {
      "timestamp": 1756200282.1464148,
      "error": "'Program log: Create',"
    },
    {
      "timestamp": 1756200282.1464155,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200282.1464157,
      "error": "'Program log: Instruction: GetAccountDataSize',"
    },
    {
      "timestamp": 1756200282.1464162,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1569 of 194333 compute units',"
    },
    {
      "timestamp": 1756200282.1464167,
      "error": "'Program return: TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA pQAAAAAAAAA=',"
    },
    {
      "timestamp": 1756200282.146417,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200282.1464174,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200282.1464179,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200282.146418,
      "error": "'Program log: Initialize the associated token account',"
    },
    {
      "timestamp": 1756200282.1464186,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200282.146419,
      "error": "'Program log: Instruction: InitializeImmutableOwner',"
    },
    {
      "timestamp": 1756200282.1464195,
      "error": "'Program log: Please upgrade to SPL Token 2022 for immutable owner support',"
    },
    {
      "timestamp": 1756200282.1464198,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1405 of 187746 compute units',"
    },
    {
      "timestamp": 1756200282.1464202,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200282.1464207,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200282.1464212,
      "error": "'Program log: Instruction: InitializeAccount3',"
    },
    {
      "timestamp": 1756200282.1464217,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 4188 of 183864 compute units',"
    },
    {
      "timestamp": 1756200282.146422,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200282.1464248,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL consumed 20307 of 199700 compute units',"
    },
    {
      "timestamp": 1756200282.1464252,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL success',"
    },
    {
      "timestamp": 1756200282.1464255,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P invoke [1]',"
    },
    {
      "timestamp": 1756200282.1464262,
      "error": "'Program log: Instruction: Buy',"
    },
    {
      "timestamp": 1756200282.1464267,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200282.146427,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200282.1464274,
      "error": "'Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.',"
    },
    {
      "timestamp": 1756200282.1464305,
      "error": "'Program log: Left:',"
    },
    {
      "timestamp": 1756200282.146431,
      "error": "'Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa',"
    },
    {
      "timestamp": 1756200282.1464314,
      "error": "'Program log: Right:',"
    },
    {
      "timestamp": 1756200282.1464317,
      "error": "'Program log: q7bfFzWmhriNgNq2uovKEtMMp4Aidp6HMHVhL2JPa6H',"
    },
    {
      "timestamp": 1756200282.146439,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 36830 of 179393 compute units',"
    },
    {
      "timestamp": 1756200282.14644,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6'"
    },
    {
      "timestamp": 1756200282.1464403,
      "error": "]"
    },
    {
      "timestamp": 1756200282.146441,
      "error": "}"
    },
    {
      "timestamp": 1756200282.6938434,
      "error": "\u26a0\ufe0f Could not extract creator for mint J7fGFisrkQF9y3xkKNQm3gVGvZA3x8FqcEgysnWcpump after 3 attempts."
    },
    {
      "timestamp": 1756200283.1190336,
      "error": "\u274c \u062e\u0637\u0627 \u062f\u0631 executeBuy: SendTransactionError: Simulation failed."
    },
    {
      "timestamp": 1756200283.1190453,
      "error": "Message: Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6."
    },
    {
      "timestamp": 1756200283.1190464,
      "error": "Logs:"
    },
    {
      "timestamp": 1756200283.1190474,
      "error": "["
    },
    {
      "timestamp": 1756200283.1190486,
      "error": "\"Program log: Instruction: Buy\","
    },
    {
      "timestamp": 1756200283.1190503,
      "error": "\"Program 11111111111111111111111111111111 invoke [2]\","
    },
    {
      "timestamp": 1756200283.1190517,
      "error": "\"Program 11111111111111111111111111111111 success\","
    },
    {
      "timestamp": 1756200283.1190534,
      "error": "\"Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.\","
    },
    {
      "timestamp": 1756200283.1190562,
      "error": "\"Program log: Left:\","
    },
    {
      "timestamp": 1756200283.1190567,
      "error": "\"Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa\","
    },
    {
      "timestamp": 1756200283.1190572,
      "error": "\"Program log: Right:\","
    },
    {
      "timestamp": 1756200283.1190577,
      "error": "\"Program log: BHjAyr3CPjKTkMAAc3VWGQB5cMPquPyGWhxcUU5QM5hk\","
    },
    {
      "timestamp": 1756200283.1190581,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 33830 of 174893 compute units\","
    },
    {
      "timestamp": 1756200283.1190586,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6\""
    },
    {
      "timestamp": 1756200283.1190588,
      "error": "]."
    },
    {
      "timestamp": 1756200283.1190596,
      "error": "Catch the `SendTransactionError` and call `getLogs()` on it for full details."
    },
    {
      "timestamp": 1756200283.1190794,
      "error": "at Connection.sendEncodedTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8208:13)"
    },
    {
      "timestamp": 1756200283.1190803,
      "error": "at process.processTicksAndRejections (node:internal/process/task_queues:95:5)"
    },
    {
      "timestamp": 1756200283.1190808,
      "error": "at async Connection.sendRawTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8173:20)"
    },
    {
      "timestamp": 1756200283.1190815,
      "error": "at async Connection.sendTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8130:14)"
    },
    {
      "timestamp": 1756200283.119082,
      "error": "at async AutoBuyer.executeBuy (/root/solana-sniper-bot-v2/dist/auto-buyer.js:85:31)"
    },
    {
      "timestamp": 1756200283.1190867,
      "error": "at async PumpFunBot.processJob (/root/solana-sniper-bot-v2/dist/pump-bot.js:471:24) {"
    },
    {
      "timestamp": 1756200283.1190894,
      "error": "signature: '',"
    },
    {
      "timestamp": 1756200283.11909,
      "error": "transactionMessage: 'Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6',"
    },
    {
      "timestamp": 1756200283.1190903,
      "error": "transactionLogs: ["
    },
    {
      "timestamp": 1756200283.119091,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200283.1190915,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200283.119092,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200283.1190922,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200283.1190927,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL invoke [1]',"
    },
    {
      "timestamp": 1756200283.1190932,
      "error": "'Program log: Create',"
    },
    {
      "timestamp": 1756200283.1190934,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200283.1190941,
      "error": "'Program log: Instruction: GetAccountDataSize',"
    },
    {
      "timestamp": 1756200283.1190944,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1569 of 189833 compute units',"
    },
    {
      "timestamp": 1756200283.1190948,
      "error": "'Program return: TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA pQAAAAAAAAA=',"
    },
    {
      "timestamp": 1756200283.119095,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200283.1190956,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200283.119096,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200283.1190963,
      "error": "'Program log: Initialize the associated token account',"
    },
    {
      "timestamp": 1756200283.1190968,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200283.1190972,
      "error": "'Program log: Instruction: InitializeImmutableOwner',"
    },
    {
      "timestamp": 1756200283.119098,
      "error": "'Program log: Please upgrade to SPL Token 2022 for immutable owner support',"
    },
    {
      "timestamp": 1756200283.1190984,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1405 of 183246 compute units',"
    },
    {
      "timestamp": 1756200283.1190987,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200283.1190991,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200283.1190994,
      "error": "'Program log: Instruction: InitializeAccount3',"
    },
    {
      "timestamp": 1756200283.1190999,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 4188 of 179364 compute units',"
    },
    {
      "timestamp": 1756200283.1191003,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200283.119103,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL consumed 24807 of 199700 compute units',"
    },
    {
      "timestamp": 1756200283.1191034,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL success',"
    },
    {
      "timestamp": 1756200283.1191037,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P invoke [1]',"
    },
    {
      "timestamp": 1756200283.1191041,
      "error": "'Program log: Instruction: Buy',"
    },
    {
      "timestamp": 1756200283.1191068,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200283.1191072,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200283.1191084,
      "error": "'Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.',"
    },
    {
      "timestamp": 1756200283.1191092,
      "error": "'Program log: Left:',"
    },
    {
      "timestamp": 1756200283.1191094,
      "error": "'Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa',"
    },
    {
      "timestamp": 1756200283.1191096,
      "error": "'Program log: Right:',"
    },
    {
      "timestamp": 1756200283.11911,
      "error": "'Program log: BHjAyr3CPjKTkMAAc3VWGQB5cMPquPyGWhxcUU5QM5hk',"
    },
    {
      "timestamp": 1756200283.1191106,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 33830 of 174893 compute units',"
    },
    {
      "timestamp": 1756200283.1191108,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6'"
    },
    {
      "timestamp": 1756200283.1191115,
      "error": "]"
    },
    {
      "timestamp": 1756200283.119112,
      "error": "}"
    },
    {
      "timestamp": 1756200283.3844695,
      "error": "\u26a0\ufe0f Could not extract creator for mint AykwFdznx8a5o9Mz1oMfjhsBQfybcrN7NP1x7PySpump after 3 attempts."
    },
    {
      "timestamp": 1756200283.8004718,
      "error": "\u274c \u062e\u0637\u0627 \u062f\u0631 executeBuy: SendTransactionError: Simulation failed."
    },
    {
      "timestamp": 1756200283.8004832,
      "error": "Message: Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6."
    },
    {
      "timestamp": 1756200283.8004844,
      "error": "Logs:"
    },
    {
      "timestamp": 1756200283.8004854,
      "error": "["
    },
    {
      "timestamp": 1756200283.8004866,
      "error": "\"Program log: Instruction: Buy\","
    },
    {
      "timestamp": 1756200283.8004882,
      "error": "\"Program 11111111111111111111111111111111 invoke [2]\","
    },
    {
      "timestamp": 1756200283.8004894,
      "error": "\"Program 11111111111111111111111111111111 success\","
    },
    {
      "timestamp": 1756200283.8004909,
      "error": "\"Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.\","
    },
    {
      "timestamp": 1756200283.8004916,
      "error": "\"Program log: Left:\","
    },
    {
      "timestamp": 1756200283.800492,
      "error": "\"Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa\","
    },
    {
      "timestamp": 1756200283.8004928,
      "error": "\"Program log: Right:\","
    },
    {
      "timestamp": 1756200283.800493,
      "error": "\"Program log: C3mFYged54wqTETwXZSDtDdUg3rv25LAqbn1ZPV3DxWU\","
    },
    {
      "timestamp": 1756200283.8004954,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 35330 of 179393 compute units\","
    },
    {
      "timestamp": 1756200283.800496,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6\""
    },
    {
      "timestamp": 1756200283.8004966,
      "error": "]."
    },
    {
      "timestamp": 1756200283.8004968,
      "error": "Catch the `SendTransactionError` and call `getLogs()` on it for full details."
    },
    {
      "timestamp": 1756200283.800498,
      "error": "at Connection.sendEncodedTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8208:13)"
    },
    {
      "timestamp": 1756200283.8004987,
      "error": "at process.processTicksAndRejections (node:internal/process/task_queues:95:5)"
    },
    {
      "timestamp": 1756200283.800505,
      "error": "at async Connection.sendRawTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8173:20)"
    },
    {
      "timestamp": 1756200283.8005054,
      "error": "at async Connection.sendTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8130:14)"
    },
    {
      "timestamp": 1756200283.800506,
      "error": "at async AutoBuyer.executeBuy (/root/solana-sniper-bot-v2/dist/auto-buyer.js:85:31)"
    },
    {
      "timestamp": 1756200283.8005064,
      "error": "at async PumpFunBot.processJob (/root/solana-sniper-bot-v2/dist/pump-bot.js:471:24) {"
    },
    {
      "timestamp": 1756200283.8005068,
      "error": "signature: '',"
    },
    {
      "timestamp": 1756200283.8005073,
      "error": "transactionMessage: 'Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6',"
    },
    {
      "timestamp": 1756200283.800508,
      "error": "transactionLogs: ["
    },
    {
      "timestamp": 1756200283.8005083,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200283.800509,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200283.8005095,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200283.8005097,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200283.8005102,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL invoke [1]',"
    },
    {
      "timestamp": 1756200283.8005106,
      "error": "'Program log: Create',"
    },
    {
      "timestamp": 1756200283.800511,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200283.8005116,
      "error": "'Program log: Instruction: GetAccountDataSize',"
    },
    {
      "timestamp": 1756200283.800512,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1569 of 194333 compute units',"
    },
    {
      "timestamp": 1756200283.8005126,
      "error": "'Program return: TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA pQAAAAAAAAA=',"
    },
    {
      "timestamp": 1756200283.8005128,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200283.8005133,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200283.8005137,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200283.8005142,
      "error": "'Program log: Initialize the associated token account',"
    },
    {
      "timestamp": 1756200283.8005145,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200283.8005152,
      "error": "'Program log: Instruction: InitializeImmutableOwner',"
    },
    {
      "timestamp": 1756200283.8005192,
      "error": "'Program log: Please upgrade to SPL Token 2022 for immutable owner support',"
    },
    {
      "timestamp": 1756200283.8005195,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1405 of 187746 compute units',"
    },
    {
      "timestamp": 1756200283.80052,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200283.8005202,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200283.8005207,
      "error": "'Program log: Instruction: InitializeAccount3',"
    },
    {
      "timestamp": 1756200283.8005319,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 4188 of 183864 compute units',"
    },
    {
      "timestamp": 1756200283.8005328,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200283.800533,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL consumed 20307 of 199700 compute units',"
    },
    {
      "timestamp": 1756200283.8005335,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL success',"
    },
    {
      "timestamp": 1756200283.800534,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P invoke [1]',"
    },
    {
      "timestamp": 1756200283.8005345,
      "error": "'Program log: Instruction: Buy',"
    },
    {
      "timestamp": 1756200283.8005352,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200283.8005383,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200283.8005388,
      "error": "'Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.',"
    },
    {
      "timestamp": 1756200283.8005395,
      "error": "'Program log: Left:',"
    },
    {
      "timestamp": 1756200283.8005397,
      "error": "'Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa',"
    },
    {
      "timestamp": 1756200283.8005402,
      "error": "'Program log: Right:',"
    },
    {
      "timestamp": 1756200283.8005404,
      "error": "'Program log: C3mFYged54wqTETwXZSDtDdUg3rv25LAqbn1ZPV3DxWU',"
    },
    {
      "timestamp": 1756200283.800541,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 35330 of 179393 compute units',"
    },
    {
      "timestamp": 1756200283.8005412,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6'"
    },
    {
      "timestamp": 1756200283.8005416,
      "error": "]"
    },
    {
      "timestamp": 1756200283.800542,
      "error": "}"
    },
    {
      "timestamp": 1756200284.2514815,
      "error": "\u26a0\ufe0f Could not extract creator for mint 2sUbohuvq2JgCCnQrhvB9VSL8sgEUQrxtFX6D1xNpump after 3 attempts."
    },
    {
      "timestamp": 1756200284.681654,
      "error": "\u274c \u062e\u0637\u0627 \u062f\u0631 executeBuy: SendTransactionError: Simulation failed."
    },
    {
      "timestamp": 1756200284.6816654,
      "error": "Message: Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6."
    },
    {
      "timestamp": 1756200284.6816666,
      "error": "Logs:"
    },
    {
      "timestamp": 1756200284.6816676,
      "error": "["
    },
    {
      "timestamp": 1756200284.6816688,
      "error": "\"Program log: Instruction: Buy\","
    },
    {
      "timestamp": 1756200284.6816704,
      "error": "\"Program 11111111111111111111111111111111 invoke [2]\","
    },
    {
      "timestamp": 1756200284.6816714,
      "error": "\"Program 11111111111111111111111111111111 success\","
    },
    {
      "timestamp": 1756200284.6816728,
      "error": "\"Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.\","
    },
    {
      "timestamp": 1756200284.6816733,
      "error": "\"Program log: Left:\","
    },
    {
      "timestamp": 1756200284.6816738,
      "error": "\"Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa\","
    },
    {
      "timestamp": 1756200284.6816742,
      "error": "\"Program log: Right:\","
    },
    {
      "timestamp": 1756200284.6816745,
      "error": "\"Program log: 27cUfz9sdBfM1TNnP6qbjtSRzB9tEfgiVBmG9KvXReee\","
    },
    {
      "timestamp": 1756200284.6816752,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 45830 of 174893 compute units\","
    },
    {
      "timestamp": 1756200284.6816878,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6\""
    },
    {
      "timestamp": 1756200284.6816883,
      "error": "]."
    },
    {
      "timestamp": 1756200284.6816888,
      "error": "Catch the `SendTransactionError` and call `getLogs()` on it for full details."
    },
    {
      "timestamp": 1756200284.681692,
      "error": "at Connection.sendEncodedTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8208:13)"
    },
    {
      "timestamp": 1756200284.6816928,
      "error": "at process.processTicksAndRejections (node:internal/process/task_queues:95:5)"
    },
    {
      "timestamp": 1756200284.6816936,
      "error": "at async Connection.sendRawTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8173:20)"
    },
    {
      "timestamp": 1756200284.6816943,
      "error": "at async Connection.sendTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8130:14)"
    },
    {
      "timestamp": 1756200284.6816947,
      "error": "at async AutoBuyer.executeBuy (/root/solana-sniper-bot-v2/dist/auto-buyer.js:85:31)"
    },
    {
      "timestamp": 1756200284.681695,
      "error": "at async PumpFunBot.processJob (/root/solana-sniper-bot-v2/dist/pump-bot.js:471:24) {"
    },
    {
      "timestamp": 1756200284.6816955,
      "error": "signature: '',"
    },
    {
      "timestamp": 1756200284.681696,
      "error": "transactionMessage: 'Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6',"
    },
    {
      "timestamp": 1756200284.6816962,
      "error": "transactionLogs: ["
    },
    {
      "timestamp": 1756200284.6816967,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200284.6816974,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200284.6816978,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200284.6816983,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200284.6816988,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL invoke [1]',"
    },
    {
      "timestamp": 1756200284.681699,
      "error": "'Program log: Create',"
    },
    {
      "timestamp": 1756200284.6816995,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200284.6817012,
      "error": "'Program log: Instruction: GetAccountDataSize',"
    },
    {
      "timestamp": 1756200284.6817043,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1569 of 189833 compute units',"
    },
    {
      "timestamp": 1756200284.6817048,
      "error": "'Program return: TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA pQAAAAAAAAA=',"
    },
    {
      "timestamp": 1756200284.681705,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200284.6817055,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200284.681706,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200284.6817064,
      "error": "'Program log: Initialize the associated token account',"
    },
    {
      "timestamp": 1756200284.6817067,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200284.681709,
      "error": "'Program log: Instruction: InitializeImmutableOwner',"
    },
    {
      "timestamp": 1756200284.6817095,
      "error": "'Program log: Please upgrade to SPL Token 2022 for immutable owner support',"
    },
    {
      "timestamp": 1756200284.68171,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1405 of 183246 compute units',"
    },
    {
      "timestamp": 1756200284.6817105,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200284.6817112,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200284.6817114,
      "error": "'Program log: Instruction: InitializeAccount3',"
    },
    {
      "timestamp": 1756200284.681712,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 4188 of 179364 compute units',"
    },
    {
      "timestamp": 1756200284.6817124,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200284.6817129,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL consumed 24807 of 199700 compute units',"
    },
    {
      "timestamp": 1756200284.681713,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL success',"
    },
    {
      "timestamp": 1756200284.6817138,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P invoke [1]',"
    },
    {
      "timestamp": 1756200284.681714,
      "error": "'Program log: Instruction: Buy',"
    },
    {
      "timestamp": 1756200284.6817148,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200284.6817153,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200284.6817157,
      "error": "'Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.',"
    },
    {
      "timestamp": 1756200284.6817162,
      "error": "'Program log: Left:',"
    },
    {
      "timestamp": 1756200284.6817167,
      "error": "'Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa',"
    },
    {
      "timestamp": 1756200284.681717,
      "error": "'Program log: Right:',"
    },
    {
      "timestamp": 1756200284.6817174,
      "error": "'Program log: 27cUfz9sdBfM1TNnP6qbjtSRzB9tEfgiVBmG9KvXReee',"
    },
    {
      "timestamp": 1756200284.6817179,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 45830 of 174893 compute units',"
    },
    {
      "timestamp": 1756200284.6817183,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6'"
    },
    {
      "timestamp": 1756200284.6817186,
      "error": "]"
    },
    {
      "timestamp": 1756200284.6817193,
      "error": "}"
    },
    {
      "timestamp": 1756200285.1300483,
      "error": "\u26a0\ufe0f Could not extract creator for mint FnvHbVmBRLZc8TJSdRvbhMQDg9rULc2HHw5UvDfSpump after 3 attempts."
    },
    {
      "timestamp": 1756200285.5450535,
      "error": "\u274c \u062e\u0637\u0627 \u062f\u0631 executeBuy: SendTransactionError: Simulation failed."
    },
    {
      "timestamp": 1756200285.5450652,
      "error": "Message: Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6."
    },
    {
      "timestamp": 1756200285.5450666,
      "error": "Logs:"
    },
    {
      "timestamp": 1756200285.5450673,
      "error": "["
    },
    {
      "timestamp": 1756200285.5450685,
      "error": "\"Program log: Instruction: Buy\","
    },
    {
      "timestamp": 1756200285.5450702,
      "error": "\"Program 11111111111111111111111111111111 invoke [2]\","
    },
    {
      "timestamp": 1756200285.5450797,
      "error": "\"Program 11111111111111111111111111111111 success\","
    },
    {
      "timestamp": 1756200285.5450833,
      "error": "\"Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.\","
    },
    {
      "timestamp": 1756200285.5450842,
      "error": "\"Program log: Left:\","
    },
    {
      "timestamp": 1756200285.5450845,
      "error": "\"Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa\","
    },
    {
      "timestamp": 1756200285.545085,
      "error": "\"Program log: Right:\","
    },
    {
      "timestamp": 1756200285.5450854,
      "error": "\"Program log: 4WRWwYAabBTYFsPhayEmjpTPcCK7qbrVTWMdMR5RkBm2\","
    },
    {
      "timestamp": 1756200285.545086,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 33830 of 177893 compute units\","
    },
    {
      "timestamp": 1756200285.5450864,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6\""
    },
    {
      "timestamp": 1756200285.5450869,
      "error": "]."
    },
    {
      "timestamp": 1756200285.5450873,
      "error": "Catch the `SendTransactionError` and call `getLogs()` on it for full details."
    },
    {
      "timestamp": 1756200285.5450902,
      "error": "at Connection.sendEncodedTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8208:13)"
    },
    {
      "timestamp": 1756200285.5450914,
      "error": "at process.processTicksAndRejections (node:internal/process/task_queues:95:5)"
    },
    {
      "timestamp": 1756200285.5450919,
      "error": "at async Connection.sendRawTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8173:20)"
    },
    {
      "timestamp": 1756200285.5450926,
      "error": "at async Connection.sendTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8130:14)"
    },
    {
      "timestamp": 1756200285.5450928,
      "error": "at async AutoBuyer.executeBuy (/root/solana-sniper-bot-v2/dist/auto-buyer.js:85:31)"
    },
    {
      "timestamp": 1756200285.5450933,
      "error": "at async PumpFunBot.processJob (/root/solana-sniper-bot-v2/dist/pump-bot.js:471:24) {"
    },
    {
      "timestamp": 1756200285.5450935,
      "error": "signature: '',"
    },
    {
      "timestamp": 1756200285.5450945,
      "error": "transactionMessage: 'Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6',"
    },
    {
      "timestamp": 1756200285.5450947,
      "error": "transactionLogs: ["
    },
    {
      "timestamp": 1756200285.5450952,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200285.5450954,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200285.545098,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200285.5450985,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200285.5450988,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL invoke [1]',"
    },
    {
      "timestamp": 1756200285.5450993,
      "error": "'Program log: Create',"
    },
    {
      "timestamp": 1756200285.5450997,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200285.5451,
      "error": "'Program log: Instruction: GetAccountDataSize',"
    },
    {
      "timestamp": 1756200285.5451005,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1569 of 192833 compute units',"
    },
    {
      "timestamp": 1756200285.5451038,
      "error": "'Program return: TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA pQAAAAAAAAA=',"
    },
    {
      "timestamp": 1756200285.5451043,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200285.5451047,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200285.5451052,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200285.5451057,
      "error": "'Program log: Initialize the associated token account',"
    },
    {
      "timestamp": 1756200285.545106,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200285.5451064,
      "error": "'Program log: Instruction: InitializeImmutableOwner',"
    },
    {
      "timestamp": 1756200285.5451066,
      "error": "'Program log: Please upgrade to SPL Token 2022 for immutable owner support',"
    },
    {
      "timestamp": 1756200285.5451071,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1405 of 186246 compute units',"
    },
    {
      "timestamp": 1756200285.5451097,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200285.54511,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200285.5451105,
      "error": "'Program log: Instruction: InitializeAccount3',"
    },
    {
      "timestamp": 1756200285.5451107,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 4188 of 182364 compute units',"
    },
    {
      "timestamp": 1756200285.5451112,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200285.545112,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL consumed 21807 of 199700 compute units',"
    },
    {
      "timestamp": 1756200285.5451121,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL success',"
    },
    {
      "timestamp": 1756200285.5451126,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P invoke [1]',"
    },
    {
      "timestamp": 1756200285.5451128,
      "error": "'Program log: Instruction: Buy',"
    },
    {
      "timestamp": 1756200285.5451136,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200285.5451138,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200285.5451143,
      "error": "'Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.',"
    },
    {
      "timestamp": 1756200285.545115,
      "error": "'Program log: Left:',"
    },
    {
      "timestamp": 1756200285.5451155,
      "error": "'Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa',"
    },
    {
      "timestamp": 1756200285.5451157,
      "error": "'Program log: Right:',"
    },
    {
      "timestamp": 1756200285.5451162,
      "error": "'Program log: 4WRWwYAabBTYFsPhayEmjpTPcCK7qbrVTWMdMR5RkBm2',"
    },
    {
      "timestamp": 1756200285.5451164,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 33830 of 177893 compute units',"
    },
    {
      "timestamp": 1756200285.545117,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6'"
    },
    {
      "timestamp": 1756200285.5451174,
      "error": "]"
    },
    {
      "timestamp": 1756200285.5451179,
      "error": "}"
    },
    {
      "timestamp": 1756200287.3921628,
      "error": "\u26a0\ufe0f Could not extract creator for mint Aj2mmvc7FZcNiSWCVoUwVdovJ3vcm8Gst1uUqFPipump after 3 attempts."
    },
    {
      "timestamp": 1756200287.806113,
      "error": "\u274c \u062e\u0637\u0627 \u062f\u0631 executeBuy: SendTransactionError: Simulation failed."
    },
    {
      "timestamp": 1756200287.8061264,
      "error": "Message: Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6."
    },
    {
      "timestamp": 1756200287.8061273,
      "error": "Logs:"
    },
    {
      "timestamp": 1756200287.8061285,
      "error": "["
    },
    {
      "timestamp": 1756200287.8061297,
      "error": "\"Program log: Instruction: Buy\","
    },
    {
      "timestamp": 1756200287.806131,
      "error": "\"Program 11111111111111111111111111111111 invoke [2]\","
    },
    {
      "timestamp": 1756200287.8061323,
      "error": "\"Program 11111111111111111111111111111111 success\","
    },
    {
      "timestamp": 1756200287.8061333,
      "error": "\"Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.\","
    },
    {
      "timestamp": 1756200287.806135,
      "error": "\"Program log: Left:\","
    },
    {
      "timestamp": 1756200287.8061357,
      "error": "\"Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa\","
    },
    {
      "timestamp": 1756200287.8061435,
      "error": "\"Program log: Right:\","
    },
    {
      "timestamp": 1756200287.806144,
      "error": "\"Program log: AAzFY7B6jrWJdadfNBLhF67wx5HvK2584LCdLqKJ3Qf\","
    },
    {
      "timestamp": 1756200287.8061445,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 33830 of 179393 compute units\","
    },
    {
      "timestamp": 1756200287.806145,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6\""
    },
    {
      "timestamp": 1756200287.8061452,
      "error": "]."
    },
    {
      "timestamp": 1756200287.806146,
      "error": "Catch the `SendTransactionError` and call `getLogs()` on it for full details."
    },
    {
      "timestamp": 1756200287.8061497,
      "error": "at Connection.sendEncodedTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8208:13)"
    },
    {
      "timestamp": 1756200287.8061507,
      "error": "at process.processTicksAndRejections (node:internal/process/task_queues:95:5)"
    },
    {
      "timestamp": 1756200287.8061512,
      "error": "at async Connection.sendRawTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8173:20)"
    },
    {
      "timestamp": 1756200287.8061519,
      "error": "at async Connection.sendTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8130:14)"
    },
    {
      "timestamp": 1756200287.8061523,
      "error": "at async AutoBuyer.executeBuy (/root/solana-sniper-bot-v2/dist/auto-buyer.js:85:31)"
    },
    {
      "timestamp": 1756200287.806153,
      "error": "at async PumpFunBot.processJob (/root/solana-sniper-bot-v2/dist/pump-bot.js:471:24) {"
    },
    {
      "timestamp": 1756200287.806156,
      "error": "signature: '',"
    },
    {
      "timestamp": 1756200287.8061566,
      "error": "transactionMessage: 'Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6',"
    },
    {
      "timestamp": 1756200287.806157,
      "error": "transactionLogs: ["
    },
    {
      "timestamp": 1756200287.8061574,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200287.8061578,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200287.8061583,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200287.806161,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200287.8061612,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL invoke [1]',"
    },
    {
      "timestamp": 1756200287.8061616,
      "error": "'Program log: Create',"
    },
    {
      "timestamp": 1756200287.8061619,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200287.8061624,
      "error": "'Program log: Instruction: GetAccountDataSize',"
    },
    {
      "timestamp": 1756200287.8061628,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1569 of 194333 compute units',"
    },
    {
      "timestamp": 1756200287.8061633,
      "error": "'Program return: TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA pQAAAAAAAAA=',"
    },
    {
      "timestamp": 1756200287.8061638,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200287.806164,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200287.8061645,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200287.8061647,
      "error": "'Program log: Initialize the associated token account',"
    },
    {
      "timestamp": 1756200287.8061652,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200287.8061655,
      "error": "'Program log: Instruction: InitializeImmutableOwner',"
    },
    {
      "timestamp": 1756200287.806166,
      "error": "'Program log: Please upgrade to SPL Token 2022 for immutable owner support',"
    },
    {
      "timestamp": 1756200287.8061662,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1405 of 187746 compute units',"
    },
    {
      "timestamp": 1756200287.806167,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200287.806282,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200287.8062828,
      "error": "'Program log: Instruction: InitializeAccount3',"
    },
    {
      "timestamp": 1756200287.8062832,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 4188 of 183864 compute units',"
    },
    {
      "timestamp": 1756200287.8062835,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200287.806284,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL consumed 20307 of 199700 compute units',"
    },
    {
      "timestamp": 1756200287.8062844,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL success',"
    },
    {
      "timestamp": 1756200287.806285,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P invoke [1]',"
    },
    {
      "timestamp": 1756200287.8062854,
      "error": "'Program log: Instruction: Buy',"
    },
    {
      "timestamp": 1756200287.8062859,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200287.8062866,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200287.806287,
      "error": "'Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.',"
    },
    {
      "timestamp": 1756200287.8062873,
      "error": "'Program log: Left:',"
    },
    {
      "timestamp": 1756200287.8062878,
      "error": "'Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa',"
    },
    {
      "timestamp": 1756200287.8062882,
      "error": "'Program log: Right:',"
    },
    {
      "timestamp": 1756200287.8062887,
      "error": "'Program log: AAzFY7B6jrWJdadfNBLhF67wx5HvK2584LCdLqKJ3Qf',"
    },
    {
      "timestamp": 1756200287.8062937,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 33830 of 179393 compute units',"
    },
    {
      "timestamp": 1756200287.806294,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6'"
    },
    {
      "timestamp": 1756200287.8062944,
      "error": "]"
    },
    {
      "timestamp": 1756200287.8062952,
      "error": "}"
    },
    {
      "timestamp": 1756200289.5601633,
      "error": "\u26a0\ufe0f Could not extract creator for mint 7LQgbjpeYMSLZC398cCzN47m5ddFkHCV37nziZDn96k9 after 3 attempts."
    },
    {
      "timestamp": 1756200289.976594,
      "error": "\u274c \u062e\u0637\u0627 \u062f\u0631 executeBuy: SendTransactionError: Simulation failed."
    },
    {
      "timestamp": 1756200289.9766061,
      "error": "Message: Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6."
    },
    {
      "timestamp": 1756200289.9766076,
      "error": "Logs:"
    },
    {
      "timestamp": 1756200289.9766088,
      "error": "["
    },
    {
      "timestamp": 1756200289.97661,
      "error": "\"Program log: Instruction: Buy\","
    },
    {
      "timestamp": 1756200289.9766114,
      "error": "\"Program 11111111111111111111111111111111 invoke [2]\","
    },
    {
      "timestamp": 1756200289.9766126,
      "error": "\"Program 11111111111111111111111111111111 success\","
    },
    {
      "timestamp": 1756200289.9766147,
      "error": "\"Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.\","
    },
    {
      "timestamp": 1756200289.9766166,
      "error": "\"Program log: Left:\","
    },
    {
      "timestamp": 1756200289.976617,
      "error": "\"Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa\","
    },
    {
      "timestamp": 1756200289.976618,
      "error": "\"Program log: Right:\","
    },
    {
      "timestamp": 1756200289.9766185,
      "error": "\"Program log: Ak3Tmw31gZj3oYE5Dm9PZuFofTZBWd2injeDHJo5geG9\","
    },
    {
      "timestamp": 1756200289.976619,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 35330 of 164393 compute units\","
    },
    {
      "timestamp": 1756200289.9766197,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6\""
    },
    {
      "timestamp": 1756200289.9766202,
      "error": "]."
    },
    {
      "timestamp": 1756200289.9766212,
      "error": "Catch the `SendTransactionError` and call `getLogs()` on it for full details."
    },
    {
      "timestamp": 1756200289.976622,
      "error": "at Connection.sendEncodedTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8208:13)"
    },
    {
      "timestamp": 1756200289.9766235,
      "error": "at process.processTicksAndRejections (node:internal/process/task_queues:95:5)"
    },
    {
      "timestamp": 1756200289.9766245,
      "error": "at async Connection.sendRawTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8173:20)"
    },
    {
      "timestamp": 1756200289.9766417,
      "error": "at async Connection.sendTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8130:14)"
    },
    {
      "timestamp": 1756200289.9766424,
      "error": "at async AutoBuyer.executeBuy (/root/solana-sniper-bot-v2/dist/auto-buyer.js:85:31)"
    },
    {
      "timestamp": 1756200289.976643,
      "error": "at async PumpFunBot.processJob (/root/solana-sniper-bot-v2/dist/pump-bot.js:471:24) {"
    },
    {
      "timestamp": 1756200289.9766438,
      "error": "signature: '',"
    },
    {
      "timestamp": 1756200289.9766476,
      "error": "transactionMessage: 'Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6',"
    },
    {
      "timestamp": 1756200289.9766483,
      "error": "transactionLogs: ["
    },
    {
      "timestamp": 1756200289.976649,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200289.9766495,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200289.9766498,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200289.9766526,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200289.9766529,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL invoke [1]',"
    },
    {
      "timestamp": 1756200289.9766533,
      "error": "'Program log: Create',"
    },
    {
      "timestamp": 1756200289.9766536,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200289.976654,
      "error": "'Program log: Instruction: GetAccountDataSize',"
    },
    {
      "timestamp": 1756200289.9766545,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1569 of 179333 compute units',"
    },
    {
      "timestamp": 1756200289.976655,
      "error": "'Program return: TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA pQAAAAAAAAA=',"
    },
    {
      "timestamp": 1756200289.9766552,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200289.976656,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200289.9766564,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200289.976657,
      "error": "'Program log: Initialize the associated token account',"
    },
    {
      "timestamp": 1756200289.9766572,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200289.9766576,
      "error": "'Program log: Instruction: InitializeImmutableOwner',"
    },
    {
      "timestamp": 1756200289.976658,
      "error": "'Program log: Please upgrade to SPL Token 2022 for immutable owner support',"
    },
    {
      "timestamp": 1756200289.9766583,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1405 of 172746 compute units',"
    },
    {
      "timestamp": 1756200289.976659,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200289.9766595,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200289.9766598,
      "error": "'Program log: Instruction: InitializeAccount3',"
    },
    {
      "timestamp": 1756200289.9766603,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 4188 of 168864 compute units',"
    },
    {
      "timestamp": 1756200289.9766607,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200289.9766612,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL consumed 35307 of 199700 compute units',"
    },
    {
      "timestamp": 1756200289.9766617,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL success',"
    },
    {
      "timestamp": 1756200289.976662,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P invoke [1]',"
    },
    {
      "timestamp": 1756200289.9766626,
      "error": "'Program log: Instruction: Buy',"
    },
    {
      "timestamp": 1756200289.9766653,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200289.976666,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200289.9766665,
      "error": "'Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.',"
    },
    {
      "timestamp": 1756200289.9766667,
      "error": "'Program log: Left:',"
    },
    {
      "timestamp": 1756200289.9766672,
      "error": "'Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa',"
    },
    {
      "timestamp": 1756200289.9766674,
      "error": "'Program log: Right:',"
    },
    {
      "timestamp": 1756200289.976668,
      "error": "'Program log: Ak3Tmw31gZj3oYE5Dm9PZuFofTZBWd2injeDHJo5geG9',"
    },
    {
      "timestamp": 1756200289.9766681,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 35330 of 164393 compute units',"
    },
    {
      "timestamp": 1756200289.9766686,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6'"
    },
    {
      "timestamp": 1756200289.976669,
      "error": "]"
    },
    {
      "timestamp": 1756200289.9766698,
      "error": "}"
    },
    {
      "timestamp": 1756200293.0940912,
      "error": "\u26a0\ufe0f Could not extract creator for mint AqEvkSRQwD6MJ6W1UZZonBVyeBRJoARarVrHP3xCpump after 3 attempts."
    },
    {
      "timestamp": 1756200293.6874053,
      "error": "\u274c \u062e\u0637\u0627 \u062f\u0631 executeBuy: SendTransactionError: Simulation failed."
    },
    {
      "timestamp": 1756200293.6874146,
      "error": "Message: Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6."
    },
    {
      "timestamp": 1756200293.6874166,
      "error": "Logs:"
    },
    {
      "timestamp": 1756200293.6874177,
      "error": "["
    },
    {
      "timestamp": 1756200293.68742,
      "error": "\"Program log: Instruction: Buy\","
    },
    {
      "timestamp": 1756200293.6874213,
      "error": "\"Program 11111111111111111111111111111111 invoke [2]\","
    },
    {
      "timestamp": 1756200293.6874228,
      "error": "\"Program 11111111111111111111111111111111 success\","
    },
    {
      "timestamp": 1756200293.6874247,
      "error": "\"Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.\","
    },
    {
      "timestamp": 1756200293.6874259,
      "error": "\"Program log: Left:\","
    },
    {
      "timestamp": 1756200293.687426,
      "error": "\"Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa\","
    },
    {
      "timestamp": 1756200293.6874266,
      "error": "\"Program log: Right:\","
    },
    {
      "timestamp": 1756200293.687427,
      "error": "\"Program log: 3tqbkY2vivCMpyeLL4QSdNGnPLkVUkjtqiBVpmJmn5pX\","
    },
    {
      "timestamp": 1756200293.6874273,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 36830 of 179393 compute units\","
    },
    {
      "timestamp": 1756200293.6874278,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6\""
    },
    {
      "timestamp": 1756200293.6874282,
      "error": "]."
    },
    {
      "timestamp": 1756200293.687429,
      "error": "Catch the `SendTransactionError` and call `getLogs()` on it for full details."
    },
    {
      "timestamp": 1756200293.6874506,
      "error": "at Connection.sendEncodedTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8208:13)"
    },
    {
      "timestamp": 1756200293.6874518,
      "error": "at process.processTicksAndRejections (node:internal/process/task_queues:95:5)"
    },
    {
      "timestamp": 1756200293.687455,
      "error": "at async Connection.sendRawTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8173:20)"
    },
    {
      "timestamp": 1756200293.687456,
      "error": "at async Connection.sendTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8130:14)"
    },
    {
      "timestamp": 1756200293.6874566,
      "error": "at async AutoBuyer.executeBuy (/root/solana-sniper-bot-v2/dist/auto-buyer.js:85:31)"
    },
    {
      "timestamp": 1756200293.687457,
      "error": "at async PumpFunBot.processJob (/root/solana-sniper-bot-v2/dist/pump-bot.js:471:24) {"
    },
    {
      "timestamp": 1756200293.6874595,
      "error": "signature: '',"
    },
    {
      "timestamp": 1756200293.6874604,
      "error": "transactionMessage: 'Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6',"
    },
    {
      "timestamp": 1756200293.687461,
      "error": "transactionLogs: ["
    },
    {
      "timestamp": 1756200293.6874614,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200293.6874638,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200293.6874642,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200293.6874645,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200293.687465,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL invoke [1]',"
    },
    {
      "timestamp": 1756200293.6874652,
      "error": "'Program log: Create',"
    },
    {
      "timestamp": 1756200293.6874657,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200293.687466,
      "error": "'Program log: Instruction: GetAccountDataSize',"
    },
    {
      "timestamp": 1756200293.6874664,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1569 of 194333 compute units',"
    },
    {
      "timestamp": 1756200293.687467,
      "error": "'Program return: TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA pQAAAAAAAAA=',"
    },
    {
      "timestamp": 1756200293.6874673,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200293.6874678,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200293.687468,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200293.6874688,
      "error": "'Program log: Initialize the associated token account',"
    },
    {
      "timestamp": 1756200293.687469,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200293.6874692,
      "error": "'Program log: Instruction: InitializeImmutableOwner',"
    },
    {
      "timestamp": 1756200293.6874702,
      "error": "'Program log: Please upgrade to SPL Token 2022 for immutable owner support',"
    },
    {
      "timestamp": 1756200293.6874704,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1405 of 187746 compute units',"
    },
    {
      "timestamp": 1756200293.687471,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200293.6874712,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200293.6874716,
      "error": "'Program log: Instruction: InitializeAccount3',"
    },
    {
      "timestamp": 1756200293.6874752,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 4188 of 183864 compute units',"
    },
    {
      "timestamp": 1756200293.6874833,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200293.6874838,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL consumed 20307 of 199700 compute units',"
    },
    {
      "timestamp": 1756200293.6874843,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL success',"
    },
    {
      "timestamp": 1756200293.6874847,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P invoke [1]',"
    },
    {
      "timestamp": 1756200293.687485,
      "error": "'Program log: Instruction: Buy',"
    },
    {
      "timestamp": 1756200293.6874855,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200293.687486,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200293.6874864,
      "error": "'Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.',"
    },
    {
      "timestamp": 1756200293.687487,
      "error": "'Program log: Left:',"
    },
    {
      "timestamp": 1756200293.6874876,
      "error": "'Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa',"
    },
    {
      "timestamp": 1756200293.6874878,
      "error": "'Program log: Right:',"
    },
    {
      "timestamp": 1756200293.6874883,
      "error": "'Program log: 3tqbkY2vivCMpyeLL4QSdNGnPLkVUkjtqiBVpmJmn5pX',"
    },
    {
      "timestamp": 1756200293.6874886,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 36830 of 179393 compute units',"
    },
    {
      "timestamp": 1756200293.687489,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6'"
    },
    {
      "timestamp": 1756200293.6874895,
      "error": "]"
    },
    {
      "timestamp": 1756200293.68749,
      "error": "}"
    },
    {
      "timestamp": 1756200294.738486,
      "error": "\u26a0\ufe0f Could not extract creator for mint DBjk3yfXMyRSMN3L1ouQFsxdn9pfwxREry5Lx8uvpump after 3 attempts."
    },
    {
      "timestamp": 1756200295.143982,
      "error": "\u274c \u062e\u0637\u0627 \u062f\u0631 executeBuy: SendTransactionError: Simulation failed."
    },
    {
      "timestamp": 1756200295.1440272,
      "error": "Message: Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6."
    },
    {
      "timestamp": 1756200295.1440294,
      "error": "Logs:"
    },
    {
      "timestamp": 1756200295.1440308,
      "error": "["
    },
    {
      "timestamp": 1756200295.1440325,
      "error": "\"Program log: Instruction: Buy\","
    },
    {
      "timestamp": 1756200295.144034,
      "error": "\"Program 11111111111111111111111111111111 invoke [2]\","
    },
    {
      "timestamp": 1756200295.1440349,
      "error": "\"Program 11111111111111111111111111111111 success\","
    },
    {
      "timestamp": 1756200295.1440365,
      "error": "\"Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.\","
    },
    {
      "timestamp": 1756200295.1440375,
      "error": "\"Program log: Left:\","
    },
    {
      "timestamp": 1756200295.144038,
      "error": "\"Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa\","
    },
    {
      "timestamp": 1756200295.1440384,
      "error": "\"Program log: Right:\","
    },
    {
      "timestamp": 1756200295.1440387,
      "error": "\"Program log: 2stVkZUCBgoJnj9ic9mjr94xjnR1GoH7iueWfNY57EK2\","
    },
    {
      "timestamp": 1756200295.1440392,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 33830 of 179393 compute units\","
    },
    {
      "timestamp": 1756200295.1440396,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6\""
    },
    {
      "timestamp": 1756200295.144052,
      "error": "]."
    },
    {
      "timestamp": 1756200295.1440551,
      "error": "Catch the `SendTransactionError` and call `getLogs()` on it for full details."
    },
    {
      "timestamp": 1756200295.144056,
      "error": "at Connection.sendEncodedTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8208:13)"
    },
    {
      "timestamp": 1756200295.1440573,
      "error": "at process.processTicksAndRejections (node:internal/process/task_queues:95:5)"
    },
    {
      "timestamp": 1756200295.1440575,
      "error": "at async Connection.sendRawTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8173:20)"
    },
    {
      "timestamp": 1756200295.1440585,
      "error": "at async Connection.sendTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8130:14)"
    },
    {
      "timestamp": 1756200295.1440592,
      "error": "at async AutoBuyer.executeBuy (/root/solana-sniper-bot-v2/dist/auto-buyer.js:85:31)"
    },
    {
      "timestamp": 1756200295.1440597,
      "error": "at async PumpFunBot.processJob (/root/solana-sniper-bot-v2/dist/pump-bot.js:471:24) {"
    },
    {
      "timestamp": 1756200295.14406,
      "error": "signature: '',"
    },
    {
      "timestamp": 1756200295.1440606,
      "error": "transactionMessage: 'Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6',"
    },
    {
      "timestamp": 1756200295.1440609,
      "error": "transactionLogs: ["
    },
    {
      "timestamp": 1756200295.1440613,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200295.1440618,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200295.1440623,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200295.1440628,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200295.1440632,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL invoke [1]',"
    },
    {
      "timestamp": 1756200295.1440635,
      "error": "'Program log: Create',"
    },
    {
      "timestamp": 1756200295.144064,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200295.1440659,
      "error": "'Program log: Instruction: GetAccountDataSize',"
    },
    {
      "timestamp": 1756200295.1440697,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1569 of 194333 compute units',"
    },
    {
      "timestamp": 1756200295.1440701,
      "error": "'Program return: TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA pQAAAAAAAAA=',"
    },
    {
      "timestamp": 1756200295.1440706,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200295.1440709,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200295.1440713,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200295.1440716,
      "error": "'Program log: Initialize the associated token account',"
    },
    {
      "timestamp": 1756200295.1440723,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200295.1440756,
      "error": "'Program log: Instruction: InitializeImmutableOwner',"
    },
    {
      "timestamp": 1756200295.144076,
      "error": "'Program log: Please upgrade to SPL Token 2022 for immutable owner support',"
    },
    {
      "timestamp": 1756200295.1440763,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1405 of 187746 compute units',"
    },
    {
      "timestamp": 1756200295.144077,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200295.1440773,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200295.1440778,
      "error": "'Program log: Instruction: InitializeAccount3',"
    },
    {
      "timestamp": 1756200295.144078,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 4188 of 183864 compute units',"
    },
    {
      "timestamp": 1756200295.1440785,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200295.1440787,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL consumed 20307 of 199700 compute units',"
    },
    {
      "timestamp": 1756200295.1440794,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL success',"
    },
    {
      "timestamp": 1756200295.1440802,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P invoke [1]',"
    },
    {
      "timestamp": 1756200295.1440804,
      "error": "'Program log: Instruction: Buy',"
    },
    {
      "timestamp": 1756200295.1440809,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200295.1440814,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200295.1440818,
      "error": "'Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.',"
    },
    {
      "timestamp": 1756200295.144082,
      "error": "'Program log: Left:',"
    },
    {
      "timestamp": 1756200295.1440828,
      "error": "'Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa',"
    },
    {
      "timestamp": 1756200295.144083,
      "error": "'Program log: Right:',"
    },
    {
      "timestamp": 1756200295.1440835,
      "error": "'Program log: 2stVkZUCBgoJnj9ic9mjr94xjnR1GoH7iueWfNY57EK2',"
    },
    {
      "timestamp": 1756200295.144084,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 33830 of 179393 compute units',"
    },
    {
      "timestamp": 1756200295.1440845,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6'"
    },
    {
      "timestamp": 1756200295.144085,
      "error": "]"
    },
    {
      "timestamp": 1756200295.1440854,
      "error": "}"
    },
    {
      "timestamp": 1756200295.7400572,
      "error": "\u26a0\ufe0f Could not extract creator for mint 5tFVoxzg3J83vrzJMdHjjB2G5BVxVgDREg8c1hpBpump after 3 attempts."
    },
    {
      "timestamp": 1756200296.1964903,
      "error": "\u274c \u062e\u0637\u0627 \u062f\u0631 executeBuy: SendTransactionError: Simulation failed."
    },
    {
      "timestamp": 1756200296.1965017,
      "error": "Message: Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6."
    },
    {
      "timestamp": 1756200296.1965036,
      "error": "Logs:"
    },
    {
      "timestamp": 1756200296.1965046,
      "error": "["
    },
    {
      "timestamp": 1756200296.1965067,
      "error": "\"Program log: Instruction: Buy\","
    },
    {
      "timestamp": 1756200296.196508,
      "error": "\"Program 11111111111111111111111111111111 invoke [2]\","
    },
    {
      "timestamp": 1756200296.1965091,
      "error": "\"Program 11111111111111111111111111111111 success\","
    },
    {
      "timestamp": 1756200296.1965277,
      "error": "\"Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.\","
    },
    {
      "timestamp": 1756200296.1965318,
      "error": "\"Program log: Left:\","
    },
    {
      "timestamp": 1756200296.1965349,
      "error": "\"Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa\","
    },
    {
      "timestamp": 1756200296.1965353,
      "error": "\"Program log: Right:\","
    },
    {
      "timestamp": 1756200296.1965358,
      "error": "\"Program log: 68CJz7EaPK6oMHM9cLirRRHaVtL4MpbnCohqKtS9Tsic\","
    },
    {
      "timestamp": 1756200296.1965363,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 39830 of 176393 compute units\","
    },
    {
      "timestamp": 1756200296.1965368,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6\""
    },
    {
      "timestamp": 1756200296.1965373,
      "error": "]."
    },
    {
      "timestamp": 1756200296.1965375,
      "error": "Catch the `SendTransactionError` and call `getLogs()` on it for full details."
    },
    {
      "timestamp": 1756200296.1965418,
      "error": "at Connection.sendEncodedTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8208:13)"
    },
    {
      "timestamp": 1756200296.1965427,
      "error": "at process.processTicksAndRejections (node:internal/process/task_queues:95:5)"
    },
    {
      "timestamp": 1756200296.1965432,
      "error": "at async Connection.sendRawTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8173:20)"
    },
    {
      "timestamp": 1756200296.1965437,
      "error": "at async Connection.sendTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8130:14)"
    },
    {
      "timestamp": 1756200296.1965444,
      "error": "at async AutoBuyer.executeBuy (/root/solana-sniper-bot-v2/dist/auto-buyer.js:85:31)"
    },
    {
      "timestamp": 1756200296.1965451,
      "error": "at async PumpFunBot.processJob (/root/solana-sniper-bot-v2/dist/pump-bot.js:471:24) {"
    },
    {
      "timestamp": 1756200296.1965456,
      "error": "signature: '',"
    },
    {
      "timestamp": 1756200296.196546,
      "error": "transactionMessage: 'Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6',"
    },
    {
      "timestamp": 1756200296.1965466,
      "error": "transactionLogs: ["
    },
    {
      "timestamp": 1756200296.1965468,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200296.1965473,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200296.1965575,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200296.1965578,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200296.1965582,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL invoke [1]',"
    },
    {
      "timestamp": 1756200296.196559,
      "error": "'Program log: Create',"
    },
    {
      "timestamp": 1756200296.1965592,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200296.1965597,
      "error": "'Program log: Instruction: GetAccountDataSize',"
    },
    {
      "timestamp": 1756200296.1965601,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1569 of 191333 compute units',"
    },
    {
      "timestamp": 1756200296.1965632,
      "error": "'Program return: TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA pQAAAAAAAAA=',"
    },
    {
      "timestamp": 1756200296.1965637,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200296.196564,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200296.1965644,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200296.196565,
      "error": "'Program log: Initialize the associated token account',"
    },
    {
      "timestamp": 1756200296.1965652,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200296.1965659,
      "error": "'Program log: Instruction: InitializeImmutableOwner',"
    },
    {
      "timestamp": 1756200296.1965663,
      "error": "'Program log: Please upgrade to SPL Token 2022 for immutable owner support',"
    },
    {
      "timestamp": 1756200296.1965666,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1405 of 184746 compute units',"
    },
    {
      "timestamp": 1756200296.196567,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200296.1965673,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200296.1965678,
      "error": "'Program log: Instruction: InitializeAccount3',"
    },
    {
      "timestamp": 1756200296.1965683,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 4188 of 180864 compute units',"
    },
    {
      "timestamp": 1756200296.1965685,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200296.1965692,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL consumed 23307 of 199700 compute units',"
    },
    {
      "timestamp": 1756200296.1965697,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL success',"
    },
    {
      "timestamp": 1756200296.1965702,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P invoke [1]',"
    },
    {
      "timestamp": 1756200296.1965704,
      "error": "'Program log: Instruction: Buy',"
    },
    {
      "timestamp": 1756200296.1965709,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200296.196571,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200296.1965718,
      "error": "'Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.',"
    },
    {
      "timestamp": 1756200296.196572,
      "error": "'Program log: Left:',"
    },
    {
      "timestamp": 1756200296.196574,
      "error": "'Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa',"
    },
    {
      "timestamp": 1756200296.1965742,
      "error": "'Program log: Right:',"
    },
    {
      "timestamp": 1756200296.1965747,
      "error": "'Program log: 68CJz7EaPK6oMHM9cLirRRHaVtL4MpbnCohqKtS9Tsic',"
    },
    {
      "timestamp": 1756200296.196575,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 39830 of 176393 compute units',"
    },
    {
      "timestamp": 1756200296.1965756,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6'"
    },
    {
      "timestamp": 1756200296.196576,
      "error": "]"
    },
    {
      "timestamp": 1756200296.1965768,
      "error": "}"
    },
    {
      "timestamp": 1756200296.6117826,
      "error": "\u26a0\ufe0f Could not extract creator for mint B66VDi3fjjV8CcMeTf46t7GD5V24JVueArSkRvT3pump after 3 attempts."
    },
    {
      "timestamp": 1756200297.003827,
      "error": "\u274c \u062e\u0637\u0627 \u062f\u0631 executeBuy: SendTransactionError: Simulation failed."
    },
    {
      "timestamp": 1756200297.0038402,
      "error": "Message: Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6."
    },
    {
      "timestamp": 1756200297.0038416,
      "error": "Logs:"
    },
    {
      "timestamp": 1756200297.0038595,
      "error": "["
    },
    {
      "timestamp": 1756200297.0038614,
      "error": "\"Program log: Instruction: Buy\","
    },
    {
      "timestamp": 1756200297.0038629,
      "error": "\"Program 11111111111111111111111111111111 invoke [2]\","
    },
    {
      "timestamp": 1756200297.003864,
      "error": "\"Program 11111111111111111111111111111111 success\","
    },
    {
      "timestamp": 1756200297.0038662,
      "error": "\"Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.\","
    },
    {
      "timestamp": 1756200297.0038671,
      "error": "\"Program log: Left:\","
    },
    {
      "timestamp": 1756200297.0038676,
      "error": "\"Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa\","
    },
    {
      "timestamp": 1756200297.003868,
      "error": "\"Program log: Right:\","
    },
    {
      "timestamp": 1756200297.0038686,
      "error": "\"Program log: 3kQw3EcM1kE4oUk16NqenPeTdKMG7NPgLzjkbCUt9oMJ\","
    },
    {
      "timestamp": 1756200297.0038693,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 41330 of 177893 compute units\","
    },
    {
      "timestamp": 1756200297.0038698,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6\""
    },
    {
      "timestamp": 1756200297.0038702,
      "error": "]."
    },
    {
      "timestamp": 1756200297.0038707,
      "error": "Catch the `SendTransactionError` and call `getLogs()` on it for full details."
    },
    {
      "timestamp": 1756200297.0038714,
      "error": "at Connection.sendEncodedTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8208:13)"
    },
    {
      "timestamp": 1756200297.0038724,
      "error": "at process.processTicksAndRejections (node:internal/process/task_queues:95:5)"
    },
    {
      "timestamp": 1756200297.003873,
      "error": "at async Connection.sendRawTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8173:20)"
    },
    {
      "timestamp": 1756200297.0038738,
      "error": "at async Connection.sendTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8130:14)"
    },
    {
      "timestamp": 1756200297.0038743,
      "error": "at async AutoBuyer.executeBuy (/root/solana-sniper-bot-v2/dist/auto-buyer.js:85:31)"
    },
    {
      "timestamp": 1756200297.0038748,
      "error": "at async PumpFunBot.processJob (/root/solana-sniper-bot-v2/dist/pump-bot.js:471:24) {"
    },
    {
      "timestamp": 1756200297.003875,
      "error": "signature: '',"
    },
    {
      "timestamp": 1756200297.0038757,
      "error": "transactionMessage: 'Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6',"
    },
    {
      "timestamp": 1756200297.0038762,
      "error": "transactionLogs: ["
    },
    {
      "timestamp": 1756200297.0038767,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200297.003877,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200297.0038774,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200297.003881,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200297.0038812,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL invoke [1]',"
    },
    {
      "timestamp": 1756200297.0038817,
      "error": "'Program log: Create',"
    },
    {
      "timestamp": 1756200297.0038822,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200297.0038826,
      "error": "'Program log: Instruction: GetAccountDataSize',"
    },
    {
      "timestamp": 1756200297.0038834,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1569 of 192833 compute units',"
    },
    {
      "timestamp": 1756200297.0038836,
      "error": "'Program return: TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA pQAAAAAAAAA=',"
    },
    {
      "timestamp": 1756200297.003884,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200297.0038843,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200297.0038848,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200297.0038853,
      "error": "'Program log: Initialize the associated token account',"
    },
    {
      "timestamp": 1756200297.0038857,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200297.0038862,
      "error": "'Program log: Instruction: InitializeImmutableOwner',"
    },
    {
      "timestamp": 1756200297.0038867,
      "error": "'Program log: Please upgrade to SPL Token 2022 for immutable owner support',"
    },
    {
      "timestamp": 1756200297.0038872,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1405 of 186246 compute units',"
    },
    {
      "timestamp": 1756200297.0038874,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200297.003888,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200297.0038884,
      "error": "'Program log: Instruction: InitializeAccount3',"
    },
    {
      "timestamp": 1756200297.0038888,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 4188 of 182364 compute units',"
    },
    {
      "timestamp": 1756200297.003889,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200297.0038896,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL consumed 21807 of 199700 compute units',"
    },
    {
      "timestamp": 1756200297.0038903,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL success',"
    },
    {
      "timestamp": 1756200297.0038905,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P invoke [1]',"
    },
    {
      "timestamp": 1756200297.003891,
      "error": "'Program log: Instruction: Buy',"
    },
    {
      "timestamp": 1756200297.0038915,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200297.003892,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200297.0038924,
      "error": "'Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.',"
    },
    {
      "timestamp": 1756200297.0038927,
      "error": "'Program log: Left:',"
    },
    {
      "timestamp": 1756200297.0038931,
      "error": "'Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa',"
    },
    {
      "timestamp": 1756200297.0038936,
      "error": "'Program log: Right:',"
    },
    {
      "timestamp": 1756200297.0038967,
      "error": "'Program log: 3kQw3EcM1kE4oUk16NqenPeTdKMG7NPgLzjkbCUt9oMJ',"
    },
    {
      "timestamp": 1756200297.0039055,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 41330 of 177893 compute units',"
    },
    {
      "timestamp": 1756200297.0039086,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6'"
    },
    {
      "timestamp": 1756200297.003909,
      "error": "]"
    },
    {
      "timestamp": 1756200297.0039096,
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
  "token_detection_rate": 8.0,
  "response_times": [],
  "error_count": 16,
  "success_metrics": {
    "uptime_percentage": 100,
    "tokens_per_minute": 8.0,
    "error_rate": 16.0,
    "overall_health": "needs_attention"
  },
  "errors": [
    {
      "timestamp": 1756200305.4662395,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200312.37764,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200316.9443412,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200326.1531465,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200326.1607423,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200330.234232,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200341.958682,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200341.9603283,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200341.962333,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200341.9637513,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    }
  ]
}
```

