#!/usr/bin/env python3
"""
🔎 Advanced Transaction Analyzer - تحلیلگر پیشرفته تراکنش‌های سولانا
================================================================================
تحلیل جزئیات کامل تراکنش‌ها شامل:
- شناسه تراکنش (Signature/TxID)
- برنامه‌های درگیر (Program IDs)
- نوع دستورات (Instructions)
- آدرس‌های ورودی/خروجی
- مقادیر جابه‌جا شده
- خطاها و Status Codes
- رویدادهای لاگ
- زمان اجرا و Sequence
- Gas/Compute Units مصرفی

Created: 2025-08-26
Author: Solana Sniper Bot Analysis Team
"""

import json
import requests
import base64
import base58
from datetime import datetime
from typing import Dict, List, Any, Optional, Tuple
import time
import os

class AdvancedTransactionAnalyzer:
    def __init__(self, rpc_url: str = "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"):
        self.rpc_url = rpc_url
        self.session = requests.Session()
        self.session.headers.update({'Content-Type': 'application/json'})
        
        # شناسه برنامه‌های مهم سولانا
        self.known_programs = {
            "11111111111111111111111111111111": "System Program",
            "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA": "SPL Token Program",
            "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb": "Token-2022 Program",
            "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL": "Associated Token Program",
            "metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s": "Metaplex Token Metadata",
            "ComputeBudget111111111111111111111111111111": "Compute Budget Program",
            "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P": "pump.fun Program",
            "Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1": "pump.fun Bonding Curve",
        }
        
        # نوع دستورات مختلف
        self.instruction_types = {
            0: "System: CreateAccount",
            1: "System: Assign", 
            2: "System: Transfer",
            3: "Token: InitializeMint",
            4: "Token: InitializeAccount",
            5: "Token: InitializeMultisig",
            6: "Token: Transfer",
            7: "Token: Approve",
            8: "Token: Revoke",
            9: "Token: SetAuthority",
            10: "Token: MintTo",
            11: "Token: Burn",
            12: "Token: CloseAccount",
            13: "Token: FreezeAccount",
            14: "Token: ThawAccount",
            15: "Token: TransferChecked",
            16: "Token: ApproveChecked",
            17: "Token: MintToChecked",
            18: "Token: BurnChecked",
        }

    def get_transaction_detail(self, signature: str) -> Dict[str, Any]:
        """دریافت جزئیات کامل تراکنش"""
        try:
            payload = {
                "jsonrpc": "2.0",
                "id": 1,
                "method": "getTransaction",
                "params": [
                    signature,
                    {
                        "encoding": "json",
                        "maxSupportedTransactionVersion": 0,
                        "commitment": "confirmed"
                    }
                ]
            }
            
            response = self.session.post(self.rpc_url, json=payload)
            result = response.json()
            
            if 'result' in result and result['result']:
                return result['result']
            else:
                print(f"❌ Transaction not found: {signature}")
                return {}
                
        except Exception as e:
            print(f"❌ Error fetching transaction {signature}: {str(e)}")
            return {}

    def parse_instruction(self, instruction: Dict[str, Any], accounts: List[str]) -> Dict[str, Any]:
        """تجزیه دستور تراکنش"""
        program_id = instruction.get('programId', '')
        program_name = self.known_programs.get(program_id, f"Unknown Program ({program_id[:8]}...)")
        
        # تجزیه آدرس‌های دخیل
        account_indices = instruction.get('accounts', [])
        involved_accounts = [accounts[i] for i in account_indices if i < len(accounts)]
        
        # تجزیه داده‌های دستور
        data = instruction.get('data', '')
        instruction_type = "Unknown"
        
        if data:
            try:
                # تبدیل base64 به bytes
                decoded_data = base64.b64decode(data)
                if len(decoded_data) > 0:
                    # اولین بایت معمولاً نوع دستور را مشخص می‌کند
                    instruction_code = decoded_data[0]
                    instruction_type = self.instruction_types.get(instruction_code, f"Type_{instruction_code}")
            except:
                instruction_type = "Unparseable"
        
        return {
            'program_id': program_id,
            'program_name': program_name,
            'instruction_type': instruction_type,
            'involved_accounts': involved_accounts,
            'data_size': len(data) if data else 0,
            'raw_data': data[:100] + '...' if len(data) > 100 else data  # محدود کردن طول داده
        }

    def extract_token_transfers(self, transaction: Dict[str, Any]) -> List[Dict[str, Any]]:
        """استخراج انتقال‌های توکن"""
        transfers = []
        
        # بررسی pre و post token balances
        pre_balances = transaction.get('meta', {}).get('preTokenBalances', [])
        post_balances = transaction.get('meta', {}).get('postTokenBalances', [])
        
        # ایجاد نقشه برای مقایسه
        pre_map = {f"{b.get('accountIndex', -1)}_{b.get('mint', '')}": b for b in pre_balances}
        post_map = {f"{p.get('accountIndex', -1)}_{p.get('mint', '')}": p for p in post_balances}
        
        # پیدا کردن تغییرات
        all_keys = set(pre_map.keys()) | set(post_map.keys())
        
        for key in all_keys:
            pre_balance = pre_map.get(key, {})
            post_balance = post_map.get(key, {})
            
            pre_amount = float(pre_balance.get('uiTokenAmount', {}).get('uiAmount', 0) or 0)
            post_amount = float(post_balance.get('uiTokenAmount', {}).get('uiAmount', 0) or 0)
            
            if abs(pre_amount - post_amount) > 0.000001:  # تغییر قابل توجه
                account_index = pre_balance.get('accountIndex') or post_balance.get('accountIndex')
                mint = pre_balance.get('mint') or post_balance.get('mint')
                
                transfers.append({
                    'account_index': account_index,
                    'mint': mint,
                    'pre_amount': pre_amount,
                    'post_amount': post_amount,
                    'change': post_amount - pre_amount,
                    'decimals': (pre_balance.get('uiTokenAmount') or post_balance.get('uiTokenAmount', {})).get('decimals', 0)
                })
        
        return transfers

    def extract_sol_transfers(self, transaction: Dict[str, Any]) -> List[Dict[str, Any]]:
        """استخراج انتقال‌های SOL"""
        transfers = []
        
        pre_balances = transaction.get('meta', {}).get('preBalances', [])
        post_balances = transaction.get('meta', {}).get('postBalances', [])
        accounts = transaction.get('transaction', {}).get('message', {}).get('accountKeys', [])
        
        for i, (pre, post) in enumerate(zip(pre_balances, post_balances)):
            change = (post - pre) / 1e9  # تبدیل lamports به SOL
            
            if abs(change) > 0.000001:  # تغییر قابل توجه
                account = accounts[i] if i < len(accounts) else f"Account_{i}"
                transfers.append({
                    'account': account,
                    'account_index': i,
                    'pre_balance_sol': pre / 1e9,
                    'post_balance_sol': post / 1e9,
                    'change_sol': change
                })
        
        return transfers

    def analyze_transaction_logs(self, transaction: Dict[str, Any]) -> List[Dict[str, Any]]:
        """تحلیل لاگ‌های تراکنش"""
        logs = transaction.get('meta', {}).get('logMessages', [])
        analyzed_logs = []
        
        for log in logs:
            log_info = {
                'raw_message': log,
                'type': 'info',
                'program': 'unknown',
                'details': {}
            }
            
            # تشخیص نوع لاگ
            if 'Program log:' in log:
                log_info['type'] = 'program_log'
                log_info['details']['message'] = log.replace('Program log: ', '')
            elif 'invoke' in log.lower():
                log_info['type'] = 'program_invoke'
                if 'invoke [' in log:
                    # استخراج عمق فراخوانی
                    depth = log.count('[') - log.count(']') + 1
                    log_info['details']['invoke_depth'] = depth
            elif 'success' in log.lower():
                log_info['type'] = 'success'
            elif 'failed' in log.lower() or 'error' in log.lower():
                log_info['type'] = 'error'
                log_info['details']['error_message'] = log
            elif 'consumed' in log:
                log_info['type'] = 'compute_units'
                # استخراج تعداد compute units
                import re
                match = re.search(r'consumed (\d+)', log)
                if match:
                    log_info['details']['compute_units'] = int(match.group(1))
            
            # تشخیص برنامه مربوطه
            for program_id, program_name in self.known_programs.items():
                if program_id in log or program_name in log:
                    log_info['program'] = program_name
                    break
            
            analyzed_logs.append(log_info)
        
        return analyzed_logs

    def calculate_transaction_cost(self, transaction: Dict[str, Any]) -> Dict[str, Any]:
        """محاسبه هزینه تراکنش"""
        meta = transaction.get('meta', {})
        fee = meta.get('fee', 0)
        
        # محاسبه compute units
        compute_units_consumed = 0
        logs = meta.get('logMessages', [])
        
        for log in logs:
            if 'consumed' in log and 'compute units' in log:
                import re
                match = re.search(r'consumed (\d+)', log)
                if match:
                    compute_units_consumed = int(match.group(1))
                    break
        
        return {
            'fee_lamports': fee,
            'fee_sol': fee / 1e9,
            'compute_units_consumed': compute_units_consumed,
            'compute_units_limit': 200000,  # حد پیش‌فرض
            'efficiency': (compute_units_consumed / 200000 * 100) if compute_units_consumed > 0 else 0
        }

    def analyze_single_transaction(self, signature: str) -> Dict[str, Any]:
        """تحلیل کامل یک تراکنش"""
        print(f"🔍 Analyzing transaction: {signature}")
        
        transaction = self.get_transaction_detail(signature)
        if not transaction:
            return {}
        
        # اطلاعات کلی
        meta = transaction.get('meta', {})
        message = transaction.get('transaction', {}).get('message', {})
        
        # وضعیت تراکنش
        status = "Success" if meta.get('err') is None else "Failed"
        error_details = meta.get('err', {}) if status == "Failed" else None
        
        # زمان تراکنش
        block_time = transaction.get('blockTime')
        timestamp = datetime.fromtimestamp(block_time).isoformat() if block_time else "Unknown"
        
        # تجزیه دستورات
        instructions = []
        for i, instruction in enumerate(message.get('instructions', [])):
            parsed_instruction = self.parse_instruction(instruction, message.get('accountKeys', []))
            parsed_instruction['instruction_index'] = i
            instructions.append(parsed_instruction)
        
        # انتقال‌های توکن و SOL
        token_transfers = self.extract_token_transfers(transaction)
        sol_transfers = self.extract_sol_transfers(transaction)
        
        # تحلیل لاگ‌ها
        logs = self.analyze_transaction_logs(transaction)
        
        # محاسبه هزینه
        cost_info = self.calculate_transaction_cost(transaction)
        
        # خلاصه تحلیل
        analysis_summary = {
            'signature': signature,
            'status': status,
            'error_details': error_details,
            'timestamp': timestamp,
            'block_time': block_time,
            'slot': transaction.get('slot'),
            'total_instructions': len(instructions),
            'total_accounts': len(message.get('accountKeys', [])),
            'programs_involved': list(set([inst['program_name'] for inst in instructions])),
            'has_token_transfers': len(token_transfers) > 0,
            'has_sol_transfers': len(sol_transfers) > 0,
            'cost_analysis': cost_info
        }
        
        return {
            'summary': analysis_summary,
            'instructions': instructions,
            'token_transfers': token_transfers,
            'sol_transfers': sol_transfers,
            'logs': logs,
            'raw_transaction': transaction
        }

    def format_analysis_report(self, analysis: Dict[str, Any]) -> str:
        """فرمت کردن گزارش تحلیل"""
        if not analysis:
            return "❌ No analysis data available"
        
        summary = analysis['summary']
        
        # ساخت گزارش
        report = []
        report.append("=" * 100)
        report.append(f"🔍 TRANSACTION ANALYSIS REPORT")
        report.append("=" * 100)
        
        # اطلاعات کلی
        report.append(f"📊 GENERAL INFO:")
        report.append(f"   TxID: {summary['signature']}")
        report.append(f"   Status: {'✅ ' + summary['status'] if summary['status'] == 'Success' else '❌ ' + summary['status']}")
        report.append(f"   Timestamp: {summary['timestamp']}")
        report.append(f"   Slot: {summary['slot']}")
        
        if summary['error_details']:
            report.append(f"   ❌ Error: {summary['error_details']}")
        
        # هزینه و عملکرد
        cost = summary['cost_analysis']
        report.append(f"\n💰 COST & PERFORMANCE:")
        report.append(f"   Fee: {cost['fee_sol']:.9f} SOL ({cost['fee_lamports']:,} lamports)")
        report.append(f"   Compute Units: {cost['compute_units_consumed']:,} / {cost['compute_units_limit']:,} ({cost['efficiency']:.1f}%)")
        
        # برنامه‌های درگیر
        report.append(f"\n🔧 PROGRAMS INVOLVED:")
        for program in summary['programs_involved']:
            report.append(f"   • {program}")
        
        # دستورات
        report.append(f"\n📋 INSTRUCTIONS ({summary['total_instructions']} total):")
        for i, instruction in enumerate(analysis['instructions']):
            report.append(f"   [{i+1}] {instruction['program_name']} → {instruction['instruction_type']}")
            if instruction['involved_accounts']:
                report.append(f"       Accounts: {len(instruction['involved_accounts'])} involved")
                for j, account in enumerate(instruction['involved_accounts'][:3]):  # نمایش 3 حساب اول
                    report.append(f"         • {account}")
                if len(instruction['involved_accounts']) > 3:
                    report.append(f"         ... and {len(instruction['involved_accounts']) - 3} more accounts")
        
        # انتقال‌های SOL
        if analysis['sol_transfers']:
            report.append(f"\n💎 SOL TRANSFERS:")
            for transfer in analysis['sol_transfers']:
                change_str = f"{transfer['change_sol']:+.9f}" if transfer['change_sol'] != 0 else "0"
                report.append(f"   Account: {transfer['account'][:12]}...")
                report.append(f"   Change: {change_str} SOL")
                report.append(f"   Balance: {transfer['pre_balance_sol']:.9f} → {transfer['post_balance_sol']:.9f}")
                report.append("")
        
        # انتقال‌های توکن
        if analysis['token_transfers']:
            report.append(f"\n🪙 TOKEN TRANSFERS:")
            for transfer in analysis['token_transfers']:
                change_str = f"{transfer['change']:+.6f}" if transfer['change'] != 0 else "0"
                report.append(f"   Mint: {transfer['mint']}")
                report.append(f"   Change: {change_str}")
                report.append(f"   Balance: {transfer['pre_amount']:.6f} → {transfer['post_amount']:.6f}")
                report.append("")
        
        # لاگ‌های مهم
        error_logs = [log for log in analysis['logs'] if log['type'] == 'error']
        if error_logs:
            report.append(f"\n❌ ERROR LOGS:")
            for log in error_logs:
                report.append(f"   • {log['raw_message']}")
        
        # آمار کلی
        report.append(f"\n📈 STATISTICS:")
        report.append(f"   Total Accounts: {summary['total_accounts']}")
        report.append(f"   Token Transfers: {len(analysis['token_transfers'])}")
        report.append(f"   SOL Transfers: {len(analysis['sol_transfers'])}")
        report.append(f"   Log Messages: {len(analysis['logs'])}")
        
        return "\n".join(report)

    def analyze_multiple_transactions(self, signatures: List[str], output_file: str = None) -> List[Dict[str, Any]]:
        """تحلیل چندین تراکنش"""
        all_analyses = []
        
        print(f"🚀 Starting analysis of {len(signatures)} transactions...")
        
        for i, signature in enumerate(signatures):
            print(f"📊 Processing {i+1}/{len(signatures)}: {signature[:8]}...")
            
            analysis = self.analyze_single_transaction(signature)
            if analysis:
                all_analyses.append(analysis)
            
            # کمی صبر کنیم تا RPC محدود نشویم
            time.sleep(0.5)
        
        # ذخیره نتایج
        if output_file:
            self.save_analysis_results(all_analyses, output_file)
        
        return all_analyses

    def save_analysis_results(self, analyses: List[Dict[str, Any]], filename: str):
        """ذخیره نتایج تحلیل"""
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        
        # ذخیره JSON کامل
        json_file = f"/root/solana-sniper-bot-v2/analysis/reports/transaction_analysis_{timestamp}.json"
        with open(json_file, 'w') as f:
            json.dump(analyses, f, indent=2, default=str)
        
        # ساخت گزارش خوانا
        report_file = f"/root/solana-sniper-bot-v2/analysis/reports/transaction_analysis_{timestamp}.md"
        
        with open(report_file, 'w') as f:
            f.write(f"# Advanced Transaction Analysis Report\n")
            f.write(f"Generated: {datetime.now().isoformat()}\n")
            f.write(f"Total Transactions Analyzed: {len(analyses)}\n\n")
            
            # خلاصه کلی
            successful = sum(1 for a in analyses if a['summary']['status'] == 'Success')
            failed = len(analyses) - successful
            
            f.write(f"## Summary\n")
            f.write(f"- ✅ Successful: {successful}\n")
            f.write(f"- ❌ Failed: {failed}\n")
            f.write(f"- Success Rate: {(successful/len(analyses)*100):.1f}%\n\n")
            
            # گزارش هر تراکنش
            for i, analysis in enumerate(analyses):
                f.write(f"\n## Transaction {i+1}\n")
                f.write(self.format_analysis_report(analysis))
                f.write("\n\n" + "="*50 + "\n")
        
        print(f"✅ Analysis saved to:")
        print(f"   📄 JSON: {json_file}")
        print(f"   📝 Report: {report_file}")

def main():
    """تابع اصلی برای تست"""
    analyzer = AdvancedTransactionAnalyzer()
    
    # نمونه تراکنش‌های برای تست (باید با تراکنش‌های واقعی جایگزین شوند)
    test_signatures = [
        # اینجا تراکنش‌های واقعی قرار دهید
    ]
    
    if test_signatures:
        # تحلیل تراکنش‌ها
        results = analyzer.analyze_multiple_transactions(test_signatures)
        
        # نمایش خلاصه
        print(f"\n🎯 Analysis Complete!")
        print(f"Total Transactions: {len(results)}")
        print(f"Successful: {sum(1 for r in results if r['summary']['status'] == 'Success')}")
        print(f"Failed: {sum(1 for r in results if r['summary']['status'] == 'Failed')}")
    else:
        print("⚠️  No transaction signatures provided for analysis")
        print("Please add real transaction signatures to test_signatures list")

if __name__ == "__main__":
    main()
