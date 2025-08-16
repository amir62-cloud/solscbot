"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const web3_js_1 = require("@solana/web3.js");
const rpc_manager_1 = require("./rpc-manager");
const PUMP_FUN_PROGRAM_ID = new web3_js_1.PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');
async function getLatestPumpFunTokens() {
    console.log('🔍 Detecting latest PumpFun token launches...\n');
    try {
        const rpcManager = rpc_manager_1.RPCManager.getInstance();
        const connection = rpcManager.getConnection();
        console.log('📡 Connected to RPC:', connection.rpcEndpoint);
        // Get recent transactions for PumpFun program
        const signatures = await connection.getSignaturesForAddress(PUMP_FUN_PROGRAM_ID, {
            limit: 50
        });
        console.log(`📈 Found ${signatures.length} recent transactions\n`);
        const tokenAddresses = new Set();
        let processed = 0;
        for (const signatureInfo of signatures) {
            if (tokenAddresses.size >= 5)
                break;
            try {
                const transaction = await connection.getTransaction(signatureInfo.signature, {
                    maxSupportedTransactionVersion: 0
                });
                if (transaction?.meta?.postTokenBalances) {
                    for (const balance of transaction.meta.postTokenBalances) {
                        if (balance.mint && !tokenAddresses.has(balance.mint)) {
                            tokenAddresses.add(balance.mint);
                            console.log(`🪙 Token ${tokenAddresses.size}: ${balance.mint}`);
                            if (tokenAddresses.size >= 5)
                                break;
                        }
                    }
                }
                processed++;
                if (processed % 10 === 0) {
                    console.log(`⏳ Processed ${processed} transactions...`);
                }
            }
            catch (error) {
                // Skip failed transactions
                continue;
            }
        }
        console.log(`\n✅ Successfully detected ${tokenAddresses.size} latest PumpFun tokens!`);
    }
    catch (error) {
        console.error('❌ Error detecting tokens:', error);
    }
}
if (require.main === module) {
    getLatestPumpFunTokens().catch(console.error);
}
//# sourceMappingURL=get-latest-tokens.js.map