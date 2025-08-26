#!/usr/bin/env python3
"""
Program ID Investigation
بررسی Program ID های مختلف برای creator vault
"""

import requests
import base58
from solders.pubkey import Pubkey

# Helius RPC endpoint
RPC_URL = "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"

# Known program IDs
PUMP_PROGRAM = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P"
SYSTEM_PROGRAM = "11111111111111111111111111111111"
TOKEN_PROGRAM = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
ASSOCIATED_TOKEN_PROGRAM = "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL"
METADATA_PROGRAM = "metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s"

def get_account_owner(address: str) -> str:
    """دریافت owner یک اکانت"""
    payload = {
        "jsonrpc": "2.0",
        "id": 1,
        "method": "getAccountInfo",
        "params": [
            address,
            {
                "encoding": "base64",
                "commitment": "confirmed"
            }
        ]
    }
    
    try:
        response = requests.post(RPC_URL, json=payload, timeout=10)
        data = response.json()
        
        if 'result' in data and data['result'] and data['result']['value']:
            return data['result']['value']['owner']
        else:
            return "Not found"
    except Exception as e:
        return f"Error: {e}"

def test_pda_with_different_programs():
    """تست PDA با program ID های مختلف"""
    
    print("🔍 Testing PDA with different Program IDs:")
    print("="*60)
    
    # داده های test case
    creator = "5Q8p4yMtPLQzP9XsK1x6ofBXpnynebRnkip8scbCMhAb"
    expected = "3DtkPdT719rGDgdMUHAHGL5Y3XUYLkTrdbLVkK79CeJo"
    
    print(f"Creator: {creator}")
    print(f"Expected: {expected}")
    
    # بررسی owner واقعی
    actual_owner = get_account_owner(expected)
    print(f"Expected account owner: {actual_owner}")
    print()
    
    # program ID های مختلف برای تست
    programs = [
        (PUMP_PROGRAM, "Pump.fun Program"),
        (SYSTEM_PROGRAM, "System Program"),
        (TOKEN_PROGRAM, "Token Program"),
        (ASSOCIATED_TOKEN_PROGRAM, "Associated Token Program"),
        (METADATA_PROGRAM, "Metadata Program"),
        (actual_owner, "Actual Owner Program"),
    ]
    
    creator_bytes = base58.b58decode(creator)
    
    for program_id, program_name in programs:
        if program_id == "Not found" or program_id.startswith("Error"):
            continue
            
        print(f"🔍 Testing with {program_name} ({program_id}):")
        
        # تست چند الگوی اصلی
        patterns = [
            ([creator_bytes], "creator_only"),
            ([b"creator", creator_bytes], "creator_prefix + creator"),
            ([b"vault", creator_bytes], "vault_prefix + creator"),
            ([b"creator_vault", creator_bytes], "creator_vault_prefix + creator"),
        ]
        
        for seeds, description in patterns:
            try:
                pda, bump = Pubkey.find_program_address(seeds, Pubkey.from_string(program_id))
                pda_str = str(pda)
                
                if pda_str == expected:
                    print(f"   🎉 MATCH FOUND!")
                    print(f"   Pattern: {description}")
                    print(f"   Program: {program_name}")
                    print(f"   PDA: {pda_str}")
                    print(f"   Bump: {bump}")
                    return program_id, description
                    
            except Exception as e:
                continue
        
        print(f"   ❌ No match with {program_name}")
        print()
    
    print("❌ No matching program/pattern found")
    return None, None

def investigate_successful_case():
    """بررسی تراکنش موفق"""
    
    print("\n🔍 Investigating successful transaction:")
    print("="*60)
    
    creator = "HD8xYzNiuLBgbMjJSiVwWGSRoZiewEHjb26XwQVws81t"
    expected = "G5UZAVbAf46s7cKWoyKu8kYTip9DGTpbLZ2qa9Aq69dP"
    
    print(f"Creator: {creator}")
    print(f"Expected: {expected}")
    
    # بررسی owner واقعی
    actual_owner = get_account_owner(expected)
    print(f"Expected account owner: {actual_owner}")
    print()
    
    # program ID های مختلف برای تست
    programs = [
        (PUMP_PROGRAM, "Pump.fun Program"),
        (SYSTEM_PROGRAM, "System Program"),
        (TOKEN_PROGRAM, "Token Program"),
        (ASSOCIATED_TOKEN_PROGRAM, "Associated Token Program"),
        (METADATA_PROGRAM, "Metadata Program"),
        (actual_owner, "Actual Owner Program"),
    ]
    
    creator_bytes = base58.b58decode(creator)
    
    for program_id, program_name in programs:
        if program_id == "Not found" or program_id.startswith("Error"):
            continue
            
        print(f"🔍 Testing with {program_name} ({program_id}):")
        
        # تست چند الگوی اصلی
        patterns = [
            ([creator_bytes], "creator_only"),
            ([b"creator", creator_bytes], "creator_prefix + creator"),
            ([b"vault", creator_bytes], "vault_prefix + creator"),
            ([b"creator_vault", creator_bytes], "creator_vault_prefix + creator"),
        ]
        
        for seeds, description in patterns:
            try:
                pda, bump = Pubkey.find_program_address(seeds, Pubkey.from_string(program_id))
                pda_str = str(pda)
                
                if pda_str == expected:
                    print(f"   🎉 MATCH FOUND!")
                    print(f"   Pattern: {description}")
                    print(f"   Program: {program_name}")
                    print(f"   PDA: {pda_str}")
                    print(f"   Bump: {bump}")
                    return program_id, description
                    
            except Exception as e:
                continue
        
        print(f"   ❌ No match with {program_name}")
        print()
    
    print("❌ No matching program/pattern found")
    return None, None

def main():
    """تابع اصلی"""
    print("🚀 Program ID Investigation")
    print("="*60)
    
    # تست failed case
    result1 = test_pda_with_different_programs()
    
    # تست successful case  
    result2 = investigate_successful_case()
    
    print("\n" + "="*60)
    print("🎯 Summary:")
    
    if result1[0]:
        print(f"✅ Failed case solution: Program {result1[0]}, Pattern {result1[1]}")
    else:
        print("❌ Failed case: No solution found")
        
    if result2[0]:
        print(f"✅ Success case solution: Program {result2[0]}, Pattern {result2[1]}")
    else:
        print("❌ Success case: No solution found")
    
    if not result1[0] and not result2[0]:
        print("\n🤔 Both cases failed - possible reasons:")
        print("   1. Creator vault is not a PDA at all")
        print("   2. Complex multi-step derivation")
        print("   3. Different seed encoding")
        print("   4. Creator extraction is wrong")

if __name__ == "__main__":
    main()
