#!/usr/bin/env python3
"""
🔍 Real-time Request Monitor for Solana Sniper Bot
📊 مانیتورینگ واقعی تعداد ریکوئست‌های bot در حین اجرا

هدف: شناسایی بخش‌هایی از bot که زیاد ریکوئست می‌فرستند
"""

import time
import requests
import asyncio
import json
import subprocess
import threading
from datetime import datetime
from collections import defaultdict
from typing import Dict, List
import psutil
import re

class RealTimeBotRequestMonitor:
    def __init__(self):
        self.request_counts = defaultdict(int)
        self.request_details = []
        self.start_time = time.time()
        self.monitoring = False
        self.bot_process = None
        
    def start_monitoring(self):
        """شروع مانیتورینگ همزمان"""
        self.monitoring = True
        self.start_time = time.time()
        
        # Thread برای مانیتور کردن network traffic
        monitor_thread = threading.Thread(target=self._monitor_network_requests)
        monitor_thread.daemon = True
        monitor_thread.start()
        
        print("🔍 Real-time monitoring started...")
        print("📡 Monitoring network requests to Solana RPC endpoints...")
        
    def _monitor_network_requests(self):
        """مانیتور کردن network traffic واقعی"""
        while self.monitoring:
            try:
                # استفاده از netstat برای مانیتور کردن connections
                result = subprocess.run(['netstat', '-tuln'], capture_output=True, text=True)
                current_time = datetime.now()
                
                # شمارش connections فعال
                active_connections = 0
                for line in result.stdout.split('\n'):
                    if 'mainnet-beta.solana.com' in line or ':443' in line:
                        active_connections += 1
                
                if active_connections > 0:
                    self.request_counts['network_connections'] += active_connections
                    
                time.sleep(1)  # چک هر ثانیه
                
            except Exception as e:
                pass
                
    def start_bot_and_monitor(self, duration=60):
        """شروع bot و مانیتورینگ همزمان"""
        print(f"🚀 Starting bot monitoring for {duration} seconds...")
        print("=" * 60)
        
        # شروع مانیتورینگ
        self.start_monitoring()
        
        # اجرای bot در background
        try:
            print("🤖 Starting Solana Sniper Bot...")
            self.bot_process = subprocess.Popen([
                'npm', 'start'
            ], 
            cwd='/root/solana-sniper-bot-v2',
            stdout=subprocess.PIPE, 
            stderr=subprocess.STDOUT,
            text=True,
            bufsize=1,
            universal_newlines=True
            )
            
            # مانیتور کردن output bot برای شناسایی انواع ریکوئست‌ها
            start_time = time.time()
            request_patterns = {
                'websocket_connect': r'WebSocket connected|✅ WebSocket',
                'rpc_getTransaction': r'Fetching transaction|getTransaction',
                'rpc_getAccountInfo': r'Bonding curve account|getAccountInfo',
                'rpc_simulate': r'Simulation failed|simulateTransaction',
                'rpc_sendTransaction': r'sendTransaction|Transaction sent',
                'rate_limit_429': r'429 Too Many Requests|Server responded with 429',
                'token_detection': r'NEW TOKEN DETECTED|🎯 NEW TOKEN',
                'creator_extraction': r'Creator extracted|Extracting creator',
                'buy_attempt': r'Initiating purchase|شروع خرید',
                'logs_subscription': r'logs subscription|program logs',
                'connection_error': r'RPC error|Connection error'
            }
            
            while time.time() - start_time < duration:
                try:
                    # خواندن output bot با timeout
                    line = self.bot_process.stdout.readline()
                    if line:
                        # آنالیز خط برای شناسایی نوع ریکوئست
                        for pattern_name, pattern in request_patterns.items():
                            if re.search(pattern, line, re.IGNORECASE):
                                self.request_counts[pattern_name] += 1
                                self.request_details.append({
                                    'timestamp': datetime.now().isoformat(),
                                    'type': pattern_name,
                                    'details': line.strip()[:100]  # اول 100 کاراکتر
                                })
                                
                        # چاپ خطوط مهم
                        if any(keyword in line.lower() for keyword in ['error', 'failed', '429', 'success', 'detected']):
                            print(f"📝 {line.strip()}")
                            
                except Exception as e:
                    break
                    
            print(f"\n⏰ Monitoring completed after {duration} seconds")
            
        except Exception as e:
            print(f"❌ Error starting bot: {e}")
        finally:
            self.stop_monitoring()
            
    def stop_monitoring(self):
        """توقف مانیتورینگ و bot"""
        self.monitoring = False
        
        if self.bot_process:
            try:
                # ارسال SIGINT برای graceful shutdown
                self.bot_process.terminate()
                self.bot_process.wait(timeout=10)
                print("🛑 Bot stopped gracefully")
            except:
                # اگر graceful نشد، force kill
                self.bot_process.kill()
                print("🛑 Bot force stopped")
                
    def analyze_results(self):
        """آنالیز نتایج و تشخیص bottleneck ها"""
        duration = time.time() - self.start_time
        
        print("\n" + "=" * 60)
        print("📊 REAL-TIME REQUEST ANALYSIS")
        print("=" * 60)
        
        print(f"⏰ Monitoring Duration: {duration:.1f} seconds")
        print(f"📈 Total Request Events: {sum(self.request_counts.values())}")
        
        print("\n🔍 Request Breakdown by Type:")
        sorted_counts = sorted(self.request_counts.items(), key=lambda x: x[1], reverse=True)
        
        for req_type, count in sorted_counts:
            rate_per_minute = (count / duration) * 60
            print(f"   {req_type:25} {count:4d} requests ({rate_per_minute:.1f}/min)")
            
        # شناسایی مشکلات اصلی
        print(f"\n⚠️  BOTTLENECK ANALYSIS:")
        high_frequency_threshold = 10
        
        bottlenecks = []
        for req_type, count in sorted_counts:
            if count > high_frequency_threshold:
                bottlenecks.append((req_type, count))
                
        if bottlenecks:
            print("🚨 High-frequency request types (potential bottlenecks):")
            for req_type, count in bottlenecks:
                rate = (count / duration) * 60
                print(f"   ❗ {req_type}: {count} requests ({rate:.1f}/min)")
                
                # پیشنهادات بهبود
                if 'rpc_getTransaction' in req_type:
                    print("     💡 Solution: Implement better caching for transaction data")
                elif 'rate_limit_429' in req_type:
                    print("     💡 Solution: Use paid RPC endpoint or reduce request frequency")
                elif 'rpc_getAccountInfo' in req_type:
                    print("     💡 Solution: Cache account states or batch requests")
        else:
            print("✅ No significant bottlenecks detected")
            
        # Rate limiting آنالیز
        rate_limit_count = self.request_counts.get('rate_limit_429', 0)
        if rate_limit_count > 0:
            rate_limit_rate = (rate_limit_count / duration) * 60
            print(f"\n🚫 RATE LIMITING ISSUES:")
            print(f"   Rate Limit Hits: {rate_limit_count} ({rate_limit_rate:.1f}/min)")
            print(f"   Impact: High latency and failed requests")
            print(f"   Recommendation: Upgrade to paid RPC endpoint")
            
        # کارایی کلی
        total_requests = sum(self.request_counts.values())
        if total_requests > 0:
            requests_per_minute = (total_requests / duration) * 60
            print(f"\n📈 OVERALL PERFORMANCE:")
            print(f"   Total Request Rate: {requests_per_minute:.1f} requests/minute")
            
            if requests_per_minute > 60:  # بیش از 1 در ثانیه
                print(f"   Status: 🔴 HIGH REQUEST RATE - Optimization needed")
            elif requests_per_minute > 30:
                print(f"   Status: 🟡 MODERATE REQUEST RATE - Monitor closely")  
            else:
                print(f"   Status: 🟢 ACCEPTABLE REQUEST RATE")
                
    def save_detailed_report(self):
        """ذخیره گزارش تفصیلی"""
        report = {
            'monitoring_duration': time.time() - self.start_time,
            'request_counts': dict(self.request_counts),
            'request_details': self.request_details,
            'timestamp': datetime.now().isoformat()
        }
        
        filename = f"bot_request_analysis_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
        with open(filename, 'w') as f:
            json.dump(report, f, indent=2)
            
        print(f"\n📄 Detailed report saved: {filename}")
        return filename

def main():
    print("🔍 Real-time Bot Request Monitoring")
    print("This will start the bot and monitor its request patterns")
    print("=" * 60)
    
    monitor = RealTimeBotRequestMonitor()
    
    try:
        # مانیتورینگ برای 60 ثانیه
        monitor.start_bot_and_monitor(duration=60)
        
        # آنالیز نتایج
        monitor.analyze_results()
        
        # ذخیره گزارش
        monitor.save_detailed_report()
        
    except KeyboardInterrupt:
        print("\n\n🛑 Monitoring interrupted by user")
        monitor.stop_monitoring()
    except Exception as e:
        print(f"\n❌ Error during monitoring: {e}")
        monitor.stop_monitoring()

if __name__ == "__main__":
    main()
