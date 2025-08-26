#!/usr/bin/env python3
"""
تحلیل جامع creator vault pool pump.fun
"""

import requests
import base58
import hashlib

# RPC endpoint
rpc_url = "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"

# All observed creator vault addresses from error logs
all_observed_vaults = [
    "G5UZAVbAf46s7cKWoyKu8kYTip9DGTpbLZ2qa9Aq69dP",  # Primary (11,800+ SOL)
    "2q68du3herVyryCQS3GTAyq5NG81kHVLcdm4WXmef9bZ",
    "5dDyeu7kuYmpULjDwKbM3Zrhmozj5UkTLDp1JRhFskq5", 
    "3DtkPdT719rGDgdMUHAHGL5Y3XUYLkTrdbLVkK79CeJo",
    "FPfDwUEGMQbLXntxeppBezXL3DdozNnpbDQTUqeDEh2n",
    "2LKVKSjfqbtyzXJrczPU3aHxGTGePJ2abCm5JfVrtPDY",
    "6HwiqrBfdPKdJtjgnxYK9wJCHMVqr4rDaCq6rihrpxbq",
    "3SCCJ8n1uvMzZJGr739A5oAVs3bTbgNhLpDUACw6LGn6",  # From error
    "8xxufrxStkH2EGLdP9NQ5pPTLvRDRuejyrtavwj3HpNv"   # From error
]

def check_vault_balances():
    """Check SOL balances of all observed vaults"""
    print("🏦 بررسی موجودی تمام vault های مشاهده شده")
    print("-" * 60)
    
    for vault in all_observed_vaults:
        try:
            response = requests.post(rpc_url, json={
                "jsonrpc": "2.0",
                "id": 1,
                "method": "getBalance",
                "params": [vault]
            })
            
            if response.status_code == 200:
                data = response.json()
                if 'result' in data:
                    balance_lamports = data['result']['value']
                    balance_sol = balance_lamports / 1e9
                    print(f"{vault}: {balance_sol:,.3f} SOL")
                else:
                    print(f"{vault}: ❌ Error - {data}")
            else:
                print(f"{vault}: ❌ HTTP Error {response.status_code}")
                
        except Exception as e:
            print(f"{vault}: ❌ Exception - {e}")

def analyze_creator_mapping():
    """Analyze how creators map to vaults"""
    print("\n\n🔍 تحلیل mapping creator به vault")
    print("-" * 60)
    
    # Test cases from our error logs
    test_cases = [
        {
            "creator": "4rHuqFiQxKSUZDeKGAtJk8mJeLRghkYEFmeFuv3pwSoJ",
            "expected_vault": "FPfDwUEGMQbLXntxeppBezXL3DdozNnpbDQTUqeDEh2n",
            "observed_vault": "G5UZAVbAf46s7cKWoyKu8kYTip9DGTpbLZ2qa9Aq69dP"
        },
        {
            "creator": "4rHuqFiQxKSUZDeKGAtJk8mJeLRghkYEFmeFuv3pwSoJ", 
            "expected_vault": "2LKVKSjfqbtyzXJrczPU3aHxGTGePJ2abCm5JfVrtPDY",
            "observed_vault": "2q68du3herVyryCQS3GTAyq5NG81kHVLcdm4WXmef9bZ"
        },
        {
            "creator": "Adz2iUVUceTh1rPjTPsjr8ptxBBAJjLRtuYCGA4sFNPL",
            "expected_vault": "6HwiqrBfdPKdJtjgnxYK9wJCHMVqr4rDaCq6rihrpxbq",
            "observed_vault": "5dDyeu7kuYmpULjDwKbM3Zrhmozj5UkTLDp1JRhFskq5"
        },
        {
            "creator": "Bakjp6Ugc1idhURoLdFeJs9BRCTGvh6yU5kJEt7QW4ob",
            "expected_vault": "3SCCJ8n1uvMzZJGr739A5oAVs3bTbgNhLpDUACw6LGn6",
            "observed_vault": "6HwiqrBfdPKdJtjgnxYK9wJCHMVqr4rDaCq6rihrpxbq"
        },
        {
            "creator": "AmNMqM5VbPwtG14gLBdtrqZpQrhSzavLkQPufS8CQ7LB",
            "expected_vault": "8xxufrxStkH2EGLdP9NQ5pPTLvRDRuejyrtavwj3HpNv",
            "observed_vault": "5dDyeu7kuYmpULjDwKbM3Zrhmozj5UkTLDp1JRhFskq5"
        }
    ]
    
    for i, case in enumerate(test_cases):
        print(f"\n📋 Test Case {i+1}:")
        print(f"   Creator: {case['creator']}")
        print(f"   Expected: {case['expected_vault']}")
        print(f"   Observed: {case['observed_vault']}")
        
        creator_bytes = base58.b58decode(case['creator'])
        
        # Try different algorithms
        print(f"   🔢 Algorithms:")
        
        # Algorithm 1: First 4 bytes LE
        first_4_le = int.from_bytes(creator_bytes[:4], 'little')
        index_1 = first_4_le % len(all_observed_vaults)
        print(f"      First 4 LE % {len(all_observed_vaults)}: {index_1} -> {all_observed_vaults[index_1][:8]}...")
        
        # Algorithm 2: SHA256 hash
        sha256_hash = hashlib.sha256(creator_bytes).digest()
        sha256_int = int.from_bytes(sha256_hash[:4], 'little')
        index_2 = sha256_int % len(all_observed_vaults)
        print(f"      SHA256 % {len(all_observed_vaults)}: {index_2} -> {all_observed_vaults[index_2][:8]}...")
        
        # Algorithm 3: Simple sum
        byte_sum = sum(creator_bytes)
        index_3 = byte_sum % len(all_observed_vaults)
        print(f"      Byte Sum % {len(all_observed_vaults)}: {index_3} -> {all_observed_vaults[index_3][:8]}...")
        
        # Check if expected vault is in our pool
        if case['expected_vault'] in all_observed_vaults:
            expected_index = all_observed_vaults.index(case['expected_vault'])
            print(f"   ✅ Expected vault is at index {expected_index}")
        else:
            print(f"   ❌ Expected vault NOT in our pool!")

def find_correct_algorithm():
    """Try to reverse engineer the correct algorithm"""
    print("\n\n🧮 تلاش برای یافتن الگوریتم صحیح")
    print("-" * 60)
    
    # Update pool with all observed addresses
    complete_pool = list(set(all_observed_vaults))  # Remove duplicates
    complete_pool.sort()  # Sort for consistency
    
    print(f"Complete pool ({len(complete_pool)} addresses):")
    for i, addr in enumerate(complete_pool):
        print(f"  {i}: {addr}")
    
    print(f"\n🔍 Testing with complete pool of {len(complete_pool)} addresses...")

if __name__ == "__main__":
    check_vault_balances()
    analyze_creator_mapping()
    find_correct_algorithm()
