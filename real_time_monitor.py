#!/usr/bin/env python3
"""
🔍 Real-time Bot Request Monitor
مانیتورینگ همزمان با ربات برای شناسایی بخش‌هایی که زیاد ریکوئست می‌فرستند
"""

import time
import threading
import subprocess
import psutil
import json
from datetime import datetime
from collections import defaultdict
import re

class RealTimeBotMonitor:
    def __init__(self):
        self.http_requests = defaultdict(int)
        self.ws_connections = 0
        self.rate_limits = 0
        self.errors = defaultdict(int)
        self.timestamps = []
        self.monitoring = False
        self.bot_process = None
        self.log_data = []
        
    def start_monitoring(self, duration=60):
        """شروع مانیتورینگ همزمان با bot"""
        print(f"🚀 شروع مانیتورینگ Real-time برای {duration} ثانیه...")
        print("=" * 60)
        
        self.monitoring = True
        
        # Thread برای مانیتورینگ network activity
        monitor_thread = threading.Thread(target=self._monitor_network_activity, args=(duration,))
        monitor_thread.start()
        
        # Thread برای مانیتورینگ bot logs
        log_thread = threading.Thread(target=self._monitor_bot_logs, args=(duration,))
        log_thread.start()
        
        # انتظار تا پایان مانیتورینگ
        monitor_thread.join()
        log_thread.join()
        
        self.monitoring = False
        self._generate_report()
        
    def _monitor_network_activity(self, duration):
        """مانیتورینگ network activity"""
        start_time = time.time()
        
        while time.time() - start_time < duration and self.monitoring:
            try:
                # بررسی connections active
                connections = psutil.net_connections()
                
                # شمارش connections مربوط به Solana RPC
                solana_connections = 0
                for conn in connections:
                    if hasattr(conn, 'raddr') and conn.raddr:
                        # چک برای Solana RPC endpoints
                        if ('api.mainnet-beta.solana.com' in str(conn.raddr) or 
                            '443' in str(conn.raddr) or 
                            '8899' in str(conn.raddr)):
                            solana_connections += 1
                            
                if solana_connections > 0:
                    self.timestamps.append({
                        'time': datetime.now().strftime('%H:%M:%S'),
                        'connections': solana_connections
                    })
                    
                time.sleep(1)
                
            except Exception as e:
                pass
                
    def _monitor_bot_logs(self, duration):
        """مانیتورینگ logs ربات در real-time"""
        try:
            # اجرای bot در background
            process = subprocess.Popen(
                ['npm', 'start'],
                cwd='/root/solana-sniper-bot-v2',
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                universal_newlines=True,
                bufsize=1
            )
            
            self.bot_process = process
            start_time = time.time()
            
            while time.time() - start_time < duration and self.monitoring:
                try:
                    line = process.stdout.readline()
                    if line:
                        self._analyze_log_line(line.strip())
                        
                except Exception as e:
                    break
                    
        except Exception as e:
            print(f"❌ خطا در مانیتورینگ logs: {e}")
            
    def _analyze_log_line(self, line):
        """تجزیه و تحلیل هر خط log"""
        current_time = datetime.now().strftime('%H:%M:%S')
        
        # شناسایی انواع مختلف ریکوئست‌ها
        if '429 Too Many Requests' in line:
            self.rate_limits += 1
            self.log_data.append(f"[{current_time}] RATE_LIMIT: {line}")
            
        elif 'Fetching transaction' in line:
            self.http_requests['getTransaction'] += 1
            self.log_data.append(f"[{current_time}] HTTP_GET_TX: {line}")
            
        elif 'WebSocket connected' in line:
            self.ws_connections += 1
            self.log_data.append(f"[{current_time}] WS_CONNECT: {line}")
            
        elif 'Create instruction detected' in line:
            self.http_requests['tokenDetected'] += 1
            self.log_data.append(f"[{current_time}] TOKEN_DETECT: {line}")
            
        elif 'Purchase failed' in line or 'AUTO-BUY FAILED' in line:
            self.errors['purchase'] += 1
            self.log_data.append(f"[{current_time}] PURCHASE_FAIL: {line}")
            
        elif 'error: 0x' in line.lower():
            # خطاهای blockchain
            error_match = re.search(r'error: 0x([0-9a-fA-F]+)', line)
            if error_match:
                error_code = error_match.group(1)
                self.errors[f'blockchain_0x{error_code}'] += 1
                self.log_data.append(f"[{current_time}] BLOCKCHAIN_ERROR: 0x{error_code}")
                
        elif 'bonding curve' in line.lower():
            self.http_requests['bondingCurve'] += 1
            
        elif 'simulation failed' in line.lower():
            self.errors['simulation'] += 1
            
    def _generate_report(self):
        """تولید گزارش نهایی"""
        print("\n" + "=" * 60)
        print("📊 گزارش جامع Real-time Monitoring")
        print("=" * 60)
        
        # آمار کلی
        total_http = sum(self.http_requests.values())
        total_errors = sum(self.errors.values())
        
        print(f"🌐 کل HTTP Requests: {total_http}")
        print(f"🔌 WebSocket Connections: {self.ws_connections}")
        print(f"🚨 Rate Limits (429): {self.rate_limits}")
        print(f"❌ کل خطاها: {total_errors}")
        
        # تفکیک HTTP Requests
        print(f"\n📋 تفکیک HTTP Requests:")
        for req_type, count in self.http_requests.items():
            percentage = (count / total_http * 100) if total_http > 0 else 0
            print(f"   {req_type}: {count} ({percentage:.1f}%)")
            
        # تفکیک خطاها
        print(f"\n🚨 تفکیک خطاها:")
        for error_type, count in self.errors.items():
            percentage = (count / total_errors * 100) if total_errors > 0 else 0
            print(f"   {error_type}: {count} ({percentage:.1f}%)")
            
        # Rate limiting analysis
        if self.rate_limits > 0:
            rate_limit_percentage = (self.rate_limits / total_http * 100) if total_http > 0 else 0
            print(f"\n⚠️  Rate Limiting Analysis:")
            print(f"   - {self.rate_limits} از {total_http} ریکوئست محدود شد")
            print(f"   - {rate_limit_percentage:.1f}% failure rate به دلیل rate limiting")
            
        # Network activity timeline
        if self.timestamps:
            print(f"\n🕐 Timeline Activity (sample):")
            for i, timestamp in enumerate(self.timestamps[-10:]):  # آخرین 10 تا
                print(f"   {timestamp['time']}: {timestamp['connections']} active connections")
                
        # تشخیص بخش‌های پرترافیک
        print(f"\n🎯 تشخیص بخش‌های پرترافیک:")
        
        # محاسبه درصد rate limiting برای هر بخش
        problem_areas = []
        
        if self.rate_limits > total_http * 0.3:  # بیش از 30% rate limit
            problem_areas.append("❌ بیش از حد استفاده از HTTP requests (نیاز به بهینه‌سازی)")
            
        if self.http_requests.get('getTransaction', 0) > total_http * 0.5:
            problem_areas.append("❌ getTransaction calls زیاد (باید از logs extraction استفاده کرد)")
            
        if self.ws_connections < 1:
            problem_areas.append("❌ عدم استفاده از WebSocket real-time (باید فعال شود)")
            
        if self.errors.get('blockchain_0x7d6', 0) > 0:
            problem_areas.append("❌ Creator Vault PDA seeds اشتباه (تسک 3 نیاز به اصلاح)")
            
        if self.errors.get('blockchain_0x1772', 0) > 0:
            problem_areas.append("❌ Slippage زیاد (افزایش MAX_SLIPPAGE نیاز)")
            
        for area in problem_areas:
            print(f"   {area}")
            
        if not problem_areas:
            print("   ✅ هیچ مشکل عمده‌ای شناسایی نشد")
            
        # ذخیره گزارش کامل
        self._save_detailed_report()
        
    def _save_detailed_report(self):
        """ذخیره گزارش تفصیلی"""
        report = {
            'timestamp': datetime.now().isoformat(),
            'summary': {
                'total_http_requests': sum(self.http_requests.values()),
                'websocket_connections': self.ws_connections,
                'rate_limits': self.rate_limits,
                'total_errors': sum(self.errors.values())
            },
            'http_requests_breakdown': dict(self.http_requests),
            'errors_breakdown': dict(self.errors),
            'network_timeline': self.timestamps,
            'detailed_logs': self.log_data[-50:]  # آخرین 50 لاگ
        }
        
        filename = f"real_time_monitoring_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
        
        with open(f"/root/solana-sniper-bot-v2/{filename}", 'w', encoding='utf-8') as f:
            json.dump(report, f, indent=2, ensure_ascii=False)
            
        print(f"\n💾 گزارش تفصیلی ذخیره شد: {filename}")
        
    def stop_monitoring(self):
        """توقف مانیتورینگ"""
        self.monitoring = False
        if self.bot_process:
            try:
                self.bot_process.terminate()
                self.bot_process.wait(timeout=5)
            except:
                self.bot_process.kill()

if __name__ == "__main__":
    print("🔍 Real-time Bot Request Monitor")
    print("شروع مانیتورینگ همزمان با ربات...")
    print("=" * 60)
    
    monitor = RealTimeBotMonitor()
    
    try:
        # مانیتورینگ برای 45 ثانیه
        monitor.start_monitoring(duration=45)
        
    except KeyboardInterrupt:
        print("\n⚠️ مانیتورینگ متوقف شد توسط کاربر")
        monitor.stop_monitoring()
        
    except Exception as e:
        print(f"\n❌ خطا در مانیتورینگ: {e}")
        monitor.stop_monitoring()
        
    print("\n🎉 مانیتورینگ کامل شد!")
