import { Connection, Keypair } from '@solana/web3.js';
import { PumpFunBot } from './pump-bot';
import * as dotenv from 'dotenv';
import WebSocket from 'ws';
import { performance } from 'perf_hooks';

// Load environment variables
dotenv.config();

interface BenchmarkStats {
  totalMessages: number;
  successfulMessages: number;
  failedMessages: number;
  startTime: number;
  endTime: number;
  messageRates: {
    perSecond: number;
    perMinute: number;
    perHour: number;
  };
  connectionStats: {
    connectionTime: number;
    reconnectAttempts: number;
    totalUptime: number;
  };
}

class WebSocketBenchmark {
  private bot: PumpFunBot;
  private stats: BenchmarkStats;
  private messageCount: number = 0;
  private testDuration: number;
  private isTesting: boolean = false;

  constructor(connection: Connection, wallet: Keypair, durationMs: number = 30000) {
    this.bot = new PumpFunBot(connection, wallet);
    this.testDuration = durationMs;
    
    this.stats = {
      totalMessages: 0,
      successfulMessages: 0,
      failedMessages: 0,
      startTime: 0,
      endTime: 0,
      messageRates: {
        perSecond: 0,
        perMinute: 0,
        perHour: 0
      },
      connectionStats: {
        connectionTime: 0,
        reconnectAttempts: 0,
        totalUptime: 0
      }
    };
  }

  // تست سرعت اتصال
  async testConnectionSpeed(): Promise<number> {
    console.log('⏱️  Testing connection speed...');
    const startTime = performance.now();
    
    try {
      await this.bot.connectWebSocket();
      const connectionTime = performance.now() - startTime;
      
      console.log(`✅ Connection established in: ${connectionTime.toFixed(2)}ms`);
      return connectionTime;
      
    } catch (error) {
      console.error('❌ Connection failed:', error);
      return -1;
    }
  }

  // تست تعداد requests در ثانیه
  async testMessageThroughput(): Promise<void> {
    console.log('\n📊 Testing message throughput...');
    
    this.isTesting = true;
    this.stats.startTime = performance.now();
    this.messageCount = 0;

    // شبیه‌سازی پیام‌های تست
    const testMessages = this.generateTestMessages(100);
    
    // ارسال پیام‌های تست
    for (const message of testMessages) {
      if (!this.isTesting) break;
      
      try {
        // استفاده از متد داخلی برای پردازش پیام
        const botAny = this.bot as any;
        if (typeof botAny.handleTokenDetection === 'function') {
          await botAny.handleTokenDetection(message);
          this.stats.successfulMessages++;
        }
        
        this.messageCount++;
        this.stats.totalMessages++;
        
        // نمایش پیشرفت
        if (this.messageCount % 10 === 0) {
          this.displayProgress();
        }
        
        // تاخیر بین پیام‌ها
        await this.delay(100);
        
      } catch (error) {
        this.stats.failedMessages++;
        console.error('Message processing error:', error);
      }
    }

    this.stats.endTime = performance.now();
    this.isTesting = false;
    this.calculateMetrics();
    this.displayFinalResults();
  }

  // تولید پیام‌های تست
  private generateTestMessages(count: number): any[] {
    const messages = [];
    const baseTimestamp = Date.now() / 1000;
    
    for (let i = 0; i < count; i++) {
      messages.push({
        txType: 'create',
        signature: `test_signature_${i}_${Date.now()}`,
        mint: `Token${i}${Date.now()}`,
        bondingCurveKey: `BondingCurve${i}`,
        name: `TestToken${i}`,
        symbol: `TEST${i}`,
        marketCapSol: (Math.random() * 2).toFixed(4),
        createdTimestamp: baseTimestamp - (Math.random() * 60),
        metadata: `https://example.com/metadata/${i}`
      });
    }
    
    return messages;
  }

  // محاسبه متریک‌ها
  private calculateMetrics(): void {
    const totalTime = (this.stats.endTime - this.stats.startTime) / 1000; // ثانیه
    const totalMinutes = totalTime / 60;
    const totalHours = totalTime / 3600;

    this.stats.messageRates = {
      perSecond: this.stats.totalMessages / totalTime,
      perMinute: this.stats.totalMessages / totalMinutes,
      perHour: this.stats.totalMessages / totalHours
    };
  }

  // نمایش پیشرفت
  private displayProgress(): void {
    const elapsed = (performance.now() - this.stats.startTime) / 1000;
    const rate = this.messageCount / elapsed;
    
    console.log(`📈 Processed: ${this.messageCount} messages | Rate: ${rate.toFixed(2)} msg/s`);
  }

