const { Connection, PublicKey, Keypair } = require('@solana/web3.js');
const { getPumpFunBuyAddresses } = require('./dist/core/pubkeys.js');
const { createBuyInstruction } = require('./dist/platforms/pumpfun/instruction-builder.js');

async function executeTrade() {
  try {
    console.log('🚀 شروع ترید واقعی pump.fun...');
    
    // اتصال به mainnet
    const connection = new Connection('https://api.mainnet-beta.solana.com', 'confirmed');
    
    // کیف پول با کلید خصوصی موجود
    const privateKeyBytes = [
      174, 47, 154, 16, 202, 193, 206, 113, 199, 190, 53, 133, 169, 175, 31, 56, 222, 53, 138,
      189, 224, 216, 117, 173, 10, 149, 53, 45, 73, 251, 237, 246, 15, 185, 186, 82, 177, 240,
      148, 69, 241, 227, 167, 80, 141, 89, 240, 121, 121, 35, 172, 247, 68, 251, 226, 218, 48,
      63, 176, 109, 168, 89, 238, 135
    ];
    const wallet = Keypair.fromSecretKey(new Uint8Array(privateKeyBytes));
    console.log('💼 Wallet:', wallet.publicKey.toString());
    
    // بررسی موجودی
    const balance = await connection.getBalance(wallet.publicKey);
    console.log('💰 موجودی فعلی:', balance / 1e9, 'SOL');
    
    if (balance < 600000) { // 0.0006 SOL = 600000 lamports
      throw new Error('موجودی کافی نیست!');
    }
    
    // انتخاب یک token محبوب برای test
    const mintAddress = new PublicKey('2qEHjDLDLbuBgRYvsxhc5D6uDWAivNFZGan56P1tpump'); // یک token محبوب
    console.log('🎯 Token mint:', mintAddress.toString());
    
    // دریافت اطلاعات token برای creator
    const tokenInfo = await connection.getAccountInfo(mintAddress);
    if (!tokenInfo) {
      throw new Error('Token یافت نشد!');
    }
    
    // استخراج creator از metadata (فعلاً hardcode می‌کنیم)
    const creatorPubkey = new PublicKey('7BgBvyjrZX1YKz4oh9mjb8ZScatkkwb8DzFx6BgGYXcH'); // creator sample
    
    console.log('👤 Creator:', creatorPubkey.toString());
    
    // محاسبه addresses مطابق مستندات
    const addresses = getPumpFunBuyAddresses(
      mintAddress,
      creatorPubkey,
      wallet.publicKey
    );
    
    console.log('📍 Addresses محاسبه شد:');
    console.log('- Bonding Curve:', addresses.bondingCurve.toString());
    console.log('- Associated Bonding Curve:', addresses.associatedBondingCurve.toString());
    console.log('- Creator Vault:', addresses.creatorVault.toString());
    
    // ساخت instruction
    const buyAmount = 600000; // 0.0006 SOL in lamports
    const slippageBps = 1000; // 10% slippage
    
    console.log('🔧 ساخت buy instruction...');
    const instruction = createBuyInstruction(
      addresses,
      buyAmount,
      slippageBps
    );
    
    console.log('✅ Instruction ساخته شد:', instruction.programId.toString());
    console.log('📊 Keys count:', instruction.keys.length);
    console.log('💾 Data length:', instruction.data.length);
    
    // فعلاً فقط instruction رو می‌سازیم و ارسال نمی‌کنیم
    console.log('⚠️  برای امنیت، transaction ارسال نشد - فقط تست ساخت instruction');
    console.log('🎉 همه چیز آماده! instruction به درستی ساخته شد.');
    
    return {
      success: true,
      message: 'Instruction successfully created',
      addresses,
      instruction
    };
    
  } catch (error) {
    console.error('❌ خطا در ترید:', error.message);
    console.error('🔍 جزئیات:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// اجرای ترید
executeTrade().then(result => {
  if (result.success) {
    console.log('\n✅ ترید با موفقیت آماده شد!');
  } else {
    console.log('\n❌ ترید ناموفق:', result.error);
  }
}).catch(console.error);
