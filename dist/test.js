"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const web3_js_1 = require("@solana/web3.js");
const enhanced_detector_1 = require("./enhanced-detector");
const executor_1 = require("./core/executor");
const trader_1 = require("./core/trader");
const dotenv = __importStar(require("dotenv"));
const config_1 = require("./config");
// Load environment variables
dotenv.config();
// Validate required environment variables
if (!process.env.PRIVATE_KEY || !process.env.RPC_ENDPOINT) {
    console.error('Missing required environment variables (PRIVATE_KEY, RPC_ENDPOINT)');
    process.exit(1);
}
async function test() {
    try {
        // Initialize connection and wallet
        const connection = new web3_js_1.Connection(process.env.RPC_ENDPOINT || 'https://api.mainnet-beta.solana.com', 'confirmed');
        // Use temporary wallet for testing if no private key is provided
        let wallet;
        try {
            if (process.env.PRIVATE_KEY && process.env.PRIVATE_KEY !== 'YOUR_PRIVATE_KEY_HERE') {
                wallet = web3_js_1.Keypair.fromSecretKey(Buffer.from(process.env.PRIVATE_KEY, 'base64'));
            }
            else {
                console.log('No valid private key found, generating temporary wallet for test...');
                wallet = web3_js_1.Keypair.generate();
            }
        }
        catch (error) {
            console.log('Invalid private key, generating temporary wallet for test...');
            wallet = web3_js_1.Keypair.generate();
        }
        console.log('Starting Pump.fun bot test...');
        // Initialize enhanced detector
        const enhancedDetector = new enhanced_detector_1.EnhancedTokenDetector();
        const executor = executor_1.OrderExecutor.getInstance(connection, wallet);
        const trader = trader_1.Trader.getInstance(executor);
        // Setup trading parameters
        console.log('Trading Parameters:');
        console.log(`- Take Profit: ${config_1.TRADING.TAKE_PROFIT}%`);
        console.log(`- Stop Loss: ${config_1.TRADING.STOP_LOSS}%`);
        console.log(`- Max Slippage: ${config_1.TRADING.MAX_SLIPPAGE}%`);
        console.log(`- Execution Timeout: ${config_1.TRADING.EXECUTION_TIMEOUT}ms`);
        // Set up event handling for enhanced detector
        enhancedDetector.on('newTokenDetected', async (result) => {
            console.log('\n🚨 New token detected!');
            console.log(`Token: ${result.tokenMint}`);
            console.log(`Signature: ${result.signature}`);
            console.log(`Timestamp: ${new Date().toISOString()}`);
            try {
                // Here you could add trading logic if needed
                console.log('Processing token detection...');
            }
            catch (error) {
                console.error('Error handling token detection:', error);
            }
        });
        enhancedDetector.on('tokenAddedToBuyList', async (data) => {
            console.log('\n🎯 Token added to buy list:');
            console.log(`Token: ${data.tokenMint}`);
            console.log(`Priority: ${data.priority}`);
        });
        enhancedDetector.on('error', (error) => {
            console.error('Enhanced detector error:', error);
        });
        // Initialize enhanced detector
        console.log('\nInitializing enhanced token detector...');
        await enhancedDetector.startLogMonitoring();
        console.log('Enhanced detector initialized successfully');
        // Setup graceful shutdown
        process.on('SIGINT', async () => {
            console.log('\nReceived SIGINT. Cleaning up...');
            await enhancedDetector.stopLogMonitoring();
            executor.cleanup();
            trader.cleanup();
            process.exit(0);
        });
    }
    catch (error) {
        console.error('Test failed:', error);
        process.exit(1);
    }
}
// Run the test
console.log('\n=== Starting Pump.fun Bot Test ===\n');
test().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});
test();
//# sourceMappingURL=test.js.map