  // نمایش نتایج نهایی
  private displayFinalResults(): void {
    console.log('\n' + '='.repeat(50));
    console.log('🎯 WEBSOCKET BENCHMARK RESULTS');
    console.log('='.repeat(50));
    
    console.log(`📊 Total Messages: ${this.stats.totalMessages}`);
    console.log(`✅ Successful: ${this.stats.successfulMessages}`);
    console.log(`❌ Failed: ${this.stats.failedMessages}`);
    console.log(`📈 Success Rate: ${((this.stats.successfulMessages / this.stats.totalMessages) * 100).toFixed(1)}%`);
    
    console.log('\n⏱️  Message Rates:');
    console.log(`   🚀 Per Second: ${this.stats.messageRates.perSecond.toFixed(2)}`);
    console.log(`   📊 Per Minute: ${this.stats.messageRates.perMinute.toFixed(2)}`);
    console.log(`   💨 Per Hour: ${this.stats.messageRates.perHour.toFixed(2)}`);
    
    console.log('\n⏰ Timing:');
    console.log(`   🕐 Total Time: ${((this.stats.endTime - this.stats.startTime) / 1000).toFixed(2)}s`);
    console.log(`   📏 Avg Processing Time: ${((this.stats.endTime - this.stats.startTime) / this.stats.totalMessages).toFixed(2)}ms`);
    
    console.log('='.repeat(50));
  }

  // تست stability و reconnection
  async testStability(durationMs: number = 60000): Promise<void> {
    console.log('\n🔧 Testing stability and reconnection...');
    
    const startTime = performance.now();
    let reconnectCount = 0;
    
    // شبیه‌سازی قطع ارتباط‌های دوره‌ای
    const stabilityInterval = setInterval(() => {
      const elapsed = performance.now() - startTime;
      
      if (elapsed >= durationMs) {
        clearInterval(stabilityInterval);
        console.log('✅ Stability test completed');
        return;
      }
      
      // شبیه‌سازی قطع ارتباط هر 15 ثانیه
      if (elapsed % 15000 < 1000) {
        reconnectCount++;
        console.log(`🔄 Simulating reconnection #${reconnectCount}`);
      }
      
    }, 1000);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // تست load با پیام‌های زیاد
  async testLoadTesting(messageCount: number = 500): Promise<void> {
    console.log(`\n🔥 Load testing with ${messageCount} messages...`);
    
    const startTime = performance.now();
    let processed = 0;
    
    for (let i = 0; i < messageCount; i++) {
      try {
        const message = this.generateTestMessages(1)[0];
        const botAny = this.bot as any;
        
        if (typeof botAny.handleTokenDetection === 'function') {
          await botAny.handleTokenDetection(message);
          processed++;
        }
        
        if (i % 50 === 0) {
          const currentTime = performance.now();
          const elapsed = (currentTime - startTime) / 1000;
          const rate = i / elapsed;
          console.log(`📦 Processed: ${i}/${messageCount} | Rate: ${rate.toFixed(2)} msg/s`);
        }
        
      } catch (error) {
        console.error(`Error processing message ${i}:`, error);
      }
    }
    
    const totalTime = (performance.now() - startTime) / 1000;
    console.log(`\n✅ Load test completed: ${processed} messages in ${totalTime.toFixed(2)}s`);
    console.log(`📈 Average rate: ${(processed / totalTime).toFixed(2)} messages/second`);
  }
}

// اجرای تست‌های بنچمارک
async function runWebSocketBenchmark() {
  console.log('🚀 Starting WebSocket Benchmark Tests...\n');
  
  const connection = new Connection('https://api.mainnet-beta.solana.com');
  const wallet = Keypair.generate();
  
  const benchmark = new WebSocketBenchmark(connection, wallet);
  
  try {
    // 1. تست سرعت اتصال
    const connectionTime = await benchmark.testConnectionSpeed();
    
    if (connectionTime > 0) {
      // 2. تست throughput
      await benchmark.testMessageThroughput();
      
      // 3. تست stability
      await benchmark.testStability(30000);
      
      // 4. تست load
      await benchmark.testLoadTesting(200);
    }
    
  } catch (error) {
    console.error('❌ Benchmark failed:', error);
  }
}

// تست ساده‌تر برای شروع
async function runQuickTest() {
  console.log('⚡ Quick WebSocket Test\n');
  
  const connection = new Connection('https://api.mainnet-beta.solana.com');
  const wallet = Keypair.generate();
  
  const benchmark = new WebSocketBenchmark(connection, wallet);
  
  // فقط تست اتصال و throughput پایه
  await benchmark.testConnectionSpeed();
  await benchmark.testMessageThroughput();
}

// انتخاب نوع تست
const testType = process.argv[2] || 'quick';

if (testType === 'full') {
  runWebSocketBenchmark().catch(console.error);
} else {
  runQuickTest().catch(console.error);
}