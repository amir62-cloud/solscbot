#!/usr/bin/env python3
"""
Dynamic Creator Vault Analyzer
تحلیل گر creator vault های پویا در pump.fun

بر اساس لاگ های جدید، creator vault برای هر token جداگانه محاسبه می‌شود.
"""

import requests
import base58
from solders.pubkey import Pubkey
import hashlib
from typing import List, Optional, Tuple

# Helius RPC endpoint
RPC_URL = "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"

# Known creator vaults from failed transactions
FAILED_VAULTS = [
    "2q68du3herVyryCQS3GTAyq5NG81kHVLcdm4WXmef9bZ",  # Token: 8Gm3878JG2n1oi4ZmVpBaUpjLRHm6HkXhLAv6kWrpump
    "GpcBrLbn6JRa9wUKK4mXDzNKE5auRVQu7mVkqYVwu3Do",  # Token: GfjWCVbZKKPxRz3L8CD74BfATme1JhWMHqLFpdtgpump
]

# Token addresses from failed transactions
FAILED_TOKENS = [
    "8Gm3878JG2n1oi4ZmVpBaUpjLRHm6HkXhLAv6kWrpump",
    "GfjWCVbZKKPxRz3L8CD74BfATme1JhWMHqLFpdtgpump",
]

# Pump.fun program
PUMP_PROGRAM = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P"

def find_pda_for_token(token_mint: str, program_id: str, seeds_list: List[List[bytes]]) -> List[Tuple[str, int]]:
    """محاسبه PDA با seed های مختلف برای token خاص"""
    results = []
    
    for seeds in seeds_list:
        try:
            pda, bump = Pubkey.find_program_address(seeds, Pubkey.from_string(program_id))
            results.append((str(pda), bump))
        except Exception as e:
            print(f"❌ Error with seeds {[s.hex() if isinstance(s, bytes) else s for s in seeds]}: {e}")
    
    return results

def test_creator_vault_patterns():
    """تست الگوهای مختلف creator vault"""
    print("🔍 تست الگوهای مختلف creator vault...")
    
    for i, (token, expected_vault) in enumerate(zip(FAILED_TOKENS, FAILED_VAULTS)):
        print(f"\n{'='*60}")
        print(f"🎯 Token {i+1}: {token}")
        print(f"🎯 Expected vault: {expected_vault}")
        print(f"{'='*60}")
        
        # تبدیل آدرس ها به bytes
        token_bytes = base58.b58decode(token)
        
        # الگوهای مختلف seed
        seed_patterns = [
            # الگو 1: creator + token
            [b"creator", token_bytes],
            [b"creator_vault", token_bytes],
            [b"vault", token_bytes],
            
            # الگو 2: token + creator  
            [token_bytes, b"creator"],
            [token_bytes, b"creator_vault"],
            [token_bytes, b"vault"],
            
            # الگو 3: فقط token
            [token_bytes],
            
            # الگو 4: creator + token + bump
            [b"creator", token_bytes, bytes([0])],
            [b"creator", token_bytes, bytes([1])],
            [b"creator", token_bytes, bytes([255])],
            
            # الگو 5: متنوع
            [b"vault", b"creator", token_bytes],
            [b"pump", b"creator", token_bytes],
            [b"creator_vault", b"mint", token_bytes],
            [b"mint", b"creator", token_bytes],
        ]
        
        results = find_pda_for_token(token, PUMP_PROGRAM, seed_patterns)
        
        # بررسی نتایج
        found_match = False
        for j, (pda, bump) in enumerate(results):
            if pda == expected_vault:
                print(f"✅ MATCH FOUND!")
                print(f"   🎯 PDA: {pda}")
                print(f"   🎯 Pattern: {seed_patterns[j]}")
                print(f"   🎯 Bump: {bump}")
                found_match = True
                break
        
        if not found_match:
            print(f"❌ No matching pattern found for {token}")
            print(f"   Expected: {expected_vault}")
            print(f"   Generated {len(results)} PDAs, none matched")

def analyze_successful_transaction():
    """تحلیل تراکنش موفق برای کشف الگو"""
    print("\n🔍 تحلیل تراکنش موفق...")
    
    # تراکنش موفق شناخته شده
    successful_tx = "2HYHEi2i8ADNUGciJZReMB3VSEbTfrpxvxa5ThBPBAMrj86WvRFsCuXDZdVbZewjF7U7mfYZGCH8cKhCPmESj8kA"
    successful_mint = "27aDNXLNtddxBApbKE5NE9Mm8iSsfEqsL17MnGx4pump"
    
    # دریافت جزئیات تراکنش
    payload = {
        "jsonrpc": "2.0",
        "id": 1,
        "method": "getTransaction",
        "params": [
            successful_tx,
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
            accounts = tx_data['transaction']['message']['accountKeys']
            
            print(f"📋 Accounts in successful transaction:")
            for i, acc in enumerate(accounts):
                print(f"   {i}: {acc}")
            
            # جستجو برای creator vault محتمل
            for account in accounts:
                # تست این اکانت به عنوان creator vault
                mint_bytes = base58.b58decode(successful_mint)
                
                seed_patterns = [
                    [b"creator", mint_bytes],
                    [mint_bytes, b"creator"],
                    [b"vault", mint_bytes],
                    [mint_bytes, b"vault"],
                ]
                
                results = find_pda_for_token(successful_mint, PUMP_PROGRAM, seed_patterns)
                
                for j, (pda, bump) in enumerate(results):
                    if pda == account:
                        print(f"✅ FOUND CREATOR VAULT PATTERN!")
                        print(f"   🎯 Account: {account}")
                        print(f"   🎯 Pattern: {seed_patterns[j]}")
                        print(f"   🎯 Bump: {bump}")
                        return account, seed_patterns[j]
        
    except Exception as e:
        print(f"❌ Error analyzing successful transaction: {e}")
    
    return None, None

def main():
    """تابع اصلی"""
    print("🚀 Dynamic Creator Vault Analyzer")
    print("="*50)
    
    # تحلیل تراکنش موفق
    vault, pattern = analyze_successful_transaction()
    
    # تست الگوهای مختلف
    test_creator_vault_patterns()
    
    print("\n" + "="*50)
    print("🎯 نتیجه گیری:")
    if vault and pattern:
        print(f"✅ الگوی creator vault کشف شد:")
        print(f"   🎯 Pattern: {pattern}")
    else:
        print("❌ الگوی creator vault هنوز کشف نشده")
        print("🔍 نیاز به تحلیل بیشتر...")

if __name__ == "__main__":
    main()
