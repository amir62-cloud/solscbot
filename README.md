# Solana Sniper Bot v2

🚀 Advanced Solana pump.fun trading bot with real blockchain transaction analysis

## Features

✅ **Real Transaction Analysis** - Account structure verified against successful blockchain transactions  
✅ **14-Account Structure** - Correct pump.fun protocol implementation  
✅ **Multiple Wallets Support** - Parallel trading across multiple wallets  
✅ **Error Recovery** - Comprehensive error handling and retry logic  
✅ **Priority Fees** - Dynamic and fixed priority fee management  
✅ **Real Trading Ready** - Tested account structure with actual wallet

## Technical Achievements

- **AccountNotEnoughKeys**: FIXED ✅
- **ConstraintSeeds**: FIXED ✅  
- **AccountNotSigner**: FIXED ✅
- **Account Ordering**: VERIFIED ✅
- **Real Transaction Analysis**: COMPLETED ✅

## Project Structure

```
src/
├── core/                    # Core utilities
│   ├── pubkeys.ts          # Address calculation and PDA functions
│   └── priority-fee/       # Priority fee management
├── platforms/pumpfun/      # Pump.fun specific implementations
│   ├── instruction-builder.ts  # Transaction instruction builder
│   ├── curve-manager.ts    # Bonding curve calculations
│   └── index.ts           # Platform exports
├── bot-manager.ts          # Main bot coordination
├── pump-executor.ts        # Trade execution engine
├── auto-buyer.ts          # Automated buying logic
├── wallet-manager.ts      # Multi-wallet management
├── connection.ts          # Solana connection management
├── error-handler.ts       # Error handling and recovery
├── trade-logger.ts        # Trade logging and analytics
└── config.ts             # Configuration management
```

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment**
   ```bash
   cp .env.example .env
   # Edit .env with your settings
   ```

3. **Add Wallet**
   - Place your wallet private key in `wallet-private-key.json` as array format
   - Or set `SOLANA_PRIVATE_KEY` in .env as base64

4. **Build Project**
   ```bash
   npm run build
   ```

5. **Test Real Trading**
   ```bash
   node real-pump-trade.js
   ```

## Quick Setup

### 1. Install Dependencies
```bash
npm install
cd telegram-bot && npm install
```

### 2. Setup Private Key (Secure Method)
```bash
# Use the setup utility (recommended)
npm run setup-key "YOUR_PRIVATE_KEY_HERE"

# Test wallet loading
npm run test-wallet
```

### 3. Configure Environment
```bash
# Copy the example file (already configured)
# Update TELEGRAM_BOT_TOKEN and ADMIN_IDS in .env
```

### 4. Run the Bot
```bash
# Main sniper bot
npm run build && npm start

# Telegram bot UI
cd telegram-bot && npm run build && npm start
```

## Configuration

### Environment Variables (.env)
```bash
# Solana Configuration
RPC_HTTP_LIST=https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f
RPC_WS_URL=wss://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f

# Trading Settings
TRADE_AMOUNT=0.0006
AUTO_TRADE_ENABLED=true
SIMULATION_MODE=false
MAX_TRADES_PER_DAY=1

# Telegram Bot
TELEGRAM_BOT_TOKEN=your_telegram_bot_token_here
ADMIN_IDS=123456789,987654321
```

### Private Key Management
The bot uses a secure two-tier private key system:

1. **wallet-private-key.json** (Primary)
   - JSON array format for maximum security
   - Not committed to version control
   - Loaded with highest priority

2. **SOLANA_PRIVATE_KEY** (Fallback)
   - Environment variable
   - Used only if JSON file doesn't exist

📚 **See [SECURITY.md](SECURITY.md) for detailed security practices**

## Real Trading

The bot is configured for real pump.fun trading with:
- Blockchain-verified 14-account structure
- Real transaction pattern analysis
- Proper PDA calculations
- Error handling for all known issues

**⚠️ Use with caution - Real SOL will be spent!**

## Development Status

🟢 **READY FOR TRADING** - All major issues resolved through blockchain analysis

Last updated: August 23, 2025
