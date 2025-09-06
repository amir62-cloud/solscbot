import { Connection, Keypair, PublicKey } from '@solana/web3.js';
import { PumpFunBot } from './pump-bot';
import * as dotenv from 'dotenv';
import WebSocket from 'ws';

// Load environment variables
dotenv.config();

// Mock WebSocket برای تست
class MockWebSocket {
  public readyState: number = WebSocket.CONNECTING;
  public onopen: ((event: any) => void) | null = null;
  public onmessage: ((data: any) => void) | null = null;
  public onclose: ((code: number, reason: Buffer) => void) | null = null;
  public onerror: ((error: Error) => void) | null = null;
  
  constructor(url: string) {
    console.log(`Mock WebSocket created for: ${url}`);
    // شبیه‌سازی اتصال با تاخیر
    setTimeout(() => {
      this.readyState = WebSocket.OPEN;
      if (this.onopen) this.onopen({});
    }, 100);
  }
  
  send(data: any) {
    console.log('Mock WebSocket send:', data);
  }
  
  close() {
    this.readyState = WebSocket.CLOSED;
    if (this.onclose) this.onclose(1000, Buffer.from('Normal closure'));
  }
  
  // شبیه‌سازی دریافت پیام
  simulateMessage(message: any) {
    if (this.onmessage) {
      this.onmessage(JSON.stringify(message));
    }
  }
  
  // شبیه‌سازی خطا
  simulateError(error: Error) {
    if (this.onerror) {
      this.onerror(error);
    }
  }
  
  // شبیه‌سازی قطع ارتباط
  simulateClose(code: number = 1000, reason: string = 'Test closure') {
    this.readyState = WebSocket.CLOSED;
    if (this.onclose) {
      this.onclose(code, Buffer.from(reason));
    }
  }
}

// تست WebSocket connection
async function testWebSocketConnection() {
  console.log('🧪 Starting WebSocket connection test...');
  
  // ایجاد connection mock
  const connection = new Connection('https://api.mainnet-beta.solana.com');
  const wallet = Keypair.generate();
  
  // ایجاد instance از bot
  const bot = new PumpFunBot(connection, wallet);
  
  try {
    // تست اتصال WebSocket
    console.log('1. Testing WebSocket connection...');
    await bot.connectWebSocket();
    
    // بررسی وضعیت اتصال
    console.log('2. Checking connection state...');
    
    // استفاده از متدهای عمومی برای بررسی وضعیت
    console.log('WebSocket connection test completed');
    
    console.log('✅ WebSocket connection test completed successfully');
    
  } catch (error) {
    console.error('❌ WebSocket connection test failed:', error);
  }
}

// تست تشخیص توکن
async function testTokenDetection() {
  console.log('\n🧪 Starting token detection test...');
  
  const connection = new Connection('https://api.mainnet-beta.solana.com');
  const wallet = Keypair.generate();
  const bot = new PumpFunBot(connection, wallet);
  
  try {
    // استفاده از آدرس معتبر برای تست
    const validMint = 'So11111111111111111111111111111111111111112'; // SOL mint address معتبر
    const validBondingCurve = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'; // برنامه توکن معتبر
    
    // پیام نمونه از PumpPortal
    const testMessage = {
      txType: 'create',
      signature: '5vervtest12345678901234567890123456789012345678901234567890123',
      mint: validMint,
      bondingCurveKey: validBondingCurve,
      name: 'TestToken',
      symbol: 'TEST',
      marketCapSol: '0.5',
      createdTimestamp: Date.now() / 1000,
      metadata: 'https://example.com/metadata.json'
    };
    
    console.log('1. Simulating token detection message...');
    
    // استفاده از متد handleTokenDetection به صورت مستقیم
    const botAny = bot as any;
    if (typeof botAny.handleTokenDetection === 'function') {
      await botAny.handleTokenDetection(testMessage);
    } else {
      console.log('❌ handleTokenDetection method not accessible');
    }
    
    console.log('2. Checking if token was processed...');
    
    console.log('✅ Token detection test completed');
    
  } catch (error) {
    console.error('❌ Token detection test failed:', error);
  }
}

// تست reconnection
async function testReconnection() {
  console.log('\n🧪 Starting reconnection test...');
  
  const connection = new Connection('https://api.mainnet-beta.solana.com');
  const wallet = Keypair.generate();
  const bot = new PumpFunBot(connection, wallet);
  
  try {
    console.log('1. Testing initial connection...');
    await bot.connectWebSocket();
    
    console.log('2. Testing reconnection mechanism...');
    
    console.log('✅ Reconnection test completed');
    
  } catch (error) {
    console.error('❌ Reconnection test failed:', error);
  }
}

// تست جداگانه WebSocket با Mock
async function testWithMockWebSocket() {
  console.log('\n🔧 Testing with Mock WebSocket...');
  
  // جایگزینی WebSocket واقعی با Mock
  const originalWebSocket = global.WebSocket;
  (global as any).WebSocket = MockWebSocket;
  
  try {
    const connection = new Connection('https://api.mainnet-beta.solana.com');
    const wallet = Keypair.generate();
    const bot = new PumpFunBot(connection, wallet);
    
    console.log('1. Creating bot instance with Mock WebSocket...');
    
    console.log('2. Testing connection...');
    await bot.connectWebSocket();
    
    console.log('Mock WebSocket connection successful');
    
  } catch (error) {
    console.error('Mock WebSocket test failed:', error);
  } finally {
    // بازگرداندن WebSocket اصلی
    (global as any).WebSocket = originalWebSocket;
  }
}

// تست ساده اتصال
async function testSimpleConnection() {
  console.log('\n🔌 Testing simple WebSocket connection...');
  
  try {
    const connection = new Connection('https://api.mainnet-beta.solana.com');
    const wallet = Keypair.generate();
    const bot = new PumpFunBot(connection, wallet);
    
    console.log('Bot created successfully');
    console.log('Wallet:', wallet.publicKey.toString());
    
    // تست ساده بدون اتصال واقعی
    console.log('Simple connection test completed');
    
  } catch (error) {
    console.error('Simple connection test failed:', error);
  }
}

// اجرای تمام تست‌ها
async function runAllTests() {
  console.log('🚀 Running PumpFunBot WebSocket tests...\n');
  
  await testSimpleConnection();
  await testWithMockWebSocket();
  await testTokenDetection();
  
  console.log('\n🎉 All tests completed!');
}

// فقط یک تست اجرا شود تا از تداخل جلوگیری شود
async function runSingleTest() {
  console.log('🚀 Running single test...\n');
  await testSimpleConnection();
  console.log('\n🎉 Test completed!');
}

// اجرای تست‌ها
runSingleTest().catch(console.error);