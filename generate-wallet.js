const { Keypair } = require('@solana/web3.js');
const fs = require('fs');

// تولید یک کلید خصوصی جدید
const wallet = Keypair.generate();

// تبدیل کلید خصوصی به آرایه‌ای از اعداد
const privateKeyArray = Array.from(wallet.secretKey);

// ذخیره کلید خصوصی در فایل JSON
fs.writeFileSync('wallet-private-key.json', JSON.stringify(privateKeyArray, null, 2));

console.log('✅ کلید خصوصی جدید تولید شد!');
console.log('📍 آدرس کیف پول:', wallet.publicKey.toString());
console.log('🔑 کلید خصوصی در فایل wallet-private-key.json ذخیره شد');
console.log('\n⚠️  توجه: این کلید خصوصی جدید است و balance آن صفر است');
console.log('💰 برای تست، ابتدا باید SOL به این آدرس ارسال کنید');
