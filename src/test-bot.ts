import { Connection, Keypair } from '@solana/web3.js';
import { PumpFunBot } from './pump-bot'; // فرض می‌کنیم فایل اصلی PumpFunBot در pump-bot.ts است

async function testBot() {
  console.log('🧪 Testing PumpFunBot...');

  // استفاده از connection عمومی برای تست
  const connection = new Connection('https://api.mainnet-beta.solana.com', 'confirmed');

  // ایجاد یک wallet تست (در production از private key واقعی استفاده کنید)
  const wallet = Keypair.generate();

  console.log('Test Wallet:', wallet.publicKey.toString());

  // تنظیمات اولیه برای بات
  const botConfig = {
    buyAmountSol: 0.01,
    minLiquidity: 0.1,
    maxMarketCap: 1000,
    maxAgeSeconds: 300 // افزودن فیلتر برای حداکثر سن توکن
  };

  // ایجاد نمونه بات
  const bot = new PumpFunBot(connection, wallet, botConfig);

  try {
    // تست ایجاد نمونه بات
    console.log('✅ Bot instance created successfully');
    console.log('📊 Initial stats:', bot.getStats());
    console.log('🤖 Bot is running:', bot.isRunning());

    // شروع بات
    await bot.start();
    console.log('✅ Bot started successfully');

    // اجرای تست سرعت WebSocket (اختیاری)
    if (process.env.RUN_SPEED_TEST === 'true') {
      console.log('🚀 Running WebSocket speed test...');
      await bot.testWebSocketSpeed();
    }

    // منتظر ماندن برای دریافت چند پیام WebSocket (برای تست مانیتورینگ)
    console.log('⏳ Waiting 30 seconds to collect WebSocket stats...');
    await new Promise(resolve => setTimeout(resolve, 30000));

    // نمایش آمار نهایی
    console.log('📊 Final stats:', bot.getStats());

    // توقف بات
    await bot.stop();
    console.log('✅ Bot stopped successfully');
  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    console.log('🧪 Test completed');
  }
}

testBot().catch(console.error);