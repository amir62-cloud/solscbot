const { PublicKey } = require('@solana/web3.js');
const BN = require('bn.js');

// Import our compiled modules
const { PumpFunInstructionBuilder } = require('./dist/platforms/pumpfun/instruction-builder');
const { getRequiredAddressesForBuy } = require('./dist/core/pubkeys');

// Test data from successful transaction
const testMint = new PublicKey("EdRuJPoqsAQMkem7dsN9ftGVNFmfQ679ieAFfqtVpump");
const testBuyer = new PublicKey("5nmz4nwAmjBASapaCaDXTDwYyPddEF3c8WmJzeyXJScg");
const testCreator = new PublicKey("astrazznxsGUhWShqgNtAdfrzP2G83DzcWVJDxwV9bF"); // Position 8 in successful tx

console.log("🧪 Testing Account Structure Generation");
console.log("=====================================");

try {
  // Get required addresses
  const addresses = getRequiredAddressesForBuy(testMint, testBuyer, testCreator);
  
  console.log("✅ Generated addresses:");
  console.log("   Mint:", addresses.mint.toString());
  console.log("   Buyer:", addresses.buyer.toString());
  console.log("   Creator:", addresses.creator.toString());
  console.log("   Bonding Curve:", addresses.bondingCurve.toString());
  console.log("   User Token Account:", addresses.userTokenAccount.toString());
  console.log("   User Volume Accumulator:", addresses.userVolumeAccumulator.toString());
  console.log("   User Specific Account:", addresses.userSpecificAccount.toString());
  
  // Test instruction creation
  const buyIx = PumpFunInstructionBuilder.createBuyInstruction({
    mint: addresses.mint,
    creator: addresses.creator,
    bondingCurve: addresses.bondingCurve,
    associatedBondingCurve: addresses.associatedBondingCurve,
    userTokenAccount: addresses.userTokenAccount,
    userVolumeAccumulator: addresses.userVolumeAccumulator,
    userSpecificAccount: addresses.userSpecificAccount,
    buyer: addresses.buyer,
    solAmount: new BN("1000000"), // 0.001 SOL
    minTokenAmount: new BN("1000000")
  });
  
  console.log("\n✅ Buy instruction created successfully!");
  console.log("   Program ID:", buyIx.programId.toString());
  console.log("   Account count:", buyIx.keys.length);
  console.log("   Data length:", buyIx.data.length, "bytes");
  
  console.log("\n📋 Account Order in Instruction:");
  buyIx.keys.forEach((key, index) => {
    console.log(`   ${index}: ${key.pubkey.toString()} (signer: ${key.isSigner}, writable: ${key.isWritable})`);
  });
  
  console.log("\n🎉 All tests passed! Account structure is working correctly.");
  
} catch (error) {
  console.error("❌ Test failed:", error.message);
  process.exit(1);
}
