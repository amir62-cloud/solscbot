#!/usr/bin/env python3
"""
Final PDA Pattern Discovery
کشف الگوی نهایی PDA با creator های واقعی
"""

import requests
import base58
from solders.pubkey import Pubkey
import hashlib
from typing import List, Optional, Tuple

# Helius RPC endpoint
RPC_URL = "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"
PUMP_PROGRAM = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P"

def test_comprehensive_patterns(creator: str, mint: str, expected: str) -> None:
    """تست جامع الگوهای PDA"""
    
    print(f"🔍 Testing patterns for:")
    print(f"   Creator: {creator}")
    print(f"   Mint: {mint}")
    print(f"   Expected: {expected}")
    
    creator_bytes = base58.b58decode(creator)
    mint_bytes = base58.b58decode(mint)
    
    # الگوهای جامع
    patterns = [
        # Basic patterns
        ([creator_bytes], "creator_only"),
        ([mint_bytes], "mint_only"),
        ([creator_bytes, mint_bytes], "creator + mint"),
        ([mint_bytes, creator_bytes], "mint + creator"),
        
        # With string prefixes  
        ([b"creator", creator_bytes], "creator_prefix + creator"),
        ([b"vault", creator_bytes], "vault_prefix + creator"),
        ([b"creator_vault", creator_bytes], "creator_vault_prefix + creator"),
        ([b"pump", creator_bytes], "pump_prefix + creator"),
        ([b"pumpfun", creator_bytes], "pumpfun_prefix + creator"),
        
        # Creator + mint with prefixes
        ([b"creator", creator_bytes, mint_bytes], "creator_prefix + creator + mint"),
        ([b"vault", creator_bytes, mint_bytes], "vault_prefix + creator + mint"),
        ([b"creator_vault", creator_bytes, mint_bytes], "creator_vault_prefix + creator + mint"),
        ([b"pump", creator_bytes, mint_bytes], "pump_prefix + creator + mint"),
        ([b"pumpfun", creator_bytes, mint_bytes], "pumpfun_prefix + creator + mint"),
        
        # Mint + creator with prefixes
        ([b"creator", mint_bytes, creator_bytes], "creator_prefix + mint + creator"),
        ([b"vault", mint_bytes, creator_bytes], "vault_prefix + mint + creator"),
        ([b"creator_vault", mint_bytes, creator_bytes], "creator_vault_prefix + mint + creator"),
        ([b"pump", mint_bytes, creator_bytes], "pump_prefix + mint + creator"),
        ([b"pumpfun", mint_bytes, creator_bytes], "pumpfun_prefix + mint + creator"),
        
        # Order variations
        ([mint_bytes, b"creator", creator_bytes], "mint + creator_prefix + creator"),
        ([creator_bytes, b"mint", mint_bytes], "creator + mint_prefix + mint"),
        ([creator_bytes, b"vault", mint_bytes], "creator + vault_prefix + mint"),
        ([mint_bytes, b"vault", creator_bytes], "mint + vault_prefix + creator"),
        
        # Complex patterns
        ([b"pump", b"creator", creator_bytes], "pump + creator_prefix + creator"),
        ([b"pump", b"vault", creator_bytes], "pump + vault_prefix + creator"),
        ([b"pump", b"creator_vault", creator_bytes], "pump + creator_vault_prefix + creator"),
        
        # With mint included
        ([b"pump", b"creator", creator_bytes, mint_bytes], "pump + creator_prefix + creator + mint"),
        ([b"pump", b"vault", creator_bytes, mint_bytes], "pump + vault_prefix + creator + mint"),
        ([b"pump", b"creator_vault", creator_bytes, mint_bytes], "pump + creator_vault_prefix + creator + mint"),
        
        # Special pump.fun patterns
        ([b"bonding-curve", creator_bytes], "bonding-curve + creator"),
        ([b"associated-bonding-curve", creator_bytes], "associated-bonding-curve + creator"),
        ([b"global", creator_bytes], "global + creator"),
        ([b"fee", creator_bytes], "fee + creator"),
        ([b"event-authority", creator_bytes], "event-authority + creator"),
        
        # With different string encodings
        ([creator.encode('utf-8')], "creator_as_utf8_string"),
        ([mint.encode('utf-8')], "mint_as_utf8_string"),
        ([creator.encode('utf-8'), mint.encode('utf-8')], "creator_string + mint_string"),
        
        # With bump bytes
        ([creator_bytes, bytes([0])], "creator + bump_0"),
        ([creator_bytes, bytes([1])], "creator + bump_1"),
        ([creator_bytes, bytes([254])], "creator + bump_254"),
        ([creator_bytes, bytes([255])], "creator + bump_255"),
        
        ([b"creator", creator_bytes, bytes([0])], "creator_prefix + creator + bump_0"),
        ([b"creator", creator_bytes, bytes([1])], "creator_prefix + creator + bump_1"),
        ([b"creator", creator_bytes, bytes([254])], "creator_prefix + creator + bump_254"),
        ([b"creator", creator_bytes, bytes([255])], "creator_prefix + creator + bump_255"),
    ]
    
    print(f"\n🔍 Testing {len(patterns)} patterns...")
    
    for i, (seeds, description) in enumerate(patterns, 1):
        try:
            # Skip overly long seeds that might cause issues
            total_len = sum(len(s) if isinstance(s, bytes) else len(str(s).encode()) for s in seeds)
            if total_len > 100:  # Skip seeds longer than 100 bytes
                continue
                
            pda, bump = Pubkey.find_program_address(seeds, Pubkey.from_string(PUMP_PROGRAM))
            pda_str = str(pda)
            
            if pda_str == expected:
                print(f"🎉 MATCH FOUND! Pattern #{i}")
                print(f"   ✅ Pattern: {description}")
                print(f"   ✅ Seeds: {[s.hex() if isinstance(s, bytes) else str(s) for s in seeds]}")
                print(f"   ✅ PDA: {pda_str}")
                print(f"   ✅ Bump: {bump}")
                return pda_str, description
                
        except Exception as e:
            # Continue to next pattern instead of crashing
            continue
    
    print(f"❌ No match found among {len(patterns)} patterns")
    return None, None

