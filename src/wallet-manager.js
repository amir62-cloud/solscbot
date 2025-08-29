"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WalletManager = void 0;
const web3_js_1 = require("@solana/web3.js");
const bs58_1 = __importDefault(require("bs58"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
class WalletManager {
    constructor() {
        this.keypairs = [];
        this.loadWalletsFromEnv();
    }
    loadWalletsFromEnv() {
        console.log('🔐 Loading wallets from environment variables...');
        const privateKeys = [];
        const mainPrivateKey = process.env.SOLANA_PRIVATE_KEY;
        if (mainPrivateKey) {
            privateKeys.push(mainPrivateKey);
            console.log('✅ Main SOLANA_PRIVATE_KEY found');
        }
        for (let i = 1;; i++) {
            const keyName = `PRIVATE_KEY_${i}`;
            const privateKey = process.env[keyName];
            if (privateKey) {
                privateKeys.push(privateKey);
            }
            else {
                break;
            }
        }
        if (privateKeys.length === 0) {
            console.warn('⚠️ No private keys found. Ensure SOLANA_PRIVATE_KEY or PRIVATE_KEY_{i} format keys are set in your .env file.');
            return;
        }
        for (const pk of privateKeys) {
            try {
                let keypair;
                if (this.isBase64(pk)) {
                    const secretKeyBuffer = Buffer.from(pk, 'base64');
                    keypair = web3_js_1.Keypair.fromSecretKey(secretKeyBuffer);
                    console.log('🔑 Parsed Base64 format private key');
                }
                else {
                    keypair = web3_js_1.Keypair.fromSecretKey(bs58_1.default.decode(pk));
                    console.log('🔑 Parsed Base58 format private key');
                }
                this.keypairs.push(keypair);
                console.log(`✅ Wallet loaded successfully: ${keypair.publicKey.toBase58()}`);
            }
            catch (error) {
                console.error(`❌ Failed to load a wallet. Check if the private key is a valid Base58 string. Error:`, error);
            }
        }
        if (this.keypairs.length === 0) {
            console.error("🚨 CRITICAL: No valid wallets were loaded. The bot cannot proceed with trading.");
        }
    }
    getKeypairs() {
        return this.keypairs;
    }
    hasWallets() {
        return this.keypairs.length > 0;
    }
    isBase64(str) {
        try {
            const buffer = Buffer.from(str, 'base64');
            return buffer.length === 64 && Buffer.from(buffer.toString('base64'), 'base64').equals(buffer);
        }
        catch {
            return false;
        }
    }
}
exports.WalletManager = WalletManager;
//# sourceMappingURL=wallet-manager.js.map