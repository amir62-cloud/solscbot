#!/usr/bin/env python3
"""
🔍 Creator Extraction Tester - تست استخراج Creator
==================================================
بررسی دقیق تراکنش برای استخراج creator واقعی
"""

import requests
import json
from typing import Dict, Any, Optional

class CreatorExtractionTester:
    def __init__(self, rpc_url: str = "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"):
        self.rpc_url = rpc_url
        
    def get_transaction_detail(self, signature: str) -> Dict[str, Any]:
        """دریافت جزئیات کامل تراکنش"""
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
        
        response = requests.post(self.rpc_url, json=payload)
        result = response.json()
        
        if 'result' in result and result['result']:
            return result['result']
        else:
            print(f"❌ Transaction not found: {signature}")
            return {}
    
    def analyze_transaction_structure(self, tx_data: Dict[str, Any]) -> Dict[str, Any]:
        """تحلیل ساختار تراکنش"""
        if not tx_data:
            return {}
        
        analysis = {
            'signatures': [],
            'account_keys': [],
            'instructions': [],
            'logs': [],
            'fee_payer': None,
            'potential_creators': []
        }
        
        # استخراج signatures
        if 'transaction' in tx_data and 'signatures' in tx_data['transaction']:
            analysis['signatures'] = tx_data['transaction']['signatures']
        
        # استخراج account keys
        message = tx_data.get('transaction', {}).get('message', {})
        if 'accountKeys' in message:
            analysis['account_keys'] = []
            for i, account in enumerate(message['accountKeys']):
                if isinstance(account, dict):
                    analysis['account_keys'].append({
                        'index': i,
                        'pubkey': account.get('pubkey', ''),
                        'signer': account.get('signer', False),
                        'writable': account.get('writable', False)
                    })
                else:
                    analysis['account_keys'].append({
                        'index': i,
                        'pubkey': str(account),
                        'signer': i == 0,  # اولین account معمولاً fee payer است
                        'writable': False
                    })
        
        # تعیین fee payer (اولین signer)
        if analysis['account_keys']:
            for account in analysis['account_keys']:
                if account.get('signer', False):
                    analysis['fee_payer'] = account['pubkey']
                    break
            
            # اگر fee payer پیدا نشد، اولین account را در نظر بگیر
            if not analysis['fee_payer']:
                analysis['fee_payer'] = analysis['account_keys'][0]['pubkey']
        
        # استخراج instructions
        if 'instructions' in message:
            for i, instruction in enumerate(message['instructions']):
                prog_id_index = instruction.get('programIdIndex', -1)
                prog_id = ''
                if 0 <= prog_id_index < len(analysis['account_keys']):
                    prog_id = analysis['account_keys'][prog_id_index]['pubkey']
                
                analysis['instructions'].append({
                    'index': i,
                    'program_id': prog_id,
                    'program_id_index': prog_id_index,
                    'accounts': instruction.get('accounts', []),
                    'data': instruction.get('data', '')
                })
        
        # استخراج logs
        if 'meta' in tx_data and 'logMessages' in tx_data['meta']:
            analysis['logs'] = tx_data['meta']['logMessages']
        
        # شناسایی potential creators
        pump_fun_program = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P"
        
        for instruction in analysis['instructions']:
            if instruction['program_id'] == pump_fun_program:
                # Creator معمولاً یکی از account های دخیل در instruction pump.fun است
                for acc_index in instruction['accounts']:
                    if 0 <= acc_index < len(analysis['account_keys']):
                        account = analysis['account_keys'][acc_index]
                        if account['pubkey'] != "11111111111111111111111111111111":  # نه System Program
                            analysis['potential_creators'].append({
                                'account': account['pubkey'],
                                'index': acc_index,
                                'is_signer': account.get('signer', False),
                                'is_writable': account.get('writable', False)
                            })
        
        return analysis
    
    def find_real_creator(self, analysis: Dict[str, Any]) -> str:
        """پیدا کردن creator واقعی"""
        
        # روش 1: fee payer (اولین signer)
        fee_payer = analysis.get('fee_payer')
        if fee_payer and fee_payer != "11111111111111111111111111111111":
            print(f"🎯 Method 1 - Fee Payer: {fee_payer}")
            return fee_payer
        
        # روش 2: اولین signer که System Program نیست
        for account in analysis.get('account_keys', []):
            if (account.get('signer', False) and 
                account['pubkey'] != "11111111111111111111111111111111"):
                print(f"🎯 Method 2 - First Non-System Signer: {account['pubkey']}")
                return account['pubkey']
        
        # روش 3: بررسی potential creators
        potential_creators = analysis.get('potential_creators', [])
        if potential_creators:
            # ترجیح به signer ها
            for creator in potential_creators:
                if creator['is_signer']:
                    print(f"🎯 Method 3 - Signer Creator: {creator['account']}")
                    return creator['account']
            
            # اگر signer نبود، اولین potential creator
            print(f"🎯 Method 3 - First Potential Creator: {potential_creators[0]['account']}")
            return potential_creators[0]['account']
        
        # روش 4: از logs استخراج کن
        logs = analysis.get('logs', [])
        for log in logs:
            if "Program log:" in log and len(log) > 50:
                # ممکن است creator در logs باشد
                pass
        
        print("❌ Could not determine real creator")
        return "11111111111111111111111111111111"
    
    def test_creator_extraction(self, signature: str, expected_mint: str = None):
        """تست کامل استخراج creator"""
        print("=" * 80)
        print(f"🔍 TESTING CREATOR EXTRACTION")
        print("=" * 80)
        print(f"Signature: {signature}")
        if expected_mint:
            print(f"Expected Mint: {expected_mint}")
        print()
        
        # دریافت تراکنش
        print("📥 Fetching transaction...")
        tx_data = self.get_transaction_detail(signature)
        
        if not tx_data:
            print("❌ Failed to fetch transaction")
            return
        
        # تحلیل ساختار
        print("🔍 Analyzing transaction structure...")
        analysis = self.analyze_transaction_structure(tx_data)
        
        # نمایش اطلاعات کلی
        print(f"\n📊 TRANSACTION ANALYSIS:")
        print(f"   Account Keys: {len(analysis['account_keys'])}")
        print(f"   Instructions: {len(analysis['instructions'])}")
        print(f"   Logs: {len(analysis['logs'])}")
        print(f"   Fee Payer: {analysis.get('fee_payer', 'Unknown')}")
        
        # نمایش account keys
        print(f"\n👥 ACCOUNT KEYS:")
        for account in analysis['account_keys'][:10]:  # نمایش 10 تای اول
            signer_mark = "🔑" if account.get('signer') else "  "
            writable_mark = "✏️" if account.get('writable') else "  "
            print(f"   [{account['index']}] {signer_mark}{writable_mark} {account['pubkey']}")
        
        if len(analysis['account_keys']) > 10:
            print(f"   ... and {len(analysis['account_keys']) - 10} more accounts")
        
        # نمایش instructions
        print(f"\n📋 INSTRUCTIONS:")
        for instruction in analysis['instructions']:
            print(f"   [{instruction['index']}] Program: {instruction['program_id'][:8]}...")
            print(f"       Accounts: {instruction['accounts']}")
        
        # نمایش potential creators
        print(f"\n🎯 POTENTIAL CREATORS:")
        for creator in analysis['potential_creators']:
            signer_mark = "🔑" if creator['is_signer'] else "  "
            writable_mark = "✏️" if creator['is_writable'] else "  "
            print(f"   {signer_mark}{writable_mark} {creator['account']} (index: {creator['index']})")
        
        # تعیین creator واقعی
        print(f"\n🎯 DETERMINING REAL CREATOR:")
        real_creator = self.find_real_creator(analysis)
        print(f"✅ Final Result: {real_creator}")
        
        # مقایسه با نتیجه فعلی بات
        print(f"\n🤖 BOT COMPARISON:")
        print(f"   Current Bot Result: 11111111111111111111111111111111")
        print(f"   Our Analysis Result: {real_creator}")
        print(f"   Match: {'✅' if real_creator == '11111111111111111111111111111111' else '❌ DIFFERENT!'}")
        
        # نمایش چند log مهم
        print(f"\n📝 IMPORTANT LOGS:")
        for i, log in enumerate(analysis['logs'][:5]):
            print(f"   [{i}] {log}")
        
        return real_creator

def main():
    tester = CreatorExtractionTester()
    
    # تست signature های واقعی از لاگ
    test_cases = [
        {
            'signature': '122ykK99N88NJjRcyei2d3BQxhGTPiudr9ym1EiMHxECu7aoFeimkYUyV2FU8o1baGhnRxuQcDtpjWvehTfiAmtE',
            'mint': 'BqUrQ1t9EMjDYW5xVroLZJgwBWVeTbsW7Lcmb7bGpump'
        },
        {
            'signature': '2CbKDntqqr4uMDfYEkAR9CLyJ7iT1ucnZD6BPyVZEJmT8HGPujnLE9E2tXZuCVvedT8dgSWsKtHUFehvk5XgwNTL',
            'mint': 'GWHmU8piiPahba9hT7MFN5Qzno2R92mmfJy9agSbkJsv'
        }
    ]
    
    for i, test_case in enumerate(test_cases):
        print(f"\n🧪 TEST CASE {i + 1}")
        result = tester.test_creator_extraction(
            test_case['signature'], 
            test_case['mint']
        )
        
        print(f"\n" + "="*50)
        input("Press Enter to continue to next test case...")

if __name__ == "__main__":
    main()
