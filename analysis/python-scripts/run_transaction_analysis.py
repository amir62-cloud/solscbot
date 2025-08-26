#!/usr/bin/env python3
"""
🎯 Transaction Analysis Runner - اجراکننده تحلیل تراکنش‌ها
================================================================
این اسکریپت تراکنش‌های واقعی پروژه رو جمع‌آوری و تحلیل می‌کنه

Usage:
    python run_transaction_analysis.py [options]

Options:
    --signatures: فایل حاوی لیست تراکنش‌ها
    --count: تعداد تراکنش‌های اخیر برای تحلیل
    --failed-only: فقط تراکنش‌های ناموفق
"""

import os
import sys
import json
import argparse
from datetime import datetime, timedelta
from advanced_transaction_analyzer import AdvancedTransactionAnalyzer

class TransactionAnalysisRunner:
    def __init__(self):
        self.analyzer = AdvancedTransactionAnalyzer()
        self.base_path = "/root/solana-sniper-bot-v2"
        
    def extract_signatures_from_logs(self, log_file_path: str) -> list:
        """استخراج تراکنش‌ها از فایل لاگ"""
        signatures = []
        
        try:
            with open(log_file_path, 'r') as f:
                for line in f:
                    # جستجو برای pattern های مختلف تراکنش
                    if 'signature' in line.lower() or 'txid' in line.lower():
                        # استخراج signature با regex
                        import re
                        # Solana signature pattern: base58 encoded, ~88 characters
                        pattern = r'[1-9A-HJ-NP-Za-km-z]{87,88}'
                        matches = re.findall(pattern, line)
                        signatures.extend(matches)
                        
        except Exception as e:
            print(f"❌ Error reading log file {log_file_path}: {e}")
            
        return list(set(signatures))  # حذف تکراری‌ها
    
    def extract_signatures_from_trade_logs(self, trade_log_dir: str) -> list:
        """استخراج تراکنش‌ها از فایل‌های trade-log"""
        signatures = []
        
        try:
            for filename in os.listdir(trade_log_dir):
                if filename.startswith('trade-log') and filename.endswith('.json'):
                    file_path = os.path.join(trade_log_dir, filename)
                    
                    with open(file_path, 'r') as f:
                        try:
                            data = json.load(f)
                            
                            # جستجو در ساختارهای مختلف JSON
                            def extract_from_object(obj):
                                if isinstance(obj, dict):
                                    for key, value in obj.items():
                                        if 'signature' in key.lower() or 'txid' in key.lower():
                                            if isinstance(value, str) and len(value) > 80:
                                                signatures.append(value)
                                        elif isinstance(value, (dict, list)):
                                            extract_from_object(value)
                                elif isinstance(obj, list):
                                    for item in obj:
                                        extract_from_object(item)
                            
                            extract_from_object(data)
                            
                        except json.JSONDecodeError:
                            print(f"⚠️ Invalid JSON in {filename}")
                            
        except Exception as e:
            print(f"❌ Error reading trade logs: {e}")
            
        return list(set(signatures))
    
    def get_recent_pump_fun_transactions(self, limit: int = 10) -> list:
        """دریافت تراکنش‌های اخیر pump.fun"""
        print(f"🔍 Fetching recent pump.fun transactions...")
        
        try:
            # استفاده از getProgramAccounts برای یافتن تراکنش‌های اخیر
            payload = {
                "jsonrpc": "2.0",
                "id": 1,
                "method": "getSignaturesForAddress",
                "params": [
                    "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P",  # pump.fun program
                    {
                        "limit": limit,
                        "commitment": "confirmed"
                    }
                ]
            }
            
            import requests
            response = requests.post(self.analyzer.rpc_url, json=payload)
            result = response.json()
            
            if 'result' in result:
                signatures = [tx['signature'] for tx in result['result']]
                print(f"✅ Found {len(signatures)} recent transactions")
                return signatures
            else:
                print("❌ No recent transactions found")
                return []
                
        except Exception as e:
            print(f"❌ Error fetching recent transactions: {e}")
            return []
    
    def run_comprehensive_analysis(self, options: dict):
        """اجرای تحلیل جامع"""
        all_signatures = []
        
        print("🚀 Starting Comprehensive Transaction Analysis")
        print("=" * 60)
        
        # جمع‌آوری تراکنش‌ها از منابع مختلف
        if options.get('from_logs', True):
            print("📋 Extracting signatures from logs...")
            
            # از فایل‌های لاگ
            log_dir = f"{self.base_path}/analysis/logs"
            if os.path.exists(log_dir):
                for log_file in os.listdir(log_dir):
                    if log_file.endswith('.log'):
                        log_path = os.path.join(log_dir, log_file)
                        sigs = self.extract_signatures_from_logs(log_path)
                        all_signatures.extend(sigs)
                        print(f"   📄 {log_file}: {len(sigs)} signatures")
            
            # از فایل‌های trade-log
            trade_log_dir = f"{self.base_path}/analysis/trade-logs"
            if os.path.exists(trade_log_dir):
                trade_sigs = self.extract_signatures_from_trade_logs(trade_log_dir)
                all_signatures.extend(trade_sigs)
                print(f"   💼 Trade logs: {len(trade_sigs)} signatures")
        
        # دریافت تراکنش‌های اخیر
        if options.get('include_recent', True):
            recent_sigs = self.get_recent_pump_fun_transactions(options.get('recent_limit', 10))
            all_signatures.extend(recent_sigs)
            print(f"   🔄 Recent transactions: {len(recent_sigs)} signatures")
        
        # حذف تکراری‌ها و محدود کردن
        unique_signatures = list(set(all_signatures))
        
        if options.get('max_transactions'):
            unique_signatures = unique_signatures[:options['max_transactions']]
        
        print(f"\n📊 Total unique signatures to analyze: {len(unique_signatures)}")
        
        if not unique_signatures:
            print("❌ No transaction signatures found to analyze!")
            return
        
        # نمایش چند نمونه
        print("\n🔍 Sample signatures:")
        for i, sig in enumerate(unique_signatures[:5]):
            print(f"   {i+1}. {sig}")
        if len(unique_signatures) > 5:
            print(f"   ... and {len(unique_signatures) - 5} more")
        
        # شروع تحلیل
        print(f"\n🎯 Starting detailed analysis...")
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        
        try:
            results = self.analyzer.analyze_multiple_transactions(
                unique_signatures,
                f"comprehensive_analysis_{timestamp}"
            )
            
            # خلاصه نتایج
            successful = sum(1 for r in results if r['summary']['status'] == 'Success')
            failed = len(results) - successful
            
            print("\n" + "="*60)
            print("🎉 ANALYSIS COMPLETE!")
            print("="*60)
            print(f"✅ Analyzed Transactions: {len(results)}")
            print(f"✅ Successful: {successful} ({successful/len(results)*100:.1f}%)")
            print(f"❌ Failed: {failed} ({failed/len(results)*100:.1f}%)")
            
            # تحلیل خطاهای رایج
            error_types = {}
            for result in results:
                if result['summary']['status'] == 'Failed':
                    error = str(result['summary']['error_details'])
                    error_types[error] = error_types.get(error, 0) + 1
            
            if error_types:
                print(f"\n❌ Common Errors:")
                for error, count in sorted(error_types.items(), key=lambda x: x[1], reverse=True):
                    print(f"   • {error}: {count} times")
            
            # برنامه‌های پرکاربرد
            program_usage = {}
            for result in results:
                for program in result['summary']['programs_involved']:
                    program_usage[program] = program_usage.get(program, 0) + 1
            
            print(f"\n🔧 Most Used Programs:")
            for program, count in sorted(program_usage.items(), key=lambda x: x[1], reverse=True)[:5]:
                print(f"   • {program}: {count} times")
            
        except KeyboardInterrupt:
            print("\n⚠️ Analysis interrupted by user")
        except Exception as e:
            print(f"\n❌ Analysis failed: {e}")

def main():
    parser = argparse.ArgumentParser(description='Run comprehensive transaction analysis')
    parser.add_argument('--max-transactions', type=int, default=20, help='Maximum transactions to analyze')
    parser.add_argument('--recent-limit', type=int, default=10, help='Number of recent transactions to fetch')
    parser.add_argument('--no-logs', action='store_true', help='Skip extracting from log files')
    parser.add_argument('--no-recent', action='store_true', help='Skip fetching recent transactions')
    
    args = parser.parse_args()
    
    runner = TransactionAnalysisRunner()
    
    options = {
        'max_transactions': args.max_transactions,
        'recent_limit': args.recent_limit,
        'from_logs': not args.no_logs,
        'include_recent': not args.no_recent
    }
    
    runner.run_comprehensive_analysis(options)

if __name__ == "__main__":
    main()
