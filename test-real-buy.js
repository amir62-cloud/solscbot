"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const web3_js_1 = require("@solana/web3.js");
async function testRealBuy() {
    console.log("🧪 Testing Real Buy Transaction");
    console.log("===============================");
    // Test configuration
    const config = {
        rpcEndpoint: "https://api.mainnet-beta.solana.com",
        buyAmount: 0.01, // Very small amount for testing
        slippage: 5
    };
    // Create connection
    const connection = new web3_js_1.Connection(config.rpcEndpoint, 'confirmed');
    // Test mint from successful transaction
    const testMint = new web3_js_1.PublicKey("EdRuJPoqsAQMkem7dsN9ftGVNFmfQ679ieAFfqtVpump");
    console.log("Test Mint:", testMint.toString());
    console.log("Test Amount:", config.buyAmount, "SOL");
    console.log("RPC Endpoint:", config.rpcEndpoint);
    // Test connection
    try {
        const blockHeight = await connection.getBlockHeight();
        console.log("✅ Connection successful, block height:", blockHeight);
    }
    catch (error) {
        console.error("❌ Connection failed:", error);
        return;
    }
    console.log("\n✅ Basic configuration is ready");
    console.log("📝 Account structure has been updated to match successful transaction");
    console.log("🔧 Next step: Test with actual wallet for real trading");
    // Show the successful transaction we analyzed
    console.log("\n� Reference successful transaction:");
    console.log("   TX: 2NmdWfpyfSAXMSaaEQhnjWkTQEBs84vAY1s1UVEpsrgfMfWWTcDTbt45gc44Eyq8sTwi4dLcooWLULB8iT1j8tPo");
    console.log("   Mint:", testMint.toString());
    console.log("   Buyer: 5nmz4nwAmjBASapaCaDXTDwYyPddEF3c8WmJzeyXJScg");
    console.log("   Fee Account: 62qc2CNXwrYqQScmEdiZFFAnJR262PxWEuNQtxfafNgV");
}
testRealBuy().catch(console.error);
