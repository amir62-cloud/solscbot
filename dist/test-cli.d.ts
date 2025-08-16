/**
 * 🧪 CLI Test Tool for PumpFun Sniper Bot
 * Test buy/sell functionality manually
 */
declare class TestCLI {
    private botManager;
    initialize(): Promise<void>;
    testBuy(tokenAddress: string, amount?: number): Promise<import("./bot-manager").TradeResult>;
    testSell(tokenAddress: string, percent?: number): Promise<{
        success: boolean;
        signature?: string;
        solReceived?: number;
        error?: string;
    }>;
    showPositions(): Promise<{
        tokenAddress: string;
        amount: number;
        averagePrice: number;
        currentValue?: number;
    }[]>;
    run(): Promise<void>;
}
export { TestCLI };
