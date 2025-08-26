#!/usr/bin/env python3
"""
🚨 Bot Transaction Debugger - دیباگر تراکنش‌های بات
===============================================================
تحلیل مخصوص تراکنش‌های ناموفق بات pump.fun sniper

این اسکریپت:
- لاگ‌های بات رو اسکن می‌کنه
- تراکنش‌های ناموفق رو پیدا می‌کنه  
- دلیل دقیق شکست رو مشخص می‌کنه
- راهکار مناسب رو پیشنهاد می‌ده
"""

import json
import re
import os
from datetime import datetime
from typing import Dict, List, Any, Optional
from advanced_transaction_analyzer import AdvancedTransactionAnalyzer

class BotTransactionDebugger:
    def __init__(self):
        self.analyzer = AdvancedTransactionAnalyzer()
        self.base_path = "/root/solana-sniper-bot-v2"
        
        # پترن‌های خطاهای رایج
        self.error_patterns = {
            'ConstraintSeeds': r'.*ConstraintSeeds.*',
            'AccountNotInitialized': r'.*AccountNotInitialized.*',
            'InsufficientFunds': r'.*insufficient.*funds.*',
            'SlippageExceeded': r'.*slippage.*exceeded.*',
            'TokenAccountNotFound': r'.*token.*account.*not.*found.*',
            'ProgramError': r'.*Program.*failed.*',
            'InvalidAccount': r'.*invalid.*account.*',
            'TransactionFailed': r'.*transaction.*failed.*',
            'RPC_Error': r'.*RPC.*error.*',
            'Timeout': r'.*timeout.*'
        }
    
    def scan_bot_logs(self) -> Dict[str, List[str]]:
        """اسکن لاگ‌های بات برای یافتن خطاها"""
        errors_found = {error_type: [] for error_type in self.error_patterns.keys()}
        
        # بررسی فایل‌های لاگ
        log_paths = [
            f"{self.base_path}/analysis/logs",
            f"{self.base_path}",  # ممکن است لاگ در root باشد
        ]
        
        for log_dir in log_paths:
            if not os.path.exists(log_dir):
                continue
                
            for item in os.listdir(log_dir):
                item_path = os.path.join(log_dir, item)
                
                # بررسی فایل‌های لاگ
                if item.endswith('.log') or 'log' in item.lower():
                    self._scan_single_log_file(item_path, errors_found)
        
        return errors_found
    
    def _scan_single_log_file(self, file_path: str, errors_found: Dict[str, List[str]]):
        """اسکن یک فایل لاگ"""
        try:
            with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                content = f.read()
                lines = content.split('\n')
                
                for i, line in enumerate(lines):
                    for error_type, pattern in self.error_patterns.items():
                        if re.search(pattern, line, re.IGNORECASE):
                            # گرفتن context اطراف خطا
                            context_start = max(0, i - 3)
                            context_end = min(len(lines), i + 3)
                            context = lines[context_start:context_end]
                            
                            error_info = {
                                'file': file_path,
                                'line_number': i + 1,
                                'error_line': line.strip(),
                                'context': context,
                                'timestamp': self._extract_timestamp(line)
                            }
                            
                            errors_found[error_type].append(error_info)
                            
        except Exception as e:
            print(f"❌ Error reading {file_path}: {e}")
    
    def _extract_timestamp(self, line: str) -> Optional[str]:
        """استخراج timestamp از خط لاگ"""
        # پترن‌های مختلف timestamp
        patterns = [
            r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}',
            r'\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}',
            r'\[\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\]'
        ]
        
        for pattern in patterns:
            match = re.search(pattern, line)
            if match:
                return match.group()
        
        return None
    
    def analyze_specific_error_types(self, errors_found: Dict[str, List[str]]) -> Dict[str, Any]:
        """تحلیل انواع خاص خطاها"""
        analysis = {}
        
        for error_type, error_list in errors_found.items():
            if not error_list:
                continue
                
            type_analysis = {
                'count': len(error_list),
                'first_occurrence': None,
                'last_occurrence': None,
                'common_patterns': [],
                'suggested_fixes': []
            }
            
            # یافتن اولین و آخرین occurrence
            timestamps = []
            for error in error_list:
                if error['timestamp']:
                    timestamps.append(error['timestamp'])
            
            if timestamps:
                type_analysis['first_occurrence'] = min(timestamps)
                type_analysis['last_occurrence'] = max(timestamps)
            
            # تحلیل patterns رایج
            if error_type == 'ConstraintSeeds':
                type_analysis['common_patterns'] = self._analyze_constraint_seeds_errors(error_list)
                type_analysis['suggested_fixes'] = [
                    "بررسی محاسبه PDA های pump.fun",
                    "اطمینان از درستی seeds در derivation",
                    "تست PDA قبل از ارسال تراکنش"
                ]
            
            elif error_type == 'InsufficientFunds':
                type_analysis['suggested_fixes'] = [
                    "بررسی balance wallet قبل از معامله",
                    "اضافه کردن buffer برای fee ها",
                    "بهینه‌سازی مقدار خرید"
                ]
            
            elif error_type == 'SlippageExceeded':
                type_analysis['suggested_fixes'] = [
                    "افزایش slippage tolerance",
                    "کاهش مقدار خرید",
                    "تست timing بهتر برای entry"
                ]
            
            elif error_type == 'RPC_Error':
                type_analysis['suggested_fixes'] = [
                    "اضافه کردن retry mechanism",
                    "استفاده از multiple RPC endpoints",
                    "بهبود error handling"
                ]
            
            analysis[error_type] = type_analysis
        
        return analysis
    
    def _analyze_constraint_seeds_errors(self, error_list: List[Dict]) -> List[str]:
        """تحلیل مخصوص خطاهای ConstraintSeeds"""
        patterns = []
        
        for error in error_list:
            context_text = ' '.join(error['context'])
            
            if 'global_volume_accumulator' in context_text.lower():
                patterns.append("global_volume_accumulator PDA issue detected")
            
            if 'creator_vault' in context_text.lower():
                patterns.append("creator_vault PDA calculation problem")
                
            if 'bonding_curve' in context_text.lower():
                patterns.append("bonding_curve PDA derivation error")
        
        return list(set(patterns))
    
    def extract_failed_transaction_signatures(self, errors_found: Dict[str, List[str]]) -> List[str]:
        """استخراج signature های تراکنش‌های ناموفق"""
        signatures = []
        
        for error_type, error_list in errors_found.items():
            for error in error_list:
                context_text = ' '.join(error['context'])
                
                # جستجو برای signature pattern
                sig_matches = re.findall(r'[1-9A-HJ-NP-Za-km-z]{87,88}', context_text)
                signatures.extend(sig_matches)
        
        return list(set(signatures))
    
    def generate_debug_report(self, errors_found: Dict[str, List[str]], error_analysis: Dict[str, Any]) -> str:
        """تولید گزارش دیباگ"""
        report = []
        report.append("🚨 Bot Transaction Debug Report")
        report.append("=" * 50)
        report.append(f"Generated: {datetime.now().isoformat()}")
        report.append("")
        
        # خلاصه کلی
        total_errors = sum(len(errors) for errors in errors_found.values())
        report.append(f"📊 Total Errors Found: {total_errors}")
        report.append("")
        
        # تحلیل هر نوع خطا
        for error_type, analysis in error_analysis.items():
            if analysis['count'] == 0:
                continue
                
            report.append(f"🔍 {error_type.upper()} ANALYSIS")
            report.append("-" * 30)
            report.append(f"Count: {analysis['count']}")
            
            if analysis['first_occurrence']:
                report.append(f"First: {analysis['first_occurrence']}")
            if analysis['last_occurrence']:
                report.append(f"Last: {analysis['last_occurrence']}")
            
            if analysis['common_patterns']:
                report.append("Common Patterns:")
                for pattern in analysis['common_patterns']:
                    report.append(f"  • {pattern}")
            
            if analysis['suggested_fixes']:
                report.append("Suggested Fixes:")
                for fix in analysis['suggested_fixes']:
                    report.append(f"  ✅ {fix}")
            
            report.append("")
        
        # نمونه خطاهای اخیر
        report.append("🔗 Recent Error Examples:")
        report.append("-" * 30)
        
        for error_type, error_list in errors_found.items():
            if error_list:
                recent_error = error_list[-1]  # آخرین خطا
                report.append(f"\n{error_type}:")
                report.append(f"  File: {recent_error['file']}")
                report.append(f"  Line: {recent_error['line_number']}")
                report.append(f"  Error: {recent_error['error_line'][:100]}...")
        
        return "\n".join(report)
    
    def run_full_debug_analysis(self) -> str:
        """اجرای تحلیل کامل دیباگ"""
        print("🚨 Starting Bot Transaction Debug Analysis...")
        
        # اسکن لاگ‌ها
        print("📋 Scanning bot logs for errors...")
        errors_found = self.scan_bot_logs()
        
        # تحلیل خطاها
        print("🔍 Analyzing error patterns...")
        error_analysis = self.analyze_specific_error_types(errors_found)
        
        # استخراج تراکنش‌های ناموفق
        print("🔗 Extracting failed transaction signatures...")
        failed_signatures = self.extract_failed_transaction_signatures(errors_found)
        
        # تولید گزارش
        report = self.generate_debug_report(errors_found, error_analysis)
        
        # ذخیره گزارش
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        report_file = f"{self.base_path}/analysis/reports/bot_debug_report_{timestamp}.md"
        
        with open(report_file, 'w') as f:
            f.write(report)
            
            # اضافه کردن تراکنش‌های ناموفق
            if failed_signatures:
                f.write(f"\n\n🔗 Failed Transaction Signatures ({len(failed_signatures)}):\n")
                f.write("-" * 50 + "\n")
                for sig in failed_signatures[:10]:  # نمایش 10 تای اول
                    f.write(f"{sig}\n")
                if len(failed_signatures) > 10:
                    f.write(f"... and {len(failed_signatures) - 10} more\n")
        
        print(f"✅ Debug analysis complete! Report saved to: {report_file}")
        
        # تحلیل تراکنش‌های ناموفق
        if failed_signatures:
            print(f"🔍 Analyzing {min(5, len(failed_signatures))} failed transactions...")
            
            failed_analysis = self.analyzer.analyze_multiple_transactions(
                failed_signatures[:5],  # تحلیل 5 تای اول
                f"failed_transactions_{timestamp}"
            )
        
        return report

def main():
    debugger = BotTransactionDebugger()
    
    # اجرای تحلیل کامل
    report = debugger.run_full_debug_analysis()
    
    print("\n" + "="*60)
    print("🎯 DEBUG ANALYSIS SUMMARY")
    print("="*60)
    print(report[:800] + "..." if len(report) > 800 else report)

if __name__ == "__main__":
    main()
