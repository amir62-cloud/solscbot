const { Connection, PublicKey, Keypair } = require('@solana/web3.js');
const fs = require('fs');

async function checkWalletFromJson() {
  try {
    console.log("🔍 Loading wallet from wallet-private-key.json...");
    
    // Read private key from JSON file
    const privateKeyArray = JSON.parse(fs.readFileSync('./wallet-private-key.json', 'utf8'));
    console.log(`✅ Private key array loaded, length: ${privateKeyArray.length}`);
    
    if (privateKeyArray.length !== 64) {
      throw new Error(`Invalid private key length: ${privateKeyArray.length}, expected 64`);
    }
    
    // Convert array to Uint8Array
    const privateKeyUint8 = new Uint8Array(privateKeyArray);
    
    // Create keypair from private key
    const wallet = Keypair.fromSecretKey(privateKeyUint8);
    console.log(`🔑 Wallet created successfully`);
    console.log(`📍 Public Key: ${wallet.publicKey.toString()}`);
    
    // Connect to Solana
    const connection = new Connection("https://api.mainnet-beta.solana.com", 'confirmed');
    console.log("🌐 Connected to Solana mainnet");
    
    // Check balance
    const balance = await connection.getBalance(wallet.publicKey);
    const balanceSOL = balance / 1e9;
    
    console.log("\n💰 Wallet Balance:");
    console.log(`   Lamports: ${balance.toLocaleString()}`);
    console.log(`   SOL: ${balanceSOL.toFixed(6)}`);
    console.log(`   USD (approx): $${(balanceSOL * 20).toFixed(2)} (assuming $20/SOL)`);
    
    // Check if enough for trade (0.0006 SOL)
    const tradeAmount = 0.0006;
    console.log(`\n🎯 Requested trade amount: ${tradeAmount} SOL`);
    
    if (balanceSOL >= tradeAmount) {
      console.log("✅ Sufficient balance for trade!");
      return { success: true, wallet, balance: balanceSOL };
    } else {
      console.log("❌ Insufficient balance for trade");
      console.log(`   Need: ${tradeAmount} SOL`);
      console.log(`   Have: ${balanceSOL} SOL`);
      console.log(`   Short: ${(tradeAmount - balanceSOL).toFixed(6)} SOL`);
      return { success: false, reason: "Insufficient balance" };
    }
    
  } catch (error) {
    console.error("❌ Error checking wallet:", error.message);
    if (error.stack) {
      console.error("Stack:", error.stack);
    }
    return { success: false, reason: error.message };
  }
}

checkWalletFromJson().then(result => {
  console.log("\n" + "=".repeat(50));
  if (result.success) {
    console.log("🎉 Wallet check PASSED - Ready for trading!");
  } else {
    console.log(`💥 Wallet check FAILED: ${result.reason}`);
  }
  process.exit(result.success ? 0 : 1);
}).catch(err => {
  console.error("Fatal error:", err);
  process.exit(1);
});
