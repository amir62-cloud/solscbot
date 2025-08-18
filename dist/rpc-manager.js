"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RPCManager = void 0;
const web3_js_1 = require("@solana/web3.js");
const events_1 = require("events");
const config_1 = require("./config");
/**
 * Simple singleton RPC Manager
 * مدیریت ساده و مرکزی RPC
 */
class RPCManager extends events_1.EventEmitter {
    constructor(rpcUrl) {
        super();
        this.connection = null;
        const envUrl = process.env.SOLANA_RPC_URL || config_1.CONFIG.RPC_URL;
        this.currentUrl = rpcUrl || envUrl;
        console.log(`🔗 RPC Manager initialized with: ${this.currentUrl}`);
    }
    static getInstance(rpcUrl) {
        if (!this.instance) {
            this.instance = new RPCManager(rpcUrl);
        }
        return this.instance;
    }
    getConnection() {
        if (!this.connection) {
            this.connection = new web3_js_1.Connection(this.currentUrl, {
                commitment: 'confirmed',
                disableRetryOnRateLimit: false,
            });
            console.log(`✅ Connection established to: ${this.currentUrl}`);
            this.emit('connected', { endpoint: this.currentUrl });
        }
        return this.connection;
    }
    setEndpoint(url) {
        if (url && url !== this.currentUrl) {
            this.currentUrl = url;
            this.connection = null; // Will recreate on next getConnection()
            console.log(`🔄 RPC endpoint changed to: ${url}`);
            this.emit('endpointChanged', { endpoint: url });
        }
    }
    disconnect() {
        this.connection = null;
        this.emit('disconnected');
        console.log('🔌 RPC connection closed');
    }
}
exports.RPCManager = RPCManager;
RPCManager.instance = null;
//# sourceMappingURL=rpc-manager.js.map