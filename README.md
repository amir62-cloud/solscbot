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

## Configuration

```typescript
// .env settings
SOLANA_PRIVATE_KEY=your_base64_private_key
TRADE_AMOUNT=0.0006
AUTO_TRADE_ENABLED=true
SIMULATION_MODE=false
DRY_RUN=false
MAX_TRADES_PER_DAY=1

// RPC Configuration
RPC_HTTP_LIST=https://api.mainnet-beta.solana.com
RPC_WS_URL=wss://api.mainnet-beta.solana.com
```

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
