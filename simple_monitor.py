#!/usr/bin/env python3
"""
مانیتورینگ ساده و مستقیم ربات
"""

import subprocess
import time
import re
from datetime import datetime

def monitor_bot_simple(duration=30):
    """مانیتورینگ ساده bot"""
    print(f"🚀 شروع مانیتورینگ ساده برای {duration} ثانیه...")
    
    # آمارها
    stats = {
        'http_requests': 0,
        'rate_limits': 0,
        'token_detections': 0,
        'purchase_attempts': 0,
        'errors': 0,
        'ws_connections': 0
    }
    
    log_lines = []
    
    try:
        # اجرای bot
        process = subprocess.Popen(
            ['npm', 'start'],
            cwd='/root/solana-sniper-bot-v2',
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            universal_newlines=True
        )
        
        start_time = time.time()
        
        while time.time() - start_time < duration:
            line = process.stdout.readline()
            if line:
                line = line.strip()
                log_lines.append(f"[{datetime.now().strftime('%H:%M:%S')}] {line}")
                
                # تجزیه آمار
                if '429 Too Many Requests' in line:
                    stats['rate_limits'] += 1
                elif 'Fetching transaction' in line:
                    stats['http_requests'] += 1
                elif 'Token detected' in line or 'NEW TOKEN' in line:
                    stats['token_detections'] += 1
                elif 'Purchase' in line or 'BUY' in line:
                    stats['purchase_attempts'] += 1
                elif 'WebSocket connected' in line:
                    stats['ws_connections'] += 1
                elif 'error' in line.lower() or 'failed' in line.lower():
                    stats['errors'] += 1
                    
        # پایان مانیتورینگ
        process.terminate()
        
    except Exception as e:
        print(f"❌ خطا: {e}")
        
    # گزارش
    print("\n" + "=" * 50)
    print("📊 گزارش نهایی Real-time Monitoring")
    print("=" * 50)
    
    for key, value in stats.items():
        print(f"{key.replace('_', ' ').title()}: {value}")
        
    # نرخ Rate Limiting
    if stats['http_requests'] > 0:
        rate_limit_percentage = (stats['rate_limits'] / stats['http_requests']) * 100
        print(f"\nRate Limiting: {rate_limit_percentage:.1f}%")
        
    # آخرین لاگ‌ها
    print(f"\n📝 آخرین 10 لاگ:")
    for log in log_lines[-10:]:
        print(f"  {log}")
        
    return stats

if __name__ == "__main__":
    monitor_bot_simple(30)
