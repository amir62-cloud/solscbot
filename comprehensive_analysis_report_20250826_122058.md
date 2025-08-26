# Solana Sniper Bot - Comprehensive Analysis Report

📅 **Generated:** 2025-08-26 12:22:33  
🎯 **Purpose:** Complete real-world testing and performance evaluation

## 📊 Executive Summary

### Test Results Overview

| Component | Status | Details |
|-----------|--------|----------|
| Environment | ❌ FAIL | Failed |
| Compilation | ✅ PASS | Compiled successfully |
| Wallet | ❌ FAIL | Balance: 0.0060 SOL |
| Rpc | ❌ FAIL | Avg response: 334ms |
| Startup | ❌ FAIL | Started in 1.08s |
| Real_Time_Performance | ❌ FAIL | Failed |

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
  "duration": 1756200061.1442325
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
      "response_time": 333.55164527893066,
      "error": null,
      "block_height": 362604801
    }
  ],
  "fastest_endpoint": "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f",
  "avg_response_time": 333.55164527893066,
  "failed_endpoints": [],
  "websocket_test": {
    "success": false,
    "connection_time": 0,
    "error": "WebSocketApp.run_forever() got an unexpected keyword argument 'timeout'"
  },
  "helius_performance": {
    "api_key_valid": true,
    "rate_limit_status": "unknown",
    "enhanced_websocket": false,
    "priority_fee_support": false,
    "response_times": [
      {
        "method": "getSlot",
        "time_ms": 158.11395645141602,
        "success": true
      },
      {
        "method": "getLatestBlockhash",
        "time_ms": 294.2025661468506,
        "success": true
      },
      {
        "method": "getBalance",
        "time_ms": 150.2668857574463,
        "success": true
      },
      {
        "method": "getAccountInfo",
        "time_ms": 153.47719192504883,
        "success": true
      },
      {
        "method": "getProgramAccounts",
        "time_ms": 205.52444458007812,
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
  "startup_time": 1.0753986835479736,
  "initialization_logs": [
    {
      "timestamp": 1756200063.6826835,
      "message": "[dotenv@17.2.1] injecting env (0) from .env -- tip: \ud83d\udd10 prevent committing .env to code: https://dotenvx.com/precommit"
    },
    {
      "timestamp": 1756200063.6884954,
      "message": ""
    },
    {
      "timestamp": 1756200063.6884985,
      "message": "============================================================"
    },
    {
      "timestamp": 1756200063.6885848,
      "message": "\ud83d\ude80 PUMP.FUN SNIPER BOT - CHAINSTACK ARCHITECTURE"
    },
    {
      "timestamp": 1756200063.6886477,
      "message": "============================================================"
    },
    {
      "timestamp": 1756200063.6887057,
      "message": "\ud83d\udce1 RPC Endpoint: https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"
    },
    {
      "timestamp": 1756200063.6887631,
      "message": "\ud83d\udcb0 Position Size: 0.0006 SOL"
    },
    {
      "timestamp": 1756200063.6888304,
      "message": "\ud83d\udcca Max Slippage: 3.0%"
    },
    {
      "timestamp": 1756200063.688884,
      "message": "\ud83d\udd04 Max Retries: 3"
    },
    {
      "timestamp": 1756200063.6892807,
      "message": "\ud83d\ude80 Priority Fees: Dynamic"
    },
    {
      "timestamp": 1756200063.689371,
      "message": "\u26a1 Max Priority Fee: 500000 microlamports"
    },
    {
      "timestamp": 1756200063.6894457,
      "message": "============================================================"
    },
    {
      "timestamp": 1756200063.6894476,
      "message": ""
    },
    {
      "timestamp": 1756200063.6896539,
      "message": "\u001b[36m[2025-08-26T09:21:03.689Z] INFO:\u001b[0m \ud83d\udd0d Validating environment and configuration..."
    },
    {
      "timestamp": 1756200063.6903536,
      "message": "\u001b[32m[2025-08-26T09:21:03.689Z] SUCCESS:\u001b[0m Environment validation passed"
    },
    {
      "timestamp": 1756200063.6905363,
      "message": "\u001b[35m[2025-08-26T09:21:03.690Z] \u23f1\ufe0f  TIMING:\u001b[0m Environment Validation completed in 2.15ms"
    },
    {
      "timestamp": 1756200063.6906343,
      "message": "\u001b[36m[2025-08-26T09:21:03.690Z] INFO:\u001b[0m \ud83d\udd11 Loading wallet..."
    },
    {
      "timestamp": 1756200063.6908302,
      "message": "\u001b[36m[2025-08-26T09:21:03.690Z] INFO:\u001b[0m Loading wallet from environment variable..."
    },
    {
      "timestamp": 1756200063.7903655,
      "message": "\u001b[32m[2025-08-26T09:21:03.790Z] SUCCESS:\u001b[0m Wallet loaded successfully from environment: 83STN1WobnBtZZ6TCbkDswXdQtXAfANo2qbjk4gBXwAF"
    },
    {
      "timestamp": 1756200063.790428,
      "message": "\u001b[35m[2025-08-26T09:21:03.790Z] \u23f1\ufe0f  TIMING:\u001b[0m Wallet Loading completed in 99.79ms"
    },
    {
      "timestamp": 1756200063.790492,
      "message": "\u001b[36m[2025-08-26T09:21:03.790Z] INFO:\u001b[0m \ufffd Initializing Solana connection..."
    },
    {
      "timestamp": 1756200064.1774263,
      "message": "\u001b[32m[2025-08-26T09:21:04.177Z] SUCCESS:\u001b[0m Connected to Solana RPC. Latest blockhash: BGkaGvix..."
    },
    {
      "timestamp": 1756200064.1783512,
      "message": "\u001b[35m[2025-08-26T09:21:04.177Z] \u23f1\ufe0f  TIMING:\u001b[0m Connection Setup completed in 387.03ms"
    },
    {
      "timestamp": 1756200064.1783648,
      "message": "\u001b[36m[2025-08-26T09:21:04.177Z] INFO:\u001b[0m \ud83d\udcb0 Checking wallet balance..."
    },
    {
      "timestamp": 1756200064.2540123,
      "message": "\u001b[32m[2025-08-26T09:21:04.253Z] SUCCESS:\u001b[0m Wallet balance: 0.0060 SOL"
    },
    {
      "timestamp": 1756200064.254123,
      "message": "\u001b[35m[2025-08-26T09:21:04.254Z] \u23f1\ufe0f  TIMING:\u001b[0m Balance Check completed in 76.48ms"
    },
    {
      "timestamp": 1756200064.2541857,
      "message": "\u001b[36m[2025-08-26T09:21:04.254Z] INFO:\u001b[0m \ud83d\ude80 Initializing Priority Fee Manager..."
    },
    {
      "timestamp": 1756200064.2544239,
      "message": "\u001b[32m[2025-08-26T09:21:04.254Z] SUCCESS:\u001b[0m Priority Fee Manager initialized"
    },
    {
      "timestamp": 1756200064.2544906,
      "message": "\u001b[35m[2025-08-26T09:21:04.254Z] \u23f1\ufe0f  TIMING:\u001b[0m Priority Fee Setup completed in 0.31ms"
    },
    {
      "timestamp": 1756200064.2545493,
      "message": "\u001b[36m[2025-08-26T09:21:04.254Z] INFO:\u001b[0m \ud83e\udd16 Initializing PumpFunBot..."
    },
    {
      "timestamp": 1756200064.2560968,
      "message": "\ud83d\udcdd Trade log initialized: /root/solana-sniper-bot-v2/trade-log-2025-08-26T09-21-04-254Z.json"
    },
    {
      "timestamp": 1756200064.2561605,
      "message": "\ud83c\udfd7\ufe0f Worker Pool Configuration: 1 max workers (from ENV: 1)"
    },
    {
      "timestamp": 1756200064.2570171,
      "message": "\ud83d\udcb3 Wallet logged: 83STN1WobnBtZZ6TCbkDswXdQtXAfANo2qbjk4gBXwAF (0.000000 SOL)"
    },
    {
      "timestamp": 1756200064.257201,
      "message": "\ud83e\udd16 PumpFunBot initialized"
    },
    {
      "timestamp": 1756200064.2573202,
      "message": "\ud83d\udce1 Endpoint: https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"
    },
    {
      "timestamp": 1756200064.2575068,
      "message": "\ud83d\udc5b Wallet: 83STN1WobnBtZZ6TCbkDswXdQtXAfANo2qbjk4gBXwAF"
    },
    {
      "timestamp": 1756200064.2575536,
      "message": "\ud83d\udcb0 Buy Amount: 0.0006 SOL"
    },
    {
      "timestamp": 1756200064.3307254,
      "message": "\u001b[35m[2025-08-26T09:21:04.330Z] \u23f1\ufe0f  TIMING:\u001b[0m Bot Initialization completed in 76.07ms"
    },
    {
      "timestamp": 1756200064.3309555,
      "message": "\u001b[36m[2025-08-26T09:21:04.330Z] INFO:\u001b[0m \ufffd Starting PumpFun Sniper Bot..."
    },
    {
      "timestamp": 1756200064.3312724,
      "message": "\ud83d\ude80 Starting PumpFun Sniper Bot..."
    },
    {
      "timestamp": 1756200064.3314865,
      "message": "\ud83d\udce1 Connecting to PumpPortal WebSocket..."
    },
    {
      "timestamp": 1756200064.3370275,
      "message": "\ud83d\udce1 Starting pump.fun program logs subscription..."
    },
    {
      "timestamp": 1756200064.3405008,
      "message": "\u2705 Pump.fun logs subscription started (ID: 0)"
    },
    {
      "timestamp": 1756200064.3407893,
      "message": "\u2705 Bot started successfully! Waiting for new tokens..."
    },
    {
      "timestamp": 1756200064.340888,
      "message": "\u001b[35m[2025-08-26T09:21:04.340Z] \u23f1\ufe0f  TIMING:\u001b[0m Total Startup completed in 652.50ms"
    },
    {
      "timestamp": 1756200064.3409543,
      "message": "\u001b[32m[2025-08-26T09:21:04.340Z] SUCCESS:\u001b[0m \ud83c\udfaf Bot is now active and monitoring for new tokens!"
    }
  ],
  "errors": [
    {
      "timestamp": 1756200065.886513,
      "error": "\u26a0\ufe0f Could not extract creator for mint 2NK8QRHjR9GEeESd6XfuC4zap4gzSJ33LwMh5KtWpump after 3 attempts."
    },
    {
      "timestamp": 1756200066.3747618,
      "error": "\u274c \u062e\u0637\u0627 \u062f\u0631 executeBuy: SendTransactionError: Simulation failed."
    },
    {
      "timestamp": 1756200066.3747716,
      "error": "Message: Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6."
    },
    {
      "timestamp": 1756200066.3747737,
      "error": "Logs:"
    },
    {
      "timestamp": 1756200066.3747756,
      "error": "["
    },
    {
      "timestamp": 1756200066.374779,
      "error": "\"Program log: Instruction: Buy\","
    },
    {
      "timestamp": 1756200066.3747804,
      "error": "\"Program 11111111111111111111111111111111 invoke [2]\","
    },
    {
      "timestamp": 1756200066.3747826,
      "error": "\"Program 11111111111111111111111111111111 success\","
    },
    {
      "timestamp": 1756200066.374784,
      "error": "\"Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.\","
    },
    {
      "timestamp": 1756200066.3747852,
      "error": "\"Program log: Left:\","
    },
    {
      "timestamp": 1756200066.374786,
      "error": "\"Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa\","
    },
    {
      "timestamp": 1756200066.374787,
      "error": "\"Program log: Right:\","
    },
    {
      "timestamp": 1756200066.3747878,
      "error": "\"Program log: 43PbrVBHTYEg4Q6JGupvH5t3mm69EAhEFzGWJLqohCEb\","
    },
    {
      "timestamp": 1756200066.3747885,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 36830 of 179393 compute units\","
    },
    {
      "timestamp": 1756200066.3747895,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6\""
    },
    {
      "timestamp": 1756200066.37479,
      "error": "]."
    },
    {
      "timestamp": 1756200066.374791,
      "error": "Catch the `SendTransactionError` and call `getLogs()` on it for full details."
    },
    {
      "timestamp": 1756200066.374792,
      "error": "at Connection.sendEncodedTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8208:13)"
    },
    {
      "timestamp": 1756200066.3747938,
      "error": "at process.processTicksAndRejections (node:internal/process/task_queues:95:5)"
    },
    {
      "timestamp": 1756200066.3747945,
      "error": "at async Connection.sendRawTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8173:20)"
    },
    {
      "timestamp": 1756200066.3747952,
      "error": "at async Connection.sendTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8130:14)"
    },
    {
      "timestamp": 1756200066.3747957,
      "error": "at async AutoBuyer.executeBuy (/root/solana-sniper-bot-v2/dist/auto-buyer.js:85:31)"
    },
    {
      "timestamp": 1756200066.3747969,
      "error": "at async PumpFunBot.processJob (/root/solana-sniper-bot-v2/dist/pump-bot.js:471:24) {"
    },
    {
      "timestamp": 1756200066.3747973,
      "error": "signature: '',"
    },
    {
      "timestamp": 1756200066.374798,
      "error": "transactionMessage: 'Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6',"
    },
    {
      "timestamp": 1756200066.3747997,
      "error": "transactionLogs: ["
    },
    {
      "timestamp": 1756200066.3748004,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200066.374801,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200066.3748016,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200066.374802,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200066.3748026,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL invoke [1]',"
    },
    {
      "timestamp": 1756200066.3748033,
      "error": "'Program log: Create',"
    },
    {
      "timestamp": 1756200066.3748038,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200066.374805,
      "error": "'Program log: Instruction: GetAccountDataSize',"
    },
    {
      "timestamp": 1756200066.3748057,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1569 of 194333 compute units',"
    },
    {
      "timestamp": 1756200066.3748062,
      "error": "'Program return: TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA pQAAAAAAAAA=',"
    },
    {
      "timestamp": 1756200066.374807,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200066.3748076,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200066.374808,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200066.3748088,
      "error": "'Program log: Initialize the associated token account',"
    },
    {
      "timestamp": 1756200066.3748095,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200066.374811,
      "error": "'Program log: Instruction: InitializeImmutableOwner',"
    },
    {
      "timestamp": 1756200066.3748174,
      "error": "'Program log: Please upgrade to SPL Token 2022 for immutable owner support',"
    },
    {
      "timestamp": 1756200066.374818,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1405 of 187746 compute units',"
    },
    {
      "timestamp": 1756200066.3748195,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200066.37482,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200066.374821,
      "error": "'Program log: Instruction: InitializeAccount3',"
    },
    {
      "timestamp": 1756200066.3748217,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 4188 of 183864 compute units',"
    },
    {
      "timestamp": 1756200066.3748221,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200066.3748224,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL consumed 20307 of 199700 compute units',"
    },
    {
      "timestamp": 1756200066.3748229,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL success',"
    },
    {
      "timestamp": 1756200066.3748233,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P invoke [1]',"
    },
    {
      "timestamp": 1756200066.3748243,
      "error": "'Program log: Instruction: Buy',"
    },
    {
      "timestamp": 1756200066.3748257,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200066.3748264,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200066.374827,
      "error": "'Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.',"
    },
    {
      "timestamp": 1756200066.3748279,
      "error": "'Program log: Left:',"
    },
    {
      "timestamp": 1756200066.3748283,
      "error": "'Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa',"
    },
    {
      "timestamp": 1756200066.3748288,
      "error": "'Program log: Right:',"
    },
    {
      "timestamp": 1756200066.3748293,
      "error": "'Program log: 43PbrVBHTYEg4Q6JGupvH5t3mm69EAhEFzGWJLqohCEb',"
    },
    {
      "timestamp": 1756200066.3748298,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 36830 of 179393 compute units',"
    },
    {
      "timestamp": 1756200066.3748305,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6'"
    },
    {
      "timestamp": 1756200066.3748312,
      "error": "]"
    },
    {
      "timestamp": 1756200066.3748322,
      "error": "}"
    },
    {
      "timestamp": 1756200066.8960545,
      "error": "\u26a0\ufe0f Could not extract creator for mint Fm1cAdVAqd3kDsYbMsH6PeUjzguDVdaVVA8gXm1Mpump after 3 attempts."
    },
    {
      "timestamp": 1756200067.3087144,
      "error": "\u274c \u062e\u0637\u0627 \u062f\u0631 executeBuy: SendTransactionError: Simulation failed."
    },
    {
      "timestamp": 1756200067.308723,
      "error": "Message: Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6."
    },
    {
      "timestamp": 1756200067.3087242,
      "error": "Logs:"
    },
    {
      "timestamp": 1756200067.3087258,
      "error": "["
    },
    {
      "timestamp": 1756200067.3087273,
      "error": "\"Program log: Instruction: Buy\","
    },
    {
      "timestamp": 1756200067.308729,
      "error": "\"Program 11111111111111111111111111111111 invoke [2]\","
    },
    {
      "timestamp": 1756200067.3087301,
      "error": "\"Program 11111111111111111111111111111111 success\","
    },
    {
      "timestamp": 1756200067.3087313,
      "error": "\"Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.\","
    },
    {
      "timestamp": 1756200067.3087323,
      "error": "\"Program log: Left:\","
    },
    {
      "timestamp": 1756200067.3087337,
      "error": "\"Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa\","
    },
    {
      "timestamp": 1756200067.3087344,
      "error": "\"Program log: Right:\","
    },
    {
      "timestamp": 1756200067.3087351,
      "error": "\"Program log: BAatmpj9HLVT56t1tYFxFyy4WvtjguRB9rGHES6XLqaW\","
    },
    {
      "timestamp": 1756200067.3087404,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 35330 of 179393 compute units\","
    },
    {
      "timestamp": 1756200067.308741,
      "error": "\"Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6\""
    },
    {
      "timestamp": 1756200067.3087416,
      "error": "]."
    },
    {
      "timestamp": 1756200067.3087423,
      "error": "Catch the `SendTransactionError` and call `getLogs()` on it for full details."
    },
    {
      "timestamp": 1756200067.3087432,
      "error": "at Connection.sendEncodedTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8208:13)"
    },
    {
      "timestamp": 1756200067.3087442,
      "error": "at process.processTicksAndRejections (node:internal/process/task_queues:95:5)"
    },
    {
      "timestamp": 1756200067.308745,
      "error": "at async Connection.sendRawTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8173:20)"
    },
    {
      "timestamp": 1756200067.3087454,
      "error": "at async Connection.sendTransaction (/root/solana-sniper-bot-v2/node_modules/@solana/web3.js/lib/index.cjs.js:8130:14)"
    },
    {
      "timestamp": 1756200067.3087463,
      "error": "at async AutoBuyer.executeBuy (/root/solana-sniper-bot-v2/dist/auto-buyer.js:85:31)"
    },
    {
      "timestamp": 1756200067.3087468,
      "error": "at async PumpFunBot.processJob (/root/solana-sniper-bot-v2/dist/pump-bot.js:471:24) {"
    },
    {
      "timestamp": 1756200067.3087473,
      "error": "signature: '',"
    },
    {
      "timestamp": 1756200067.308748,
      "error": "transactionMessage: 'Transaction simulation failed: Error processing Instruction 3: custom program error: 0x7d6',"
    },
    {
      "timestamp": 1756200067.3087485,
      "error": "transactionLogs: ["
    },
    {
      "timestamp": 1756200067.308749,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200067.3087497,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200067.3087502,
      "error": "'Program ComputeBudget111111111111111111111111111111 invoke [1]',"
    },
    {
      "timestamp": 1756200067.3087506,
      "error": "'Program ComputeBudget111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200067.3087533,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL invoke [1]',"
    },
    {
      "timestamp": 1756200067.3087537,
      "error": "'Program log: Create',"
    },
    {
      "timestamp": 1756200067.3087544,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200067.308755,
      "error": "'Program log: Instruction: GetAccountDataSize',"
    },
    {
      "timestamp": 1756200067.3087554,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1569 of 194333 compute units',"
    },
    {
      "timestamp": 1756200067.3087559,
      "error": "'Program return: TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA pQAAAAAAAAA=',"
    },
    {
      "timestamp": 1756200067.308759,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200067.3087595,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200067.3087602,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200067.3087604,
      "error": "'Program log: Initialize the associated token account',"
    },
    {
      "timestamp": 1756200067.3087611,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200067.3087616,
      "error": "'Program log: Instruction: InitializeImmutableOwner',"
    },
    {
      "timestamp": 1756200067.3087623,
      "error": "'Program log: Please upgrade to SPL Token 2022 for immutable owner support',"
    },
    {
      "timestamp": 1756200067.3087626,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 1405 of 187746 compute units',"
    },
    {
      "timestamp": 1756200067.308763,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200067.3087637,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA invoke [2]',"
    },
    {
      "timestamp": 1756200067.3087645,
      "error": "'Program log: Instruction: InitializeAccount3',"
    },
    {
      "timestamp": 1756200067.308765,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA consumed 4188 of 183864 compute units',"
    },
    {
      "timestamp": 1756200067.3087654,
      "error": "'Program TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA success',"
    },
    {
      "timestamp": 1756200067.308766,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL consumed 20307 of 199700 compute units',"
    },
    {
      "timestamp": 1756200067.3087664,
      "error": "'Program ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL success',"
    },
    {
      "timestamp": 1756200067.308767,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P invoke [1]',"
    },
    {
      "timestamp": 1756200067.3087673,
      "error": "'Program log: Instruction: Buy',"
    },
    {
      "timestamp": 1756200067.308768,
      "error": "'Program 11111111111111111111111111111111 invoke [2]',"
    },
    {
      "timestamp": 1756200067.3087685,
      "error": "'Program 11111111111111111111111111111111 success',"
    },
    {
      "timestamp": 1756200067.308769,
      "error": "'Program log: AnchorError caused by account: creator_vault. Error Code: ConstraintSeeds. Error Number: 2006. Error Message: A seeds constraint was violated.',"
    },
    {
      "timestamp": 1756200067.3087707,
      "error": "'Program log: Left:',"
    },
    {
      "timestamp": 1756200067.3087714,
      "error": "'Program log: 8fV7QVtbog6tybuw2FEsBxrd3nRcDEWnH7gtEuYEo5Sa',"
    },
    {
      "timestamp": 1756200067.3087718,
      "error": "'Program log: Right:',"
    },
    {
      "timestamp": 1756200067.3087723,
      "error": "'Program log: BAatmpj9HLVT56t1tYFxFyy4WvtjguRB9rGHES6XLqaW',"
    },
    {
      "timestamp": 1756200067.308773,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P consumed 35330 of 179393 compute units',"
    },
    {
      "timestamp": 1756200067.3087733,
      "error": "'Program 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P failed: custom program error: 0x7d6'"
    },
    {
      "timestamp": 1756200067.308774,
      "error": "]"
    },
    {
      "timestamp": 1756200067.308775,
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
  "error_count": 21,
  "success_metrics": {
    "uptime_percentage": 100,
    "tokens_per_minute": 9.0,
    "error_rate": 21.0,
    "overall_health": "needs_attention"
  },
  "errors": [
    {
      "timestamp": 1756200097.670688,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200103.4716203,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200104.6782596,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200105.1104252,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200107.3203647,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200107.6886933,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200108.8373878,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200114.8656633,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200117.250755,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    },
    {
      "timestamp": 1756200117.6021569,
      "message": "\u26a0\ufe0f Failed to extract token info from logs"
    }
  ]
}
```

