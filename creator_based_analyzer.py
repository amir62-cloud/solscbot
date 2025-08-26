#!/usr/bin/env python3
"""
Creator-Based PDA Analysis
تحلیل PDA بر اساس creator address

فرضیه: creator vault = PDA(creator_address, mint_address)
"""

import requests
import base58
from solders.pubkey import Pubkey
import hashlib
from typing import List, Optional, Tuple

# Helius RPC endpoint
RPC_URL = "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"
PUMP_PROGRAM = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P"

def find_pda_with_creator_seeds(creator: str, mint: str, program_id: str) -> List[Tuple[str, int, str]]:
    """محاسبه PDA با creator و mint"""
    results = []
    
    creator_bytes = base58.b58decode(creator)
    mint_bytes = base58.b58decode(mint)
    
    # الگوهای مختلف seed با creator
    seed_patterns = [
        # creator + mint
        ([creator_bytes, mint_bytes], "creator + mint"),
        ([mint_bytes, creator_bytes], "mint + creator"),
        
        # با prefix
        ([b"creator", creator_bytes, mint_bytes], "prefix + creator + mint"),
        ([b"vault", creator_bytes, mint_bytes], "vault + creator + mint"),
        ([b"creator_vault", creator_bytes, mint_bytes], "creator_vault + creator + mint"),
        
        # فقط creator
        ([creator_bytes], "creator only"),
        ([b"creator", creator_bytes], "prefix + creator"),
        ([b"vault", creator_bytes], "vault + creator"),
        
        # order reversed
        ([mint_bytes, b"creator", creator_bytes], "mint + prefix + creator"),
        ([creator_bytes, b"mint", mint_bytes], "creator + mint_prefix + mint"),
        
        # با bump های مختلف
        ([creator_bytes, mint_bytes, bytes([0])], "creator + mint + bump_0"),
        ([creator_bytes, mint_bytes, bytes([1])], "creator + mint + bump_1"),
        ([creator_bytes, mint_bytes, bytes([255])], "creator + mint + bump_255"),
    ]
    
    for seeds, description in seed_patterns:
        try:
            pda, bump = Pubkey.find_program_address(seeds, Pubkey.from_string(program_id))
            results.append((str(pda), bump, description))
        except Exception as e:
            print(f"❌ Error with {description}: {e}")
    
    return results

def get_transaction_creator(tx_signature: str) -> Optional[str]:
    """استخراج creator از تراکنش"""
    payload = {
        "jsonrpc": "2.0",
        "id": 1,
        "method": "getTransaction",
        "params": [
            tx_signature,
            {
                "encoding": "json",
                "commitment": "confirmed",
                "maxSupportedTransactionVersion": 0
            }
        ]
    }
    
    try:
        response = requests.post(RPC_URL, json=payload, timeout=30)
        data = response.json()
        
        if 'result' in data and data['result']:
            tx_data = data['result']
            # اولین signer معمولاً creator است
            accounts = tx_data['transaction']['message']['accountKeys']
            if accounts:
                return accounts[0]  # اولین account معمولاً signer/creator است
                
    except Exception as e:
        print(f"❌ Error getting transaction creator: {e}")
    
    return None

def analyze_creator_based_patterns():
    """تحلیل الگوهای مبتنی بر creator"""
    
    print("🔍 تحلیل الگوهای مبتنی بر Creator:")
    print("="*60)
    
    # موارد test
    test_cases = [
        {
            "name": "Successful Transaction",
            "tx": "2HYHEi2i8ADNUGciJZReMB3VSEbTfrpxvxa5ThBPBAMrj86WvRFsCuXDZdVbZewjF7U7mfYZGCH8cKhCPmESj8kA",
            "mint": "27aDNXLNtddxBApbKE5NE9Mm8iSsfEqsL17MnGx4pump",
            "expected_vault": "G5UZAVbAf46s7cKWoyKu8kYTip9DGTpbLZ2qa9Aq69dP"
        }
    ]
    
    for case in test_cases:
        print(f"\n📋 {case['name']}:")
        print(f"   Transaction: {case['tx']}")
        print(f"   Mint: {case['mint']}")
        print(f"   Expected Vault: {case['expected_vault']}")
        
        # استخراج creator
        creator = get_transaction_creator(case['tx'])
        if creator:
            print(f"   Creator: {creator}")
            
            # محاسبه PDA ها
            results = find_pda_with_creator_seeds(creator, case['mint'], PUMP_PROGRAM)
            
            # بررسی match
            found_match = False
            for pda, bump, description in results:
                if pda == case['expected_vault']:
                    print(f"   ✅ MATCH FOUND!")
                    print(f"      Pattern: {description}")
                    print(f"      PDA: {pda}")
                    print(f"      Bump: {bump}")
                    found_match = True
                    break
            
            if not found_match:
                print(f"   ❌ No match found among {len(results)} patterns")
                # نمایش چند نتیجه اول
                print(f"   📋 Sample results:")
                for i, (pda, bump, desc) in enumerate(results[:5]):
                    print(f"      {i+1}. {desc}: {pda}")
        
        else:
            print(f"   ❌ Could not extract creator")

def test_failed_transaction_patterns():
    """تست الگوها روی تراکنش های ناموفق"""
    
    print("\n🔍 تست الگوها روی تراکنش های ناموفق:")
    print("="*60)
    
    # از لاگ های قبلی، creator هایی که داشتیم:
    failed_cases = [
        {
            "mint": "8Gm3878JG2n1oi4ZmVpBaUpjLRHm6HkXhLAv6kWrpump", 
            "creator": "8Gm3878JG2n1oi4ZmVpBaUpjLRHm6HkXhLAv6kWrpump",  # از لاگ
            "expected_vault": "2q68du3herVyryCQS3GTAyq5NG81kHVLcdm4WXmef9bZ"
        },
        {
            "mint": "GfjWCVbZKKPxRz3L8CD74BfATme1JhWMHqLFpdtgpump",
            "creator": "GfjWCVbZKKPxRz3L8CD74BfATme1JhWMHqLFpdtgpump",  # از لاگ  
            "expected_vault": "GpcBrLbn6JRa9wUKK4mXDzNKE5auRVQu7mVkqYVwu3Do"
        }
    ]
    
    for i, case in enumerate(failed_cases, 1):
        print(f"\n📋 Failed Case {i}:")
        print(f"   Mint: {case['mint']}")
        print(f"   Creator: {case['creator']}")
        print(f"   Expected Vault: {case['expected_vault']}")
        
        # محاسبه PDA ها
        results = find_pda_with_creator_seeds(case['creator'], case['mint'], PUMP_PROGRAM)
        
        # بررسی match
        found_match = False
        for pda, bump, description in results:
            if pda == case['expected_vault']:
                print(f"   ✅ MATCH FOUND!")
                print(f"      Pattern: {description}")
                print(f"      PDA: {pda}")
                print(f"      Bump: {bump}")
                found_match = True
                break
        
        if not found_match:
            print(f"   ❌ No match found among {len(results)} patterns")

def main():
    """تابع اصلی"""
    print("🚀 Creator-Based PDA Analysis")
    print("="*50)
    
    # تحلیل الگوهای مبتنی بر creator
    analyze_creator_based_patterns()
    
    # تست روی موارد ناموفق
    test_failed_transaction_patterns()

if __name__ == "__main__":
    main()
