#!/usr/bin/env python3
"""
Simple PDA Pattern Test
تست ساده الگوهای PDA اصلی
"""

import base58
from solders.pubkey import Pubkey

PUMP_PROGRAM = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P"

def test_basic_patterns():
    """تست الگوهای اصلی PDA"""
    
    creator = "5Q8p4yMtPLQzP9XsK1x6ofBXpnynebRnkip8scbCMhAb"
    mint = "8GnM1UWU6cMuJE8hhZMGaTYM8mXs9wucdk9aHkhUpump"
    expected = "3DtkPdT719rGDgdMUHAHGL5Y3XUYLkTrdbLVkK79CeJo"
    
    print(f"🔍 Testing PDA patterns:")
    print(f"   Creator: {creator}")
    print(f"   Mint: {mint}")  
    print(f"   Expected: {expected}")
    print()
    
    creator_bytes = base58.b58decode(creator)
    mint_bytes = base58.b58decode(mint)
    
    # الگوهای اصلی
    patterns = [
        ([creator_bytes], "creator_only"),
        ([b"creator", creator_bytes], "creator_prefix + creator"),
        ([b"vault", creator_bytes], "vault_prefix + creator"),
        ([creator_bytes, mint_bytes], "creator + mint"),
        ([mint_bytes, creator_bytes], "mint + creator"),
        ([b"creator", creator_bytes, mint_bytes], "creator_prefix + creator + mint"),
        ([b"vault", creator_bytes, mint_bytes], "vault_prefix + creator + mint"),
        ([b"creator_vault", creator_bytes], "creator_vault_prefix + creator"),
        ([b"creator_vault", creator_bytes, mint_bytes], "creator_vault_prefix + creator + mint"),
    ]
    
    for i, (seeds, description) in enumerate(patterns, 1):
        try:
            pda, bump = Pubkey.find_program_address(seeds, Pubkey.from_string(PUMP_PROGRAM))
            pda_str = str(pda)
            
            print(f"{i:2d}. {description}")
            print(f"    Result: {pda_str}")
            
            if pda_str == expected:
                print(f"    🎉 MATCH FOUND!")
                return description
            else:
                print(f"    ❌ No match")
            print()
                
        except Exception as e:
            print(f"{i:2d}. {description}")
            print(f"    ❌ Error: {e}")
            print()
    
    print("❌ No matching pattern found")
    return None

def test_successful_transaction():
    """تست با تراکنش موفق"""
    
    print("\n" + "="*60)
    print("🔍 Testing with successful transaction data:")
    
    # از تحلیل های قبلی
    creator = "HD8xYzNiuLBgbMjJSiVwWGSRoZiewEHjb26XwQVws81t"
    mint = "27aDNXLNtddxBApbKE5NE9Mm8iSsfEqsL17MnGx4pump"
    expected = "G5UZAVbAf46s7cKWoyKu8kYTip9DGTpbLZ2qa9Aq69dP"
    
    print(f"   Creator: {creator}")
    print(f"   Mint: {mint}")
    print(f"   Expected: {expected}")
    print()
    
    creator_bytes = base58.b58decode(creator)
    mint_bytes = base58.b58decode(mint)
    
    patterns = [
        ([creator_bytes], "creator_only"),
        ([b"creator", creator_bytes], "creator_prefix + creator"),
        ([b"vault", creator_bytes], "vault_prefix + creator"),
        ([creator_bytes, mint_bytes], "creator + mint"),
        ([mint_bytes, creator_bytes], "mint + creator"),
        ([b"creator", creator_bytes, mint_bytes], "creator_prefix + creator + mint"),
        ([b"vault", creator_bytes, mint_bytes], "vault_prefix + creator + mint"),
        ([b"creator_vault", creator_bytes], "creator_vault_prefix + creator"),
        ([b"creator_vault", creator_bytes, mint_bytes], "creator_vault_prefix + creator + mint"),
    ]
    
    for i, (seeds, description) in enumerate(patterns, 1):
        try:
            pda, bump = Pubkey.find_program_address(seeds, Pubkey.from_string(PUMP_PROGRAM))
            pda_str = str(pda)
            
            print(f"{i:2d}. {description}")
            print(f"    Result: {pda_str}")
            
            if pda_str == expected:
                print(f"    🎉 MATCH FOUND!")
                return description
            else:
                print(f"    ❌ No match")
            print()
                
        except Exception as e:
            print(f"{i:2d}. {description}")
            print(f"    ❌ Error: {e}")
            print()
    
    print("❌ No matching pattern found")
    return None

def main():
    """تابع اصلی"""
    print("🚀 Simple PDA Pattern Test")
    print("="*60)
    
    # تست با failed transaction
    pattern1 = test_basic_patterns()
    
    # تست با successful transaction
    pattern2 = test_successful_transaction()
    
    print("\n" + "="*60)
    print("🎯 Summary:")
    print(f"   Failed case pattern: {pattern1 or 'Not found'}")
    print(f"   Success case pattern: {pattern2 or 'Not found'}")
    
    if not pattern1 and not pattern2:
        print("\n❓ Neither case matched - possible explanations:")
        print("   1. Creator vault might not be a PDA")
        print("   2. Different program ID is used")
        print("   3. More complex seed pattern")
        print("   4. Creator extraction is still incorrect")

if __name__ == "__main__":
    main()
