#!/usr/bin/env python3
"""
تحلیل خطاهای ConstraintSeeds برای درک بهتر creator vault selection
"""

import requests
import base58

# Error data from logs
errors = [
    {
        "token": "J8oVmfVmeESb719FCnzPXmLcSi5k6sJMk7yxX6mvpump",
        "creator": "4rHuqFiQxKSUZDeKGAtJk8mJeLRghkYEFmeFuv3pwSoJ",
        "left": "G5UZAVbAf46s7cKWoyKu8kYTip9DGTpbLZ2qa9Aq69dP",
        "right": "FPfDwUEGMQbLXntxeppBezXL3DdozNnpbDQTUqeDEh2n"
    },
    {
        "token": "32Vd6GjNx6n7WMQftsm7zZZfCVK17LvBYkGPR31Mpump", 
        "creator": "4rHuqFiQxKSUZDeKGAtJk8mJeLRghkYEFmeFuv3pwSoJ",
        "left": "2q68du3herVyryCQS3GTAyq5NG81kHVLcdm4WXmef9bZ",
        "right": "2LKVKSjfqbtyzXJrczPU3aHxGTGePJ2abCm5JfVrtPDY"
    },
    {
        "token": "hWU8WJvqmMoGoHEjuC3N15jHda8Gb1Zkzp5DrGppump",
        "creator": "Adz2iUVUceTh1rPjTPsjr8ptxBBAJjLRtuYCGA4sFNPL",
        "left": "5dDyeu7kuYmpULjDwKbM3Zrhmozj5UkTLDp1JRhFskq5",
        "right": "6HwiqrBfdPKdJtjgnxYK9wJCHMVqr4rDaCq6rihrpxbq"
    }
]

def analyze_patterns():
    print("🔍 تحلیل الگوهای creator vault selection")
    print("-" * 60)
    
    for i, error in enumerate(errors):
        print(f"\n📋 خطای {i+1}:")
        print(f"   Token: {error['token']}")
        print(f"   Creator: {error['creator']}")
        print(f"   Left (Pool): {error['left']}")
        print(f"   Right (Expected): {error['right']}")
        
        # Analyze creator bytes
        creator_bytes = base58.b58decode(error['creator'])
        print(f"   Creator bytes: {creator_bytes.hex()}")
        
        # Calculate hash patterns
        creator_hash = hash(error['creator']) 
        print(f"   Creator hash: {creator_hash}")
        print(f"   Hash % 6: {creator_hash % 6}")
        
        # Check if Left matches pool
        pool_addresses = [
            "G5UZAVbAf46s7cKWoyKu8kYTip9DGTpbLZ2qa9Aq69dP",
            "2q68du3herVyryCQS3GTAyq5NG81kHVLcdm4WXmef9bZ", 
            "5dDyeu7kuYmpULjDwKbM3Zrhmozj5UkTLDp1JRhFskq5",
            "3DtkPdT719rGDgdMUHAHGL5Y3XUYLkTrdbLVkK79CeJo",
            "FPfDwUEGMQbLXntxeppBezXL3DdozNnpbDQTUqeDEh2n",
            "2LKVKSjfqbtyzXJrczPU3aHxGTGePJ2abCm5JfVrtPDY"
        ]
        
        if error['left'] in pool_addresses:
            pool_index = pool_addresses.index(error['left'])
            print(f"   ✅ Left matches pool index: {pool_index}")
        else:
            print(f"   ❌ Left not in known pool")
            
        if error['right'] in pool_addresses:
            expected_index = pool_addresses.index(error['right'])
            print(f"   🎯 Right matches pool index: {expected_index}")
        else:
            print(f"   ❓ Right not in known pool")

def test_hash_algorithms():
    print("\n\n🧮 تست الگوریتم‌های هش مختلف")
    print("-" * 60)
    
    import hashlib
    
    for error in errors:
        creator = error['creator']
        print(f"\nCreator: {creator}")
        
        # Different hash methods
        creator_bytes = base58.b58decode(creator)
        
        # Method 1: SHA256
        sha256_hash = hashlib.sha256(creator_bytes).digest()
        sha256_int = int.from_bytes(sha256_hash[:4], 'little')
        print(f"SHA256 % 6: {sha256_int % 6}")
        
        # Method 2: Simple sum
        byte_sum = sum(creator_bytes)
        print(f"Byte sum % 6: {byte_sum % 6}")
        
        # Method 3: First few bytes
        first_4_bytes = int.from_bytes(creator_bytes[:4], 'little')
        print(f"First 4 bytes % 6: {first_4_bytes % 6}")
        
        # Method 4: Last few bytes  
        last_4_bytes = int.from_bytes(creator_bytes[-4:], 'little')
        print(f"Last 4 bytes % 6: {last_4_bytes % 6}")

if __name__ == "__main__":
    analyze_patterns()
    test_hash_algorithms()
