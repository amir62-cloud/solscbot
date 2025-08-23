const { Connection, PublicKey, Keypair, Transaction, sendAndConfirmTransaction } = require('@solana/web3.js');
const { createAssociatedTokenAccountInstruction, getAssociatedTokenAddress } = require('@solana/spl-token');
const { PumpFunInstructionBuilder } = require('./dist/platforms/pumpfun/instruction-builder');
const { getRequiredAddressesForBuy } = require('./dist/core/pubkeys');
const BN = require('bn.js');
const fs = require('fs');

async function realPumpFunTrade() {
  console.log("🚀 REAL PUMP.FUN TRADE EXECUTION");
  console.log("================================================================================");
  
  try {
    // 1. Load wallet from JSON
    console.log("🔑 Loading wallet...");
    const privateKeyArray = JSON.parse(fs.readFileSync('./wallet-private-key.json', 'utf8'));
    const wallet = Keypair.fromSecretKey(new Uint8Array(privateKeyArray));
    console.log(`✅ Wallet loaded: ${wallet.publicKey.toString()}`);
    
    // 2. Connect to Solana
    const connection = new Connection("https://api.mainnet-beta.solana.com", 'confirmed');
    console.log("🌐 Connected to Solana mainnet");
    
    // 3. Check balance
    const balance = await connection.getBalance(wallet.publicKey);
    const balanceSOL = balance / 1e9;
    console.log(`💰 Current balance: ${balanceSOL.toFixed(6)} SOL`);
    
    // 4. Trade parameters
    const tradeAmountSOL = 0.0006; // 0.0006 SOL as requested
    const tradeAmountLamports = new BN(tradeAmountSOL * 1e9);
    const minTokenAmount = new BN(1); // Minimum 1 token
    
    // Use exact mint from successful buy transaction 587vRYiSJC9LyeVFNrmRYA2tap3gxKYAusfVyfWmAffoBy1rxKJyZBU4sF2q96hH2SdfjGiuH3SopRejtxDBqwCG
    const mint = new PublicKey("ErtkNp4t45CSjBVYrJx1jaLr6P8RRtZPvXizshnwpump");
    
    console.log("\n📊 Trade Setup:");
    console.log(`   🪙 Token Mint: ${mint.toString()}`);
    console.log(`   💰 Trade Amount: ${tradeAmountSOL} SOL (${tradeAmountLamports.toString()} lamports)`);
    console.log(`   📉 Min Tokens: ${minTokenAmount.toString()}`);
    
    // 5. Get required addresses
    console.log("\n🔄 Step 1: Calculating addresses...");
    const addresses = await getRequiredAddressesForBuy(
      wallet.publicKey,
      mint,
      tradeAmountLamports,
      minTokenAmount
    );
    
    console.log("✅ Addresses calculated:");
    console.log(`   🔗 Bonding Curve: ${addresses.bondingCurve.toString()}`);
    console.log(`   🔗 Associated Bonding Curve: ${addresses.associatedBondingCurve.toString()}`);
    console.log(`   🔗 User Token Account: ${addresses.userTokenAccount.toString()}`);
    
    // 6. Check if User Token Account exists
    console.log("\n🔄 Step 2: Checking User Token Account...");
    const userTokenAccountInfo = await connection.getAccountInfo(addresses.userTokenAccount);
    
    // 7. Create buy instruction
    console.log("\n🔄 Step 3: Creating buy instruction...");
    const buyInstruction = PumpFunInstructionBuilder.createBuyInstruction(addresses);
    console.log(`✅ Instruction created with ${buyInstruction.keys.length} accounts`);
    
    // 8. Build transaction
    console.log("\n🔄 Step 4: Building transaction...");
    const transaction = new Transaction();
    
    // Add create ATA instruction if account doesn't exist
    if (!userTokenAccountInfo) {
      console.log("⚠️  User Token Account not found - creating ATA instruction...");
      const createATAInstruction = createAssociatedTokenAccountInstruction(
        wallet.publicKey, // payer
        addresses.userTokenAccount, // ata
        wallet.publicKey, // owner
        mint // mint
      );
      transaction.add(createATAInstruction);
      console.log("✅ Create ATA instruction added");
    } else {
      console.log("✅ User Token Account already exists");
    }
    
    transaction.add(buyInstruction);
    
    // Get recent blockhash
    const { blockhash } = await connection.getLatestBlockhash('finalized');
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = wallet.publicKey;
    
    console.log(`✅ Transaction built with blockhash: ${blockhash}`);
    
    // 9. Simulate transaction first
    console.log("\n🔄 Step 5: Simulating transaction...");
    const simulation = await connection.simulateTransaction(transaction);
    
    if (simulation.value.err) {
      console.error("❌ Simulation failed:", simulation.value.err);
      console.error("Logs:", simulation.value.logs);
      throw new Error(`Transaction simulation failed: ${JSON.stringify(simulation.value.err)}`);
    }
    
    console.log("✅ Simulation successful!");
    console.log(`   ⛽ Compute units used: ${simulation.value.unitsConsumed}`);
    if (simulation.value.logs) {
      console.log("   📝 Logs:", simulation.value.logs.slice(-3)); // Show last 3 logs
    }
    
    // 10. Send transaction
    console.log("\n🔥 Step 6: SENDING REAL TRANSACTION...");
    console.log("⚠️  This will spend real SOL!");
    
    const signature = await sendAndConfirmTransaction(
      connection,
      transaction,
      [wallet],
      {
        commitment: 'confirmed',
        maxRetries: 3
      }
    );
    
    console.log("\n🎉 TRANSACTION SUCCESSFUL!");
    console.log(`✅ Signature: ${signature}`);
    console.log(`🔗 Explorer: https://solscan.io/tx/${signature}`);
    
    // 11. Check new balance
    console.log("\n🔄 Checking post-trade balance...");
    const newBalance = await connection.getBalance(wallet.publicKey);
    const newBalanceSOL = newBalance / 1e9;
    const spent = balanceSOL - newBalanceSOL;
    
    console.log("💰 Post-trade balance:");
    console.log(`   Before: ${balanceSOL.toFixed(6)} SOL`);
    console.log(`   After: ${newBalanceSOL.toFixed(6)} SOL`);
    console.log(`   Spent: ${spent.toFixed(6)} SOL`);
    
    console.log("\n" + "=".repeat(50));
    console.log("🏆 PUMP.FUN TRADE COMPLETED SUCCESSFULLY!");
    console.log(`📊 Transaction: ${signature}`);
    console.log("🚀 Bot is now fully operational for real trading!");
    
    return { success: true, signature, spent };
    
  } catch (error) {
    console.error("\n❌ TRADE FAILED:", error.message);
    if (error.stack) {
      console.error("Stack:", error.stack);
    }
    
    // If it's a known Solana error, provide more context
    if (error.message.includes('0x')) {
      console.log("\n🔍 Error Analysis:");
      if (error.message.includes('0x1')) {
        console.log("   • Error 0x1: Insufficient funds for transaction");
      } else if (error.message.includes('0xbc2')) {
        console.log("   • Error 0xbc2: Account not signer (should be fixed now)");
      } else if (error.message.includes('0xbc4')) {
        console.log("   • Error 0xbc4: Account not enough keys (should be fixed now)");
      }
    }
    
    return { success: false, error: error.message };
  }
}

// Run the trade
realPumpFunTrade().then(result => {
  process.exit(result.success ? 0 : 1);
}).catch(err => {
  console.error("Fatal error:", err);
  process.exit(1);
});
