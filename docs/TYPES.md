# 🔤 TypeScript Type Definitions

## Core Types

```typescript
// Token Information
interface TokenInfo {
    address: string;
    symbol: string;
    name: string;
    decimals: number;
    totalSupply: number;
    createdAt: Date;
    creator: string;
    initialPrice: number;
    currentPrice: number;
    marketCap: number;
    liquiditySOL: number;
    volume24h: number;
}

// Trading Position
interface Position {
    id: string;
    tokenAddress: string;
    tokenSymbol: string;
    amountSOL: number;
    amountTokens: number;
    entryPrice: number;
    currentPrice: number;
    pnl: number;
    pnlPercentage: number;
    openedAt: Date;
    isActive: boolean;
}

// Trade Result
interface TradeResult {
    success: boolean;
    transactionSignature?: string;
    error?: string;
    amountIn: number;
    amountOut: number;
    priceImpact: number;
    fees: number;
    executionTime: number;
}

// Configuration
interface BotConfig {
    privateKey: string;
    rpcEndpoint: string;
    buyAmountSOL: number;
    maxPositions: number;
    takeProfitPercentage: number;
    stopLossPercentage: number;
    slippageTolerance: number;
    enableTelegram?: boolean;
    telegramToken?: string;
    telegramChatId?: string;
}

// Performance Metrics
interface PerformanceMetrics {
    totalTrades: number;
    successfulTrades: number;
    failedTrades: number;
    totalProfit: number;
    totalLoss: number;
    winRate: number;
    averageProfit: number;
    averageLoss: number;
    maxDrawdown: number;
    sharpeRatio: number;
    uptime: number;
}

// Network Status
interface NetworkStatus {
    isConnected: boolean;
    latency: number;
    lastUpdate: Date;
    endpoint: string;
    cluster: 'mainnet-beta' | 'devnet' | 'testnet';
}
```

---

*Generated on 2025-08-14T18:41:07.348Z*
