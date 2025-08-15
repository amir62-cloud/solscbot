# 🤖 PumpFun Sniper Bot - API Documentation

## 📋 Table of Contents
- [Core Components](#core-components)
- [Trading Functions](#trading-functions)
- [Configuration](#configuration)
- [Security Features](#security-features)
- [Monitoring & Analytics](#monitoring--analytics)
- [Utilities](#utilities)

---

## 🏗️ Core Components

### `index.ts` - Main Entry Point
**Purpose**: Application entry point and initialization
```typescript
// Start the bot
async function startBot(): Promise<void>

// Stop the bot gracefully
async function stopBot(): Promise<void>
```

### `config.ts` - Configuration Management
**Purpose**: Centralized configuration handling
```typescript
interface Config {
    rpcEndpoint: string;
    privateKey: string;
    telegramToken?: string;
    maxPositions: number;
    slippageTolerance: number;
}

// Load configuration from environment
function loadConfig(): Config
```

### `detector.ts` - Token Detection
**Purpose**: Detect new tokens on PumpFun platform
```typescript
class TokenDetector {
    // Start monitoring for new tokens
    async startMonitoring(): Promise<void>
    
    // Stop monitoring
    async stopMonitoring(): Promise<void>
    
    // Event: New token detected
    on(event: 'newToken', callback: (token: TokenInfo) => void): void
}
```

---

## 💰 Trading Functions

### `executor.ts` - Trade Execution
**Purpose**: Execute buy/sell orders with proper error handling
```typescript
class TradeExecutor {
    // Execute buy order
    async executeBuy(tokenAddress: string, amount: number): Promise<TradeResult>
    
    // Execute sell order
    async executeSell(tokenAddress: string, percentage: number): Promise<TradeResult>
    
    // Simulate transaction before execution
    async simulateTransaction(transaction: Transaction): Promise<SimulationResult>
}
```

### `sell.ts` - Sell Strategy
**Purpose**: Advanced selling strategies and profit taking
```typescript
class SellStrategy {
    // Take profit at percentage
    async takeProfitAt(percentage: number): Promise<void>
    
    // Set stop loss
    async setStopLoss(percentage: number): Promise<void>
    
    // Trailing stop loss
    async setTrailingStop(percentage: number): Promise<void>
}
```

### `concurrent-trading.ts` - Multi-Position Trading
**Purpose**: Handle multiple trading positions simultaneously
```typescript
class ConcurrentTrading {
    // Add new position
    async addPosition(tokenAddress: string, amount: number): Promise<Position>
    
    // Close position
    async closePosition(positionId: string): Promise<void>
    
    // Get all active positions
    getActivePositions(): Position[]
}
```

---

## ⚙️ Configuration

### Environment Variables
```bash
# Required
PRIVATE_KEY=your_private_key_here
RPC_ENDPOINT=https://api.mainnet-beta.solana.com

# Optional
TELEGRAM_BOT_TOKEN=your_telegram_token
MAX_POSITIONS=5
SLIPPAGE_TOLERANCE=1.0
BUY_AMOUNT_SOL=0.1
TAKE_PROFIT_PERCENTAGE=50
STOP_LOSS_PERCENTAGE=20
```

---

## 🔒 Security Features

### `security/security-manager.ts` - Security Manager
**Purpose**: Comprehensive security validation and protection
```typescript
class SecurityManager {
    // Validate input for XSS and injection attacks
    validateInput(input: string, rules: ValidationRules): ValidationResult
    
    // Encrypt sensitive data
    encryptData(data: string): string
    
    // Decrypt sensitive data
    decryptData(encryptedData: string): string
    
    // Generate secure API key
    generateApiKey(): string
}
```

### `security/rate-limiter.ts` - Rate Limiting
**Purpose**: Prevent API abuse and implement rate limiting
```typescript
class RateLimiter {
    // Check if request is allowed
    isAllowed(identifier: string): boolean
    
    // Add request to rate limiter
    addRequest(identifier: string): void
    
    // Get remaining requests
    getRemainingRequests(identifier: string): number
}
```

---

## 📊 Monitoring & Analytics

### `realtime-monitor.ts` - Real-time Monitoring
**Purpose**: Monitor trading performance and market conditions
```typescript
class RealtimeMonitor {
    // Start monitoring
    async startMonitoring(): Promise<void>
    
    // Get performance metrics
    getPerformanceMetrics(): PerformanceMetrics
    
    // Get trading statistics
    getTradingStats(): TradingStats
}
```

### `logger.ts` - Enhanced Logging
**Purpose**: Comprehensive logging system with multiple levels
```typescript
class Logger {
    // Log info message
    info(message: string, metadata?: object): void
    
    // Log warning message
    warn(message: string, metadata?: object): void
    
    // Log error message
    error(message: string, error?: Error): void
    
    // Log trade execution
    logTrade(trade: TradeInfo): void
}
```

---

## 🛠️ Utilities

### `utils/utils.ts` - General Utilities
**Purpose**: Common utility functions
```typescript
// Format SOL amount
function formatSOL(amount: number): string

// Calculate percentage change
function calculatePercentageChange(oldValue: number, newValue: number): number

// Sleep for milliseconds
function sleep(ms: number): Promise<void>

// Retry function with exponential backoff
async function retryWithBackoff<T>(
    fn: () => Promise<T>, 
    maxRetries: number
): Promise<T>
```

### `bonding-curve-utils.ts` - PumpFun Math
**Purpose**: Mathematical calculations for PumpFun bonding curve
```typescript
// Calculate buy amount based on SOL input
function calculateBuyAmount(solAmount: number, currentPrice: number): number

// Calculate sell proceeds
function calculateSellAmount(tokenAmount: number, currentPrice: number): number

// Get current token price
function getCurrentPrice(reserveSOL: number, reserveToken: number): number

// Calculate price impact
function calculatePriceImpact(tradeAmount: number, liquidity: number): number
```

---

## 📞 API Endpoints (if enabled)

### Health Check
```
GET /health
Response: { status: 'ok', uptime: number, version: string }
```

### Trading Status
```
GET /status
Response: { 
    isTrading: boolean, 
    activePositions: number,
    totalProfit: number,
    totalTrades: number
}
```

### Start/Stop Trading
```
POST /start
POST /stop
Response: { success: boolean, message: string }
```

---

## 🚀 Usage Examples

### Basic Usage
```typescript
import { PumpFunBot } from './src/index';

const bot = new PumpFunBot({
    privateKey: process.env.PRIVATE_KEY!,
    rpcEndpoint: process.env.RPC_ENDPOINT!,
    maxPositions: 5,
    buyAmountSOL: 0.1
});

await bot.start();
```

### Advanced Configuration
```typescript
const bot = new PumpFunBot({
    privateKey: process.env.PRIVATE_KEY!,
    rpcEndpoint: process.env.RPC_ENDPOINT!,
    maxPositions: 10,
    buyAmountSOL: 0.5,
    takeProfitPercentage: 100,
    stopLossPercentage: 50,
    slippageTolerance: 2.0,
    enableTelegram: true,
    telegramToken: process.env.TELEGRAM_BOT_TOKEN
});

// Set up event listeners
bot.on('newToken', (token) => {
    console.log('New token detected:', token.address);
});

bot.on('positionOpened', (position) => {
    console.log('Position opened:', position);
});

bot.on('positionClosed', (position) => {
    console.log('Position closed:', position);
});

await bot.start();
```

---

## ⚠️ Important Notes

1. **Security**: Never share your private keys or commit them to version control
2. **Testing**: Always test on devnet before using on mainnet
3. **Risk Management**: Set appropriate stop losses and position sizes
4. **Monitoring**: Monitor bot performance and market conditions regularly
5. **Updates**: Keep Solana packages updated for latest features and security fixes

---

## 📞 Support

For issues and questions:
- Check the logs in `./logs/` directory
- Review error messages in console output
- Ensure all environment variables are properly set
- Verify network connectivity and RPC endpoint status

---

*Generated on 2025-08-14T18:41:07.346Z*
