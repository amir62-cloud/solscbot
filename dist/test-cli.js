"use strict";
/**
 * 🧪 CLI Test Tool for PumpFun Sniper Bot
 * Test buy/sell functionality manually
 */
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
exports.TestCLI = void 0;
const dotenv = __importStar(require("dotenv"));
const bot_manager_1 = require("./bot-manager");
const config_1 = require("./config");
// Load environment variables
dotenv.config();
class TestCLI {
    constructor() {
        this.botManager = null;
    }
    async initialize() {
        console.log('🚀 Initializing Bot Manager for testing...');
        this.botManager = new bot_manager_1.BotManager({
            rpcUrl: process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
            walletPrivateKey: process.env.SOLANA_PRIVATE_KEY || '',
            profitTarget: 2.0,
            stopLoss: 0.5,
            buyAmount: config_1.CONFIG.TRADE_AMOUNT || 0.01,
            slippage: 0.05,
            maxRetries: 3,
            retryDelay: 1000,
            monitoringEnabled: true,
            ataReclaimEnabled: true
        });
        await this.botManager.initialize();
        console.log('✅ Bot Manager initialized');
    }
    async testBuy(tokenAddress, amount = 0.01) {
        if (!this.botManager) {
            throw new Error('Bot not initialized');
        }
        console.log(`🔥 Testing buy: ${tokenAddress} with ${amount} SOL`);
        const result = await this.botManager.buyToken(tokenAddress, amount);
        if (result.success) {
            console.log('✅ Buy successful:', {
                signature: result.signature,
                amount: result.amount,
                price: result.price
            });
        }
        else {
            console.log('❌ Buy failed:', result.error);
        }
        return result;
    }
    async testSell(tokenAddress, percent = 100) {
        if (!this.botManager) {
            throw new Error('Bot not initialized');
        }
        console.log(`💸 Testing sell: ${tokenAddress} - ${percent}%`);
        const result = await this.botManager.sellToken(tokenAddress, percent);
        if (result.success) {
            console.log('✅ Sell successful:', {
                signature: result.signature
            });
        }
        else {
            console.log('❌ Sell failed:', result.error);
        }
        return result;
    }
    async showPositions() {
        if (!this.botManager) {
            throw new Error('Bot not initialized');
        }
        const positions = this.botManager.getPositions();
        console.log('📊 Current Positions:');
        if (positions.length === 0) {
            console.log('   No active positions');
        }
        else {
            positions.forEach((pos, index) => {
                console.log(`   ${index + 1}. ${pos.tokenAddress}`);
                console.log(`      Amount: ${pos.amount}`);
                console.log(`      Avg Price: ${pos.averagePrice}`);
                if (pos.currentValue) {
                    console.log(`      Current Value: ${pos.currentValue}`);
                }
                console.log('');
            });
        }
        return positions;
    }
    async run() {
        const args = process.argv.slice(2);
        const command = args[0];
        try {
            await this.initialize();
            switch (command) {
                case 'buy':
                    if (!args[1]) {
                        console.log('Usage: npm run test-cli buy <token_address> [amount]');
                        return;
                    }
                    await this.testBuy(args[1], args[2] ? parseFloat(args[2]) : 0.01);
                    break;
                case 'sell':
                    if (!args[1]) {
                        console.log('Usage: npm run test-cli sell <token_address> [percent]');
                        return;
                    }
                    await this.testSell(args[1], args[2] ? parseFloat(args[2]) : 100);
                    break;
                case 'positions':
                    await this.showPositions();
                    break;
                default:
                    console.log(`
🧪 PumpFun Sniper Bot Test CLI

Commands:
  buy <token_address> [amount]     - Test buy operation
  sell <token_address> [percent]   - Test sell operation (default: 100%)
  positions                        - Show current positions

Examples:
  npm run test-cli buy EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v 0.01
  npm run test-cli sell EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v 50
  npm run test-cli positions
          `);
            }
        }
        catch (error) {
            console.error('❌ Error:', error);
        }
    }
}
exports.TestCLI = TestCLI;
// Run if called directly
if (require.main === module) {
    const cli = new TestCLI();
    cli.run().catch(console.error);
}
//# sourceMappingURL=test-cli.js.map