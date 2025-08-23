const { Connection, PublicKey, LAMPORTS_PER_SOL } = require('@solana/web3.js');

async function checkBalance() {
    try {
        // اتصال به Solana mainnet
        const connection = new Connection('https://api.mainnet-beta.solana.com', 'confirmed');
        
        // آدرس کیف پول که تولید کردیم
        const walletAddress = new PublicKey('BqShb6hn5zg9cZRwSj2bFB1iiA6GkDhh1VAUS8vYHs4c');
        
        // بررسی balance
        const balance = await connection.getBalance(walletAddress);
        const solBalance = balance / LAMPORTS_PER_SOL;
        
        console.log('📊 اطلاعات کیف پول:');
        console.log('📍 آدرس:', walletAddress.toString());
        console.log('💰 موجودی:', solBalance, 'SOL');
        console.log('🔢 موجودی (lamports):', balance);
        
        if (balance === 0) {
            console.log('\n⚠️  کیف پول خالی است!');
            console.log('💡 برای تست، باید SOL به این آدرس ارسال کنید');
        } else {
            console.log('\n✅ کیف پول آماده برای تریدینگ است');
        }
        
    } catch (error) {
        console.error('❌ خطا در بررسی balance:', error.message);
    }
}

checkBalance();
