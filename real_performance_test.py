#!/usr/bin/env python3
"""
Real-time Performance Test for Optimized Solana Sniper Bot
Tests actual bot performance with WebSocket-based optimizations
"""

import time
import psutil
import subprocess
import threading
import json
import re
from datetime import datetime
from collections import defaultdict
import signal
import sys

class RealPerformanceTest:
    def __init__(self, test_duration=30):
        self.test_duration = test_duration
        self.bot_process = None
        self.start_time = None
        self.end_time = None
        
        # Performance metrics
        self.metrics = {
            'http_requests': 0,
            'websocket_connections': 0,
            'tokens_detected': 0,
            'buy_attempts': 0,
            'successful_buys': 0,
            'cache_hits': 0,
            'cache_misses': 0,
            'errors': 0,
            'memory_usage': [],
            'cpu_usage': [],
            'response_times': [],
            'log_entries': []
        }
        
        # Pattern matching for log analysis
        self.patterns = {
            'token_detected': r'🎯 Create instruction detected',
            'token_extracted': r'✅ Token extracted from logs',
            'buy_attempt': r'🎯 شروع خرید token',
            'successful_buy': r'✅.*successful',
            'cache_hit': r'🎯 Cache hit',
            'cache_miss': r'🔄 Cache miss',
            'websocket_connected': r'✅.*subscription started',
            'error': r'❌|ERROR|Error',
            'http_request': r'fetching.*from RPC|getTransaction|confirmed transaction',
            'memory_cleanup': r'🧹.*cache cleaned',
            'performance_metrics': r'⚡ === PERFORMANCE METRICS ==='
        }
        
        self.monitoring_active = False
        
    def signal_handler(self, signum, frame):
        """Handle Ctrl+C gracefully"""
        print("\n🛑 Test interrupted by user")
        self.stop_test()
        sys.exit(0)
        
    def start_bot(self):
        """Start the optimized bot"""
        print("🚀 Starting optimized Solana Sniper Bot...")
        
        try:
            # Start bot process
            self.bot_process = subprocess.Popen(
                ['npm', 'start'],
                cwd='/root/solana-sniper-bot-v2',
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                universal_newlines=True,
                bufsize=1
            )
            
            print("✅ Bot process started successfully")
            return True
            
        except Exception as e:
            print(f"❌ Failed to start bot: {e}")
            return False
            
    def monitor_bot_output(self):
        """Monitor bot output in real-time"""
        if not self.bot_process:
            return
            
        self.monitoring_active = True
        
        try:
            for line in iter(self.bot_process.stdout.readline, ''):
                if not self.monitoring_active:
                    break
                    
                line = line.strip()
                if line:
                    self.analyze_log_line(line)
                    self.metrics['log_entries'].append({
                        'timestamp': datetime.now().isoformat(),
                        'message': line
                    })
                    
        except Exception as e:
            print(f"⚠️ Error monitoring output: {e}")
            
    def analyze_log_line(self, line):
        """Analyze individual log line for metrics"""
        # Count different types of activities
        for metric_name, pattern in self.patterns.items():
            if re.search(pattern, line, re.IGNORECASE):
                if metric_name in ['cache_hit', 'cache_miss', 'tokens_detected', 
                                'buy_attempts', 'successful_buys', 'websocket_connections', 'errors']:
                    self.metrics[metric_name] += 1
                elif metric_name == 'http_request':
                    self.metrics['http_requests'] += 1
                    
        # Extract timing information if available
        timing_match = re.search(r'(\d+)ms', line)
        if timing_match:
            response_time = int(timing_match.group(1))
            self.metrics['response_times'].append(response_time)
            
    def monitor_system_resources(self):
        """Monitor CPU and memory usage"""
        try:
            if self.bot_process:
                process = psutil.Process(self.bot_process.pid)
                
                while self.monitoring_active:
                    try:
                        # Get process stats
                        memory_info = process.memory_info()
                        cpu_percent = process.cpu_percent()
                        
                        self.metrics['memory_usage'].append({
                            'timestamp': time.time(),
                            'rss_mb': memory_info.rss / 1024 / 1024,
                            'vms_mb': memory_info.vms / 1024 / 1024
                        })
                        
                        self.metrics['cpu_usage'].append({
                            'timestamp': time.time(),
                            'cpu_percent': cpu_percent
                        })
                        
                        time.sleep(1)  # Sample every second
                        
                    except psutil.NoSuchProcess:
                        break
                    except Exception as e:
                        print(f"⚠️ Resource monitoring error: {e}")
                        break
                        
        except Exception as e:
            print(f"❌ Failed to start resource monitoring: {e}")
            
    def run_test(self):
        """Run the complete performance test"""
        print(f"\n🧪 === REAL PERFORMANCE TEST ({self.test_duration}s) ===")
        print(f"📅 Start Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print("=" * 50)
        
        # Set up signal handler
        signal.signal(signal.SIGINT, self.signal_handler)
        
        # Start bot
        if not self.start_bot():
            return False
            
        self.start_time = time.time()
        
        # Start monitoring threads
        output_thread = threading.Thread(target=self.monitor_bot_output)
        resource_thread = threading.Thread(target=self.monitor_system_resources)
        
        output_thread.daemon = True
        resource_thread.daemon = True
        
        output_thread.start()
        resource_thread.start()
        
        # Wait for test duration
        try:
            print(f"⏱️ Running test for {self.test_duration} seconds...")
            for i in range(self.test_duration):
                remaining = self.test_duration - i
                print(f"\r⏳ Time remaining: {remaining:2d}s", end="", flush=True)
                time.sleep(1)
                
        except KeyboardInterrupt:
            print("\n🛑 Test interrupted")
            
        print("\n\n🏁 Test completed!")
        self.stop_test()
        return True
        
    def stop_test(self):
        """Stop the test and cleanup"""
        self.end_time = time.time()
        self.monitoring_active = False
        
        if self.bot_process:
            try:
                self.bot_process.terminate()
                self.bot_process.wait(timeout=5)
                print("✅ Bot process terminated")
            except subprocess.TimeoutExpired:
                self.bot_process.kill()
                print("🔪 Bot process killed")
            except Exception as e:
                print(f"⚠️ Error stopping bot: {e}")
                
    def calculate_statistics(self):
        """Calculate performance statistics"""
        total_time = self.end_time - self.start_time if self.end_time and self.start_time else 0
        
        stats = {
            'test_duration': total_time,
            'http_requests_total': self.metrics['http_requests'],
            'http_requests_per_second': self.metrics['http_requests'] / total_time if total_time > 0 else 0,
            'tokens_detected': self.metrics['tokens_detected'],
            'buy_attempts': self.metrics['buy_attempts'],
            'successful_buys': self.metrics['successful_buys'],
            'success_rate': (self.metrics['successful_buys'] / self.metrics['buy_attempts'] * 100) if self.metrics['buy_attempts'] > 0 else 0,
            'cache_efficiency': (self.metrics['cache_hits'] / (self.metrics['cache_hits'] + self.metrics['cache_misses']) * 100) if (self.metrics['cache_hits'] + self.metrics['cache_misses']) > 0 else 0,
            'errors_total': self.metrics['errors'],
            'websocket_connections': self.metrics['websocket_connections']
        }
        
        # Memory statistics
        if self.metrics['memory_usage']:
            memory_values = [m['rss_mb'] for m in self.metrics['memory_usage']]
            stats['memory_avg_mb'] = sum(memory_values) / len(memory_values)
            stats['memory_max_mb'] = max(memory_values)
            stats['memory_min_mb'] = min(memory_values)
            
        # CPU statistics  
        if self.metrics['cpu_usage']:
            cpu_values = [c['cpu_percent'] for c in self.metrics['cpu_usage']]
            stats['cpu_avg_percent'] = sum(cpu_values) / len(cpu_values)
            stats['cpu_max_percent'] = max(cpu_values)
            
        # Response time statistics
        if self.metrics['response_times']:
            stats['response_time_avg'] = sum(self.metrics['response_times']) / len(self.metrics['response_times'])
            stats['response_time_max'] = max(self.metrics['response_times'])
            stats['response_time_min'] = min(self.metrics['response_times'])
            
        return stats
        
    def generate_report(self):
        """Generate comprehensive performance report"""
        stats = self.calculate_statistics()
        
        print("\n" + "=" * 60)
        print("📊 === REAL PERFORMANCE TEST REPORT ===")
        print("=" * 60)
        
        print(f"\n🕐 TEST SUMMARY:")
        print(f"   Duration: {stats['test_duration']:.1f} seconds")
        print(f"   Start Time: {datetime.fromtimestamp(self.start_time).strftime('%H:%M:%S')}")
        print(f"   End Time: {datetime.fromtimestamp(self.end_time).strftime('%H:%M:%S')}")
        
        print(f"\n🌐 NETWORK ACTIVITY:")
        print(f"   HTTP Requests: {stats['http_requests_total']}")
        print(f"   HTTP Rate: {stats['http_requests_per_second']:.2f} req/sec")
        print(f"   WebSocket Connections: {stats['websocket_connections']}")
        
        print(f"\n🎯 TRADING ACTIVITY:")
        print(f"   Tokens Detected: {stats['tokens_detected']}")
        print(f"   Buy Attempts: {stats['buy_attempts']}")
        print(f"   Successful Buys: {stats['successful_buys']}")
        print(f"   Success Rate: {stats['success_rate']:.1f}%")
        
        print(f"\n⚡ CACHE PERFORMANCE:")
        print(f"   Cache Hits: {self.metrics['cache_hits']}")
        print(f"   Cache Misses: {self.metrics['cache_misses']}")
        print(f"   Cache Efficiency: {stats['cache_efficiency']:.1f}%")
        
        if 'memory_avg_mb' in stats:
            print(f"\n💾 MEMORY USAGE:")
            print(f"   Average: {stats['memory_avg_mb']:.1f} MB")
            print(f"   Peak: {stats['memory_max_mb']:.1f} MB")
            print(f"   Minimum: {stats['memory_min_mb']:.1f} MB")
            
        if 'cpu_avg_percent' in stats:
            print(f"\n🖥️ CPU USAGE:")
            print(f"   Average: {stats['cpu_avg_percent']:.1f}%")
            print(f"   Peak: {stats['cpu_max_percent']:.1f}%")
            
        if 'response_time_avg' in stats:
            print(f"\n⏱️ RESPONSE TIMES:")
            print(f"   Average: {stats['response_time_avg']:.0f}ms")
            print(f"   Maximum: {stats['response_time_max']:.0f}ms")
            print(f"   Minimum: {stats['response_time_min']:.0f}ms")
            
        print(f"\n❌ ERRORS: {stats['errors_total']}")
        
        # Performance comparison with previous results
        print(f"\n📈 OPTIMIZATION RESULTS:")
        if stats['http_requests_per_second'] < 1.0:
            print(f"   ✅ HTTP Request Rate: {stats['http_requests_per_second']:.2f} req/sec (EXCELLENT)")
        elif stats['http_requests_per_second'] < 5.0:
            print(f"   ✅ HTTP Request Rate: {stats['http_requests_per_second']:.2f} req/sec (GOOD)")
        else:
            print(f"   ⚠️ HTTP Request Rate: {stats['http_requests_per_second']:.2f} req/sec (HIGH)")
            
        if stats['websocket_connections'] > 0:
            print(f"   ✅ WebSocket Integration: ACTIVE")
        else:
            print(f"   ❌ WebSocket Integration: INACTIVE")
            
        print("=" * 60)
        
        # Save detailed report
        self.save_detailed_report(stats)
        
        return stats
        
    def save_detailed_report(self, stats):
        """Save detailed report to file"""
        report_data = {
            'timestamp': datetime.now().isoformat(),
            'test_config': {
                'duration': self.test_duration,
                'optimization_type': 'WebSocket + Borsh + Cache'
            },
            'statistics': stats,
            'raw_metrics': self.metrics
        }
        
        filename = f'/root/solana-sniper-bot-v2/real_test_report_{int(time.time())}.json'
        
        try:
            with open(filename, 'w') as f:
                json.dump(report_data, f, indent=2, default=str)
            print(f"\n📄 Detailed report saved: {filename}")
        except Exception as e:
            print(f"⚠️ Failed to save report: {e}")

def main():
    """Main function"""
    print("🔬 Real Performance Test for Optimized Solana Sniper Bot")
    print("Testing WebSocket + Borsh + Cache optimizations")
    
    # Create test instance
    test = RealPerformanceTest(test_duration=30)
    
    # Run test
    success = test.run_test()
    
    if success:
        # Generate report
        test.generate_report()
    else:
        print("❌ Test failed to complete")
        
if __name__ == "__main__":
    main()