def main():
    """تست با داده های واقعی"""
    print("🚀 Final PDA Pattern Discovery")
    print("="*60)
    
    # داده های جدید از لاگ
    test_case = {
        "creator": "5Q8p4yMtPLQzP9XsK1x6ofBXpnynebRnkip8scbCMhAb",
        "mint": "8GnM1UWU6cMuJE8hhZMGaTYM8mXs9wucdk9aHkhUpump", 
        "calculated_by_bot": "2eaF62DuZwc6TBgN4uMf29ECjBAsYMDiC1P26DwnEBhL",
        "expected_by_protocol": "3DtkPdT719rGDgdMUHAHGL5Y3XUYLkTrdbLVkK79CeJo"
    }
    
    print(f"📋 Test Case:")
    print(f"   Creator: {test_case['creator']}")
    print(f"   Mint: {test_case['mint']}")
    print(f"   Bot Calculated: {test_case['calculated_by_bot']}")
    print(f"   Protocol Expected: {test_case['expected_by_protocol']}")
    
    # تست الگوها
    pattern_found, pattern_desc = test_comprehensive_patterns(
        test_case['creator'], 
        test_case['mint'], 
        test_case['expected_by_protocol']
    )
    
    print(f"\n{'='*60}")
    if pattern_found:
        print(f"✅ SUCCESS: Pattern discovered!")
        print(f"🎯 Pattern: {pattern_desc}")
    else:
        print(f"❌ FAILED: No pattern found")
        print(f"🔍 Need to investigate further...")
        
        # Additional analysis
        print(f"\n🔍 Additional Analysis:")
        print(f"   Bot used pattern: 'creator_prefix + creator'")
        print(f"   This suggests there might be:")
        print(f"   1. Different seed pattern")
        print(f"   2. Different program ID")
        print(f"   3. Different creator extraction logic needed")

if __name__ == "__main__":
    main()
