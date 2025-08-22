/**
 * 🚀 Main entry point for the Solana Sniper Bot
 * 🔥 Mode: WebSocket Detection ONLY
 */
declare const EnhancedTokenDetector: any;
declare const CONFIG: any, validateConfig: any, getConfigSummary: any;
declare const BotManager: any;
declare const WalletManager: any;
declare const logger: {
    info: (message: string, data?: any) => void;
    error: (message: string, error?: any) => void;
    warn: (message: string) => void;
    timing: (phase: string, startTime: number) => number;
};
declare function main(): Promise<void>;
