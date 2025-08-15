// 🎯 REAL-TIME NEW TOKEN DETECTOR - PROFESSIONAL VERSION
// Detects only truly NEW tokens (initializeMint2 + createAccount in same transaction)
import { Connection, PublicKey } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID } from '@solana/spl-token';
export default class RealTimeNewTokenDetector {
    constructor(httpUrl, wsUrl, pumpProgramId = '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P') {
        // Use same endpoints to avoid mismatch
        this.connection = new Connection(httpUrl, {
            commitment: 'confirmed',
            wsEndpoint: wsUrl
        });
        this.programId = new PublicKey(pumpProgramId);
        this.subscriptionId = null;
        this.seenSignatures = new Set();
        console.log('🎯 Real-Time New Token Detector initialized');
        console.log('📡 Program ID:', pumpProgramId);
    }
    async start(onNewTokenCallback) {
        if (this.subscriptionId !== null) {
            console.log('⚠️ Detector already running');
            return;
        }
        console.log('🚀 Starting real-time token detection...');
        // Listen to ALL program logs in real-time
        this.subscriptionId = this.connection.onLogs(this.programId, async (logs, context) => {
            try {
                const signature = logs.signature;
                if (!signature || this.seenSignatures.has(signature))
                    return;
                this.seenSignatures.add(signature);
                // Get full transaction details immediately
                const transaction = await this.connection.getParsedTransaction(signature, {
                    maxSupportedTransactionVersion: 0,
                    commitment: 'confirmed',
                });
                if (!transaction)
                    return;
                // Analyze if this is a NEW token creation
                const tokenInfo = this.analyzeNewTokenCreation(transaction);
                if (tokenInfo.isNewToken) {
                    const blockTime = transaction.blockTime || Math.floor(Date.now() / 1000);
                    const ageSeconds = Math.max(0, Math.floor(Date.now() / 1000) - blockTime);
                    // Call the callback with detailed token info
                    await onNewTokenCallback({
                        signature,
                        mint: tokenInfo.mint,
                        isNew: true,
                        blockTime,
                        ageSeconds,
                        slot: context.slot,
                        logs: logs.logs || [],
                        tokenInfo
                    });
                }
            }
            catch (error) {
                // Silent error handling to avoid spam
            }
        }, 'confirmed');
        console.log('✅ Real-time detector started (subscription ID:', this.subscriptionId + ')');
    }
    async stop() {
        if (this.subscriptionId !== null) {
            try {
                await this.connection.removeOnLogsListener(this.subscriptionId);
                console.log('🛑 Unsubscribed from logs (ID:', this.subscriptionId + ')');
            }
            finally {
                this.subscriptionId = null;
            }
        }
    }
    // 🔍 Analyze transaction for NEW token creation patterns
    analyzeNewTokenCreation(transaction) {
        let mintAddress = null;
        let hasInitializeMint = false;
        let hasCreateAccount = false;
        let hasPumpFunInteraction = false;
        const processInstruction = (instruction) => {
            if (!instruction)
                return;
            // Check for parsed instructions
            if (instruction.parsed) {
                const program = instruction.program;
                const parsed = instruction.parsed;
                // Look for initializeMint or initializeMint2
                if (program === 'spl-token' && parsed) {
                    if (parsed.type === 'initializeMint' || parsed.type === 'initializeMint2') {
                        if (parsed.info && parsed.info.mint) {
                            mintAddress = parsed.info.mint;
                            hasInitializeMint = true;
                            console.log('🔍 Found initializeMint:', mintAddress.substring(0, 20) + '...');
                        }
                    }
                }
                // Look for createAccount for the same mint
                if (program === 'system' && parsed) {
                    if (parsed.type === 'createAccount' && parsed.info) {
                        if (mintAddress && parsed.info.newAccount === mintAddress) {
                            hasCreateAccount = true;
                            console.log('🔍 Found createAccount for mint:', mintAddress.substring(0, 20) + '...');
                        }
                    }
                }
            }
            // Check for pump.fun program interaction
            if (instruction.programId) {
                const programId = typeof instruction.programId === 'string'
                    ? instruction.programId
                    : instruction.programId.toBase58();
                if (programId === this.programId.toBase58()) {
                    hasPumpFunInteraction = true;
                }
            }
        };
        // Process all instructions
        const message = transaction.transaction.message;
        // Process outer instructions
        if (message.instructions) {
            for (const instruction of message.instructions) {
                processInstruction(instruction);
            }
        }
        // Process inner instructions
        if (transaction.meta && transaction.meta.innerInstructions) {
            for (const innerGroup of transaction.meta.innerInstructions) {
                if (innerGroup.instructions) {
                    for (const instruction of innerGroup.instructions) {
                        processInstruction(instruction);
                    }
                }
            }
        }
        // A token is NEW if:
        // 1. Has initializeMint/initializeMint2
        // 2. Has createAccount for the same mint
        // 3. Has pump.fun program interaction
        const isNewToken = hasInitializeMint && hasCreateAccount && hasPumpFunInteraction && mintAddress;
        if (isNewToken) {
            console.log('🎯 NEW TOKEN CONFIRMED!');
            console.log('   ├─ Mint:', mintAddress.substring(0, 20) + '...');
            console.log('   ├─ InitializeMint: ✅');
            console.log('   ├─ CreateAccount: ✅');
            console.log('   └─ PumpFun Interaction: ✅');
        }
        return {
            isNewToken,
            mint: mintAddress,
            hasInitializeMint,
            hasCreateAccount,
            hasPumpFunInteraction
        };
    }
    // 🧹 Clean up old signatures to prevent memory leak
    cleanupOldSignatures() {
        if (this.seenSignatures.size > 10000) {
            const oldSignatures = Array.from(this.seenSignatures).slice(0, 5000);
            for (const sig of oldSignatures) {
                this.seenSignatures.delete(sig);
            }
            console.log('🧹 Cleaned up old signatures');
        }
    }
}
//# sourceMappingURL=real-time-new-token-detector.mjs.map