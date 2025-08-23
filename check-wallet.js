const { Connection, PublicKey, Keypair } = require('@solana/web3.js');
require('dotenv').config();

async function checkWalletBalance() {
  try {
    console.log("🔍 بررسی موجودی کیف پول...");
    
    // Connect to Solana mainnet
    const connection = new Connection("https://api.mainnet-beta.solana.com", 'confirmed');
    
    // Load wallet from private key
    const privateKeyBase64 = process.env.SOLANA_PRIVATE_KEY;
    if (!privateKeyBase64) {
      throw new Error('کلید خصوصی در .env پیدا نشد');
    }
    
    console.log(`🔑 Loading wallet from private key...`);
    console.log(`Key length: ${privateKeyBase64.length}`);
    console.log(`First 10 chars: ${privateKeyBase64.substring(0, 10)}`);
    
    try {
      // Decode base64 private key
      const privateKeyBytes = Buffer.from(privateKeyBase64, 'base64');
      console.log(`Decoded key length: ${privateKeyBytes.length}`);
      
      if (privateKeyBytes.length !== 64) {
        throw new Error(`Invalid private key length: ${privateKeyBytes.length} (expected 64)`);
      }
      
      const wallet = Keypair.fromSecretKey(privateKeyBytes);
      
      console.log(`📍 آدرس کیف پول: ${wallet.publicKey.toString()}`);
      
      // Check balance
      const balance = await connection.getBalance(wallet.publicKey);
      const balanceSOL = balance / 1e9;
      
      console.log(`💰 موجودی فعلی: ${balanceSOL.toFixed(6)} SOL`);
      console.log(`💰 موجودی به لامپورت: ${balance} lamports`);
      
      // Check if we have enough for 0.0006 SOL purchase
      const requiredAmount = 0.0006;
      const requiredLamports = requiredAmount * 1e9;
      
      console.log(`\n🎯 مقدار مورد نیاز: ${requiredAmount} SOL (${requiredLamports} lamports)`);
      
      if (balanceSOL >= requiredAmount * 1.1) { // 10% buffer for fees
        console.log("✅ موجودی کافی است!");
        return { wallet, balance, sufficient: true };
      } else {
        console.log("❌ موجودی کافی نیست!");
        console.log(`🔥 حداقل مورد نیاز: ${(requiredAmount * 1.1).toFixed(6)} SOL (با 10% فی اضافی)`);
        return { wallet, balance, sufficient: false };
      }
      
    } catch (decodeError) {
      console.error("❌ خطا در decode کردن کلید:", decodeError.message);
      return null;
    }
    
  } catch (error) {
    console.error("❌ خطا در بررسی موجودی:", error.message);
    return null;
  }
}

// Run the check
checkWalletBalance().then(result => {
  if (result) {
    process.exit(result.sufficient ? 0 : 1);
  } else {
    process.exit(1);
  }
});
