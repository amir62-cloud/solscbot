const { Connection, PublicKey, Keypair } = require('@solana/web3.js');
const BN = require('bn.js');

async function simpleTest() {
  try {
    console.log("🔄 Starting simple test...");
    
    // Import modules
    const { PumpFunInstructionBuilder } = require('./dist/platforms/pumpfun/instruction-builder');
    const { getRequiredAddressesForBuy } = require('./dist/core/pubkeys');
    
    console.log("✅ Modules imported successfully");
    
    // Test data
    const mint = new PublicKey("EdRuJPoqsAQMkem7dsN9ftGVNFmfQ679ieAFfqtVpump");
    const buyer = Keypair.generate();
    
    console.log("📊 Test data created");
    console.log("Mint:", mint.toString());
    console.log("Buyer:", buyer.publicKey.toString());
    
    // Get addresses
    const addresses = await getRequiredAddressesForBuy(
      buyer.publicKey,
      mint,
      new BN(1000000),
      new BN(1)
    );
    
    console.log("✅ Addresses calculated");
    
    // Create instruction
    const instruction = PumpFunInstructionBuilder.createBuyInstruction(addresses);
    
    console.log("✅ Instruction created!");
    console.log("Accounts count:", instruction.keys.length);
    
    return true;
    
  } catch (error) {
    console.error("❌ Error:", error.message);
    console.error("Stack:", error.stack);
    return false;
  }
}

simpleTest().then(result => {
  console.log("Test result:", result);
  process.exit(result ? 0 : 1);
}).catch(err => {
  console.error("Test failed:", err);
  process.exit(1);
});
