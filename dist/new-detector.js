"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PumpDetector = void 0;
const web3_js_1 = require("@solana/web3.js");
// Correct pump.fun program ID
const PUMP_FUN_PROGRAM = new web3_js_1.PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');
class PumpDetector {
    constructor(rpcHttpUrl, wsUrl, pumpProgramId) {
        this.subscriptionId = null;
        this.commitment = 'confirmed';
        // Use wsUrl if provided for real-time logs
        this.connection = new web3_js_1.Connection(rpcHttpUrl, {
            commitment: this.commitment,
            wsEndpoint: wsUrl,
        });
        this.programId = pumpProgramId ? new web3_js_1.PublicKey(pumpProgramId) : PUMP_FUN_PROGRAM;
    }
    async start(onNewToken) {
        if (this.subscriptionId !== null)
            return;
        console.log(`🎯 Starting PumpDetector with program: ${this.programId.toBase58()}`);
        const cb = async (logs, ctx) => {
            try {
                const signature = logs.signature;
                const slot = ctx.slot;
                const logLines = logs.logs || [];
                // Extract mint from logs using common patterns
                const mintFromLog = this.extractMintFromLogs(logLines);
                // Call the callback with new token event
                await onNewToken({
                    signature,
                    slot,
                    logs: logLines,
                    mint: mintFromLog,
                });
            }
            catch (error) {
                // Silent error handling to avoid spam
                console.error('Error in logs callback:', error);
            }
        };
        try {
            this.subscriptionId = this.connection.onLogs(this.programId, cb, this.commitment);
            console.log(`✅ Subscribed to logs for program: ${this.programId.toBase58()}`);
            console.log(`📡 Subscription ID: ${this.subscriptionId}`);
        }
        catch (error) {
            console.error('❌ Failed to subscribe to logs:', error);
            throw error;
        }
    }
    async stop() {
        if (this.subscriptionId !== null) {
            try {
                await this.connection.removeOnLogsListener(this.subscriptionId);
                console.log(`🛑 Unsubscribed from logs (ID: ${this.subscriptionId})`);
            }
            catch (error) {
                console.error('Error removing logs listener:', error);
            }
            finally {
                this.subscriptionId = null;
            }
        }
    }
    extractMintFromLogs(logs) {
        // Common patterns for mint addresses in pump.fun logs
        const mintRegexes = [
            // Pattern: "Program log: mint: <pubkey>"
            /mint[:=]\s*([1-9A-HJ-NP-Za-km-z]{32,44})/i,
            // Pattern: "Program log: token_mint=<pubkey>"
            /token[_-]?mint[:=]\s*([1-9A-HJ-NP-Za-km-z]{32,44})/i,
            // Pattern: "Program log: new_token: <pubkey>"
            /new[_-]?token[:=]\s*([1-9A-HJ-NP-Za-km-z]{32,44})/i,
            // Pattern: "Program log: created <pubkey>"
            /created[:=]?\s*([1-9A-HJ-NP-Za-km-z]{32,44})/i,
            // General Solana pubkey pattern
            /([1-9A-HJ-NP-Za-km-z]{32,44})/g,
        ];
        for (const line of logs) {
            // Skip system program logs
            if (line.includes('11111111111111111111111111111111'))
                continue;
            if (line.includes('ComputeBudget111111111111111111111111111111'))
                continue;
            for (const rx of mintRegexes) {
                const matches = line.match(rx);
                if (matches) {
                    const potentialMint = matches[1] || matches[0];
                    // Basic validation - should be a valid base58 string of correct length
                    if (potentialMint && potentialMint.length >= 32 && potentialMint.length <= 44) {
                        try {
                            // Try to create PublicKey to validate
                            new web3_js_1.PublicKey(potentialMint);
                            return potentialMint;
                        }
                        catch {
                            // Invalid public key, continue
                            continue;
                        }
                    }
                }
            }
        }
        return null;
    }
    // Helper method to check if detector is running
    isRunning() {
        return this.subscriptionId !== null;
    }
    // Get program ID being monitored
    getProgramId() {
        return this.programId.toBase58();
    }
}
exports.PumpDetector = PumpDetector;
exports.default = PumpDetector;
//# sourceMappingURL=new-detector.js.map