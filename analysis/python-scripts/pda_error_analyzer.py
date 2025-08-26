#!/usr/bin/env python3
"""
🔧 PDA Error Analyzer - تحلیل‌گر خطاهای PDA
==============================================
تحلیل مخصوص خطاهای ConstraintSeeds و مشکلات PDA

این اسکریپت:
- خطاهای ConstraintSeeds رو شناسایی می‌کنه
- PDA های محاسبه شده و مورد انتظار رو مقایسه می‌کنه  
- راهکارهای ممکن رو پیشنهاد می‌ده
"""

import json
import re
import requests
from datetime import datetime
from typing import Dict, List, Any, Optional
import base58
from solders.pubkey import Pubkey
import hashlib

class PDAErrorAnalyzer:
    def __init__(self, rpc_url: str = "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"):
        self.rpc_url = rpc_url
        
        # شناسه برنامه‌های مهم
        self.pump_fun_program = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P"
        self.system_program = "11111111111111111111111111111111"
        self.token_program = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
        
        # PDA های شناخته شده pump.fun
        self.known_pdas = {
            "bonding_curve": ["bonding-curve"],
            "associated_bonding_curve": ["associated-bonding-curve"], 
            "metadata": ["metadata"],
            "mint_authority": ["mint-authority"],
            "global_volume_accumulator": ["global_volume_accumulator"],
            "creator_vault": ["creator-vault"],
            "curve_configuration": ["CurveConfiguration"]
        }
        
    def extract_pda_errors_from_logs(self, log_file_path: str) -> List[Dict[str, Any]]:
        """استخراج خطاهای PDA از فایل لاگ"""
        pda_errors = []
        
        try:
            with open(log_file_path, 'r') as f:
                content = f.read()
                
                # پیدا کردن خطاهای ConstraintSeeds
                constraint_errors = re.findall(
                    r'.*ConstraintSeeds.*', content, re.IGNORECASE
                )
                
                for error_line in constraint_errors:
                    # استخراج اطلاعات کامل خطا
                    error_context = self._extract_error_context(content, error_line)
                    pda_errors.append(error_context)
                    
                # پیدا کردن خطاهای AccountNotInitialized
                init_errors = re.findall(
                    r'.*AccountNotInitialized.*', content, re.IGNORECASE
                )
                
                for error_line in init_errors:
                    error_context = self._extract_error_context(content, error_line)
                    pda_errors.append(error_context)
                    
        except Exception as e:
            print(f"❌ Error reading log file: {e}")
            
        return pda_errors
    
    def _extract_error_context(self, content: str, error_line: str) -> Dict[str, Any]:
        """استخراج context کامل خطا"""
        lines = content.split('\n')
        error_index = -1
        
        # پیدا کردن شماره خط خطا
        for i, line in enumerate(lines):
            if error_line.strip() in line:
                error_index = i
                break
        
        context = {
            'error_line': error_line.strip(),
            'error_type': 'unknown',
            'timestamp': None,
            'transaction_signature': None,
            'expected_pda': None,
            'calculated_pda': None,
            'program_id': None,
            'seeds': [],
            'context_lines': []
        }
        
        if error_index >= 0:
            # گرفتن خطوط قبل و بعد برای context
            start = max(0, error_index - 5)
            end = min(len(lines), error_index + 5)
            context['context_lines'] = lines[start:end]
            
            # تشخیص نوع خطا
            if 'ConstraintSeeds' in error_line:
                context['error_type'] = 'ConstraintSeeds'
            elif 'AccountNotInitialized' in error_line:
                context['error_type'] = 'AccountNotInitialized'
            
            # استخراج timestamp
            timestamp_match = re.search(r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}', error_line)
            if timestamp_match:
                context['timestamp'] = timestamp_match.group()
            
            # جستجو برای signature در خطوط اطراف
            for line in context['context_lines']:
                sig_match = re.search(r'[1-9A-HJ-NP-Za-km-z]{87,88}', line)
                if sig_match:
                    context['transaction_signature'] = sig_match.group()
                    break
                    
            # جستجو برای PDA addresses
            for line in context['context_lines']:
                pda_matches = re.findall(r'[1-9A-HJ-NP-Za-km-z]{32,44}', line)
                for match in pda_matches:
                    if len(match) >= 32:  # حداقل طول آدرس
                        if 'expected' in line.lower():
                            context['expected_pda'] = match
                        elif 'calculated' in line.lower() or 'derived' in line.lower():
                            context['calculated_pda'] = match
        
        return context
    
    def analyze_pda_calculation(self, program_id: str, seeds: List[bytes], expected_pda: str = None) -> Dict[str, Any]:
        """تحلیل محاسبه PDA"""
        try:
            # محاسبه PDA
            program_pubkey = Pubkey.from_string(program_id)
            
            # استفاده از کتابخانه solders
            calculated_pda, bump = Pubkey.find_program_address(seeds, program_pubkey)
            
            result = {
                'program_id': program_id,
                'seeds': [s.decode() if isinstance(s, bytes) else str(s) for s in seeds],
                'calculated_pda': str(calculated_pda),
                'bump_seed': bump,
                'is_valid': True
            }
            
            if expected_pda:
                result['expected_pda'] = expected_pda
                result['matches_expected'] = str(calculated_pda) == expected_pda
                
                if not result['matches_expected']:
                    result['issue'] = f"PDA mismatch: calculated {calculated_pda} != expected {expected_pda}"
            
            return result
            
        except Exception as e:
            return {
                'program_id': program_id,
                'seeds': seeds,
                'error': str(e),
                'is_valid': False
            }
    
    def test_known_pump_fun_pdas(self) -> Dict[str, Any]:
        """تست PDA های شناخته شده pump.fun"""
        results = {}
        
        for pda_name, seed_components in self.known_pdas.items():
            seeds = []
            for component in seed_components:
                seeds.append(component.encode('utf-8'))
            
            result = self.analyze_pda_calculation(self.pump_fun_program, seeds)
            results[pda_name] = result
            
        return results
    
    def analyze_constraint_seeds_error(self, error_context: Dict[str, Any]) -> Dict[str, Any]:
        """تحلیل خطای ConstraintSeeds"""
        analysis = {
            'error_type': 'ConstraintSeeds Analysis',
            'timestamp': error_context.get('timestamp'),
            'transaction': error_context.get('transaction_signature'),
            'diagnosis': [],
            'possible_causes': [],
            'suggested_fixes': []
        }
        
        # تشخیص احتمالی علت
        expected = error_context.get('expected_pda')
        calculated = error_context.get('calculated_pda')
        
        if expected and calculated:
            analysis['expected_pda'] = expected
            analysis['calculated_pda'] = calculated
            analysis['diagnosis'].append(f"PDA mismatch detected")
            
            # تست با seeds مختلف
            test_results = []
            for pda_name, seeds in self.known_pdas.items():
                seed_bytes = [s.encode('utf-8') for s in seeds]
                test_result = self.analyze_pda_calculation(self.pump_fun_program, seed_bytes, expected)
                
                if test_result['is_valid'] and test_result.get('matches_expected'):
                    analysis['possible_causes'].append(f"Correct seeds might be: {seeds}")
                    analysis['suggested_fixes'].append(f"Use seeds {seeds} for {pda_name}")
                
                test_results.append({
                    'pda_name': pda_name,
                    'seeds': seeds,
                    'result': test_result
                })
            
            analysis['test_results'] = test_results
        
        # تحلیل context
        context_text = ' '.join(error_context.get('context_lines', []))
        
        if 'global_volume_accumulator' in context_text.lower():
            analysis['possible_causes'].append("Issue with global_volume_accumulator PDA")
            analysis['suggested_fixes'].append("Verify global_volume_accumulator seeds: ['global_volume_accumulator']")
            
        if 'creator_vault' in context_text.lower():
            analysis['possible_causes'].append("Issue with creator_vault PDA")
            analysis['suggested_fixes'].append("Check creator_vault calculation - might need mint address as seed")
            
        if 'bonding_curve' in context_text.lower():
            analysis['possible_causes'].append("Issue with bonding_curve PDA")
            analysis['suggested_fixes'].append("Verify bonding_curve seeds include mint address")
        
        return analysis
    
    def generate_pda_fix_recommendations(self, analyses: List[Dict[str, Any]]) -> str:
        """تولید توصیه‌های رفع خطا"""
        report = []
        report.append("🔧 PDA Error Analysis & Fix Recommendations")
        report.append("=" * 60)
        
        # خلاصه خطاها
        error_types = {}
        for analysis in analyses:
            error_type = analysis.get('error_type', 'Unknown')
            error_types[error_type] = error_types.get(error_type, 0) + 1
        
        report.append("📊 Error Summary:")
        for error_type, count in error_types.items():
            report.append(f"   • {error_type}: {count} occurrences")
        
        # تحلیل هر خطا
        for i, analysis in enumerate(analyses):
            report.append(f"\n🔍 Error Analysis #{i+1}")
            report.append(f"Type: {analysis.get('error_type', 'Unknown')}")
            
            if analysis.get('timestamp'):
                report.append(f"Time: {analysis['timestamp']}")
                
            if analysis.get('transaction'):
                report.append(f"Transaction: {analysis['transaction'][:16]}...")
            
            if analysis.get('diagnosis'):
                report.append("Diagnosis:")
                for diag in analysis['diagnosis']:
                    report.append(f"   • {diag}")
            
            if analysis.get('possible_causes'):
                report.append("Possible Causes:")
                for cause in analysis['possible_causes']:
                    report.append(f"   • {cause}")
            
            if analysis.get('suggested_fixes'):
                report.append("Suggested Fixes:")
                for fix in analysis['suggested_fixes']:
                    report.append(f"   ✅ {fix}")
        
        # توصیه‌های کلی
        report.append("\n🎯 General Recommendations:")
        report.append("1. Verify all PDA seeds match pump.fun protocol exactly")
        report.append("2. Check that mint addresses are included where required")
        report.append("3. Ensure creator addresses are derived correctly")
        report.append("4. Test PDA calculations before transaction submission")
        report.append("5. Add comprehensive logging for PDA derivation process")
        
        return "\n".join(report)
    
    def run_comprehensive_pda_analysis(self, log_directory: str) -> str:
        """اجرای تحلیل جامع PDA"""
        print("🔧 Starting Comprehensive PDA Error Analysis...")
        
        all_errors = []
        all_analyses = []
        
        # بررسی فایل‌های لاگ
        import os
        if os.path.exists(log_directory):
            for log_file in os.listdir(log_directory):
                if log_file.endswith('.log'):
                    log_path = os.path.join(log_directory, log_file)
                    print(f"📄 Analyzing {log_file}...")
                    
                    errors = self.extract_pda_errors_from_logs(log_path)
                    all_errors.extend(errors)
                    
                    for error in errors:
                        if error['error_type'] == 'ConstraintSeeds':
                            analysis = self.analyze_constraint_seeds_error(error)
                            all_analyses.append(analysis)
        
        # تست PDA های شناخته شده
        print("🧪 Testing known pump.fun PDAs...")
        pda_tests = self.test_known_pump_fun_pdas()
        
        # تولید گزارش
        report = self.generate_pda_fix_recommendations(all_analyses)
        
        # اضافه کردن نتایج تست PDA
        report += "\n\n🧪 PDA Validation Results:\n"
        report += "=" * 40 + "\n"
        
        for pda_name, result in pda_tests.items():
            status = "✅" if result['is_valid'] else "❌"
            report += f"{status} {pda_name}:\n"
            report += f"   Seeds: {result.get('seeds', [])}\n"
            report += f"   PDA: {result.get('calculated_pda', 'N/A')}\n"
            if not result['is_valid']:
                report += f"   Error: {result.get('error', 'Unknown')}\n"
            report += "\n"
        
        # ذخیره گزارش
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        report_file = f"/root/solana-sniper-bot-v2/analysis/reports/pda_error_analysis_{timestamp}.md"
        
        with open(report_file, 'w') as f:
            f.write(report)
        
        print(f"✅ PDA Analysis complete! Report saved to: {report_file}")
        return report

def main():
    analyzer = PDAErrorAnalyzer()
    
    # اجرای تحلیل
    log_directory = "/root/solana-sniper-bot-v2/analysis/logs"
    report = analyzer.run_comprehensive_pda_analysis(log_directory)
    
    print("\n" + "="*60)
    print("🎯 PDA ANALYSIS SUMMARY")
    print("="*60)
    print(report[:1000] + "..." if len(report) > 1000 else report)

if __name__ == "__main__":
    main()
