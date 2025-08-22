"use strict";
/**
 * 🎯 WebSocket Token Detector
 * Detects new tokens using Solana WebSocket subscription
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnhancedTokenDetector = void 0;
const events_1 = require("events");
const web3_js_1 = require("@solana/web3.js");
const config_1 = require("./config");
class EnhancedTokenDetector extends events_1.EventEmitter {
    constructor() {
        super();
        this.subscriptionId = null;
        this.isRunning = false;
        this.detectedTokens = new Set();
        this.cleanupInterval = null;
        // Pump.fun program ID
        this.PUMP_PROGRAM_ID = new web3_js_1.PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');
        // Initialize connection using the first RPC endpoint and WebSocket endpoint
        const rpcUrl = config_1.CONFIG.RPC_HTTP_LIST[0];
        const wsUrl = config_1.CONFIG.RPC_WSS_LIST[0];
        this.connection = new web3_js_1.Connection(rpcUrl, {
            commitment: 'confirmed',
            wsEndpoint: wsUrl
        });
        // Setup cleanup interval to prevent memory leaks
        this.cleanupInterval = setInterval(() => {
            this.cleanupDetectedTokens();
        }, 10 * 60 * 1000); // Every 10 minutes
    }
    /**
     * Start WebSocket monitoring for new tokens
     */
    async startLogMonitoring() {
        if (this.isRunning) {
            console.log('🔄 WebSocket monitoring is already running');
            return;
        }
        console.log('�� Starting WebSocket token monitoring...');
        try {
            // Subscribe to program account changes for Pump.fun
            this.subscriptionId = this.connection.onProgramAccountChange(this.PUMP_PROGRAM_ID, (accountInfo, context) => {
                this.handleProgramAccountChange(accountInfo, context);
            }, {
                commitment: 'confirmed',
                encoding: 'base64'
            });
            this.isRunning = true;
            console.log('✅ WebSocket monitoring started');
            console.log('👀 Watching for Pump.fun token creation...');
        }
        catch (error) {
            console.error('❌ Failed to start WebSocket monitoring:', error);
            this.emit('error', error);
            throw error;
        }
    }
    /**
     * Stop WebSocket monitoring
     */
    async stopLogMonitoring() {
        if (!this.isRunning) {
            return;
        }
        console.log('🛑 Stopping WebSocket monitoring...');
        try {
            if (this.subscriptionId !== null) {
                await this.connection.removeProgramAccountChangeListener(this.subscriptionId);
                this.subscriptionId = null;
            }
            this.isRunning = false;
            console.log('✅ WebSocket monitoring stopped');
        }
        catch (error) {
            console.error('❌ Error stopping WebSocket monitoring:', error);
            this.emit('error', error);
        }
    }
    /**
     * Handle program account changes from WebSocket
     */
    handleProgramAccountChange(accountInfo, context) {
        var _a, _b;
        try {
            // Extract token information from account change
            const tokenAddress = (_a = accountInfo.accountId) === null || _a === void 0 ? void 0 : _a.toString();
            if (!tokenAddress)
                return;
            // Check if we've already detected this token
            if (this.detectedTokens.has(tokenAddress)) {
                return;
            }
            // Add to detected tokens set
            this.detectedTokens.add(tokenAddress);
            // Create token detection object
            const detection = {
                tokenAddress,
                transactionSignature: ((_b = context.slot) === null || _b === void 0 ? void 0 : _b.toString()) || 'unknown',
                blockTime: Date.now(),
                logType: 'websocket'
            };
            console.log(`🎯 New token detected via WebSocket: ${tokenAddress}`);
            // Emit the detection event
            this.emit('tokenDetected', detection);
        }
        catch (error) {
            console.error('❌ Error processing WebSocket account change:', error);
            this.emit('error', error);
        }
    }
    /**
     * Clean up old detected tokens to prevent memory leaks
     */
    cleanupDetectedTokens() {
        console.log(`🧹 Cleaning up detected tokens. Current count: ${this.detectedTokens.size}`);
        // Keep only recent tokens (clear all for now, but in production you might want to keep recent ones)
        this.detectedTokens.clear();
        console.log('✅ Token cleanup completed');
    }
    /**
     * Get current status
     */
    getStatus() {
        return {
            isRunning: this.isRunning,
            detectedCount: this.detectedTokens.size,
            subscriptionActive: this.subscriptionId !== null,
            rpcEndpoint: config_1.CONFIG.RPC_HTTP_LIST[0]
        };
    }
    /**
     * Clean up resources
     */
    destroy() {
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
            this.cleanupInterval = null;
        }
        this.stopLogMonitoring().catch(console.error);
    }
}
exports.EnhancedTokenDetector = EnhancedTokenDetector;
//# sourceMappingURL=enhanced-detector.js.map