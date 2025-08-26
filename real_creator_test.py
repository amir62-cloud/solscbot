#!/usr/bin/env python3
"""
Real Creator PDA Test
تست PDA با creator های واقعی از تراکنش های ناموفق
"""

import requests
import base58
from solders.pubkey import Pubkey
import hashlib
from typing import List, Optional, Tuple

# Helius RPC endpoint
RPC_URL = "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"
PUMP_PROGRAM = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P"

def find_pda_advanced_patterns(creator: str, mint: str, program_id: str) -> List[Tuple[str, int, str]]:
    """محاسبه PDA با الگوهای پیشرفته"""
    results = []
    
    creator_bytes = base58.b58decode(creator)
    mint_bytes = base58.b58decode(mint)
    
    # الگوهای گسترده‌تر
    seed_patterns = [
        # الگوهای اصلی
        ([creator_bytes, mint_bytes], "creator + mint"),
        ([mint_bytes, creator_bytes], "mint + creator"),
        ([b"creator", creator_bytes, mint_bytes], "creator_prefix + creator + mint"),
        ([b"vault", creator_bytes, mint_bytes], "vault_prefix + creator + mint"),
        ([b"creator_vault", creator_bytes, mint_bytes], "creator_vault_prefix + creator + mint"),
        
        # فقط creator
        ([creator_bytes], "creator_only"),
        ([b"creator", creator_bytes], "creator_prefix + creator"),
        ([b"vault", creator_bytes], "vault_prefix + creator"),
        ([b"creator_vault", creator_bytes], "creator_vault_prefix + creator"),
        
        # فقط mint
        ([mint_bytes], "mint_only"),
        ([b"creator", mint_bytes], "creator_prefix + mint"),
        ([b"vault", mint_bytes], "vault_prefix + mint"),
        ([b"creator_vault", mint_bytes], "creator_vault_prefix + mint"),
        
        # order variations
        ([mint_bytes, b"creator", creator_bytes], "mint + creator_prefix + creator"),
        ([creator_bytes, b"mint", mint_bytes], "creator + mint_prefix + mint"),
        ([creator_bytes, b"vault", mint_bytes], "creator + vault_prefix + mint"),
        ([mint_bytes, b"vault", creator_bytes], "mint + vault_prefix + creator"),
        
        # با bump های صریح
        ([creator_bytes, mint_bytes, bytes([0])], "creator + mint + bump_0"),
        ([creator_bytes, mint_bytes, bytes([1])], "creator + mint + bump_1"),
        ([creator_bytes, mint_bytes, bytes([254])], "creator + mint + bump_254"),
        ([creator_bytes, mint_bytes, bytes([255])], "creator + mint + bump_255"),
        
        # الگوهای خاص pump.fun
        ([b"pump", creator_bytes, mint_bytes], "pump + creator + mint"),
        ([b"pump_vault", creator_bytes, mint_bytes], "pump_vault + creator + mint"),
        ([b"pumpfun", creator_bytes, mint_bytes], "pumpfun + creator + mint"),
        
        # الگوهای reverse
        ([mint_bytes, creator_bytes, b"vault"], "mint + creator + vault_suffix"),
        ([creator_bytes, mint_bytes, b"vault"], "creator + mint + vault_suffix"),
        
        # ترکیبات دیگر
        ([b"pump", b"creator", creator_bytes, mint_bytes], "pump + creator_prefix + creator + mint"),
        ([b"pump", b"vault", creator_bytes, mint_bytes], "pump + vault_prefix + creator + mint"),
    ]
    
    for seeds, description in seed_patterns:
        try:
            pda, bump = Pubkey.find_program_address(seeds, Pubkey.from_string(program_id))
            results.append((str(pda), bump, description))
        except Exception as e:
            print(f"❌ Error with {description}: {e}")
    
    return results

def test_real_creators():
    """تست با creator های واقعی"""
    
    print("🔍 تست PDA با Creator های واقعی:")
    print("="*60)
    
    # موارد test با creator های واقعی
    test_cases = [
        {
            "name": "Successful Case (Known Pattern)",
            "mint": "27aDNXLNtddxBApbKE5NE9Mm8iSsfEqsL17MnGx4pump",
            "creator": "HD8xYzNiuLBgbMjJSiVwWGSRoZiewEHjb26XwQVws81t",
            "expected_vault": "G5UZAVbAf46s7cKWoyKu8kYTip9DGTpbLZ2qa9Aq69dP"
        }
    ]
    
    for case in test_cases:
        print(f"\n📋 {case['name']}:")
        print(f"   Mint: {case['mint']}")
        print(f"   Creator: {case['creator']}")
        print(f"   Expected Vault: {case['expected_vault']}")
        
        # محاسبه PDA ها
        results = find_pda_advanced_patterns(case['creator'], case['mint'], PUMP_PROGRAM)
        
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
            print(f"   📋 Top 10 results:")
            for i, (pda, bump, desc) in enumerate(results[:10]):
                print(f"      {i+1}. {desc}: {pda} (bump: {bump})")

def get_real_creators_from_failed_txs():
    """استخراج creator واقعی از تراکنش های ناموفق"""
    
    print("\n🔍 استخراج Creator های واقعی از تراکنش های ناموفق:")
    print("="*60)
    
    # از لاگ های ربات، creator های استخراج شده
    failed_extractions = [
        {
            "mint": "8Gm3878JG2n1oi4ZmVpBaUpjLRHm6HkXhLAv6kWrpump",
            "extracted_creator": "8Gm3878JG2n1oi4ZmVpBaUpjLRHm6HkXhLAv6kWrpump",  # Same as mint!
            "expected_vault": "2q68du3herVyryCQS3GTAyq5NG81kHVLcdm4WXmef9bZ"
        },
        {
            "mint": "GfjWCVbZKKPxRz3L8CD74BfATme1JhWMHqLFpdtgpump", 
            "extracted_creator": "GfjWCVbZKKPxRz3L8CD74BfATme1JhWMHqLFpdtgpump",  # Same as mint!
            "expected_vault": "GpcBrLbn6JRa9wUKK4mXDzNKE5auRVQu7mVkqYVwu3Do"
        }
    ]
    
    print("🚨 مشکل کشف شد: Creator استخراج شده = Mint Address!")
    print("این نشان می‌دهد که تابع getCreatorFromLog مشکل دارد.\n")
    
    for i, case in enumerate(failed_extractions, 1):
        print(f"📋 Failed Case {i}:")
        print(f"   Mint: {case['mint']}")
        print(f"   Extracted Creator: {case['extracted_creator']}")
        print(f"   Expected Vault: {case['expected_vault']}")
        print(f"   🚨 Creator = Mint? {case['extracted_creator'] == case['mint']}")
        
        # اگر creator درست بود، PDA تست کنیم
        if case['extracted_creator'] != case['mint']:
            results = find_pda_advanced_patterns(case['extracted_creator'], case['mint'], PUMP_PROGRAM)
            # بررسی match...
        else:
            print(f"   ❌ Invalid creator (same as mint) - cannot test PDA patterns")
        
        print()

def main():
    """تابع اصلی"""
    print("🚀 Real Creator PDA Test")
    print("="*50)
    
    # تست با creator معتبر
    test_real_creators()
    
    # بررسی مشکل creator extraction
    get_real_creators_from_failed_txs()
    
    print("\n" + "="*50)
    print("🎯 نتیجه گیری:")
    print("1. ✅ PDA pattern برای تراکنش موفق هنوز کشف نشده")
    print("2. 🚨 مشکل اصلی: getCreatorFromLog به جای creator، mint address برمی‌گرداند")
    print("3. 🔧 راه حل: اصلاح تابع getCreatorFromLog")

if __name__ == "__main__":
    main()
