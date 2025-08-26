#!/usr/bin/env python3
"""
🔍 Brute Force PDA Finder - تست همه combinations ممکن
"""

import sys
import itertools
from solders.pubkey import Pubkey
from solders.system_program import ID as SYSTEM_PROGRAM_ID

# Configuration
PUMP_PROGRAM_ID = Pubkey.from_string("6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P")

# Known addresses from the transaction
KNOWN_ADDRESSES = [
    "AreSXNRAsnwrKaQvg2H5trpQNqfprRPT62Y5EDU5h7xf",  # Fee payer
    "2E8dVd79jKPwk5SCz621HRjSFBsQce5toihhEG8rpump",   # Mint
    "BqUrQ1t9EMjDYW5xVroLZJgwBWVeTbsW7Lcmb7bGpump",   # Second account
    "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P",    # Pump program
    "11111111111111111111111111111111",               # System program
]

# Possible seed strings
SEED_STRINGS = [
    "creator-vault",
    "vault", 
    "creator",
    "bonding-curve",
    "curve",
    "user",
    "mint",
    "token",
    ""  # Empty string
]

def find_pda_combination(target_pda: str, mint: str, max_combinations: int = 1000):
    """
    Brute force تمام combinations ممکن تا PDA target پیدا شود
    """
    
    print(f"🎯 Target PDA: {target_pda}")
    print(f"🔍 Mint: {mint}")
    print(f"🧪 Testing up to {max_combinations} combinations...")
    print()
    
    mint_pubkey = Pubkey.from_string(mint)
    target = Pubkey.from_string(target_pda)
    
    tested = 0
    
    # Test different seed combinations
    for num_seeds in range(1, 5):  # Test 1 to 4 seeds
        print(f"Testing {num_seeds}-seed combinations...")
        
        # Generate all possible seed combinations
        for seed_combo in itertools.combinations_with_replacement(SEED_STRINGS + KNOWN_ADDRESSES, num_seeds):
            if tested >= max_combinations:
                break
                
            tested += 1
            
            try:
                # Convert to bytes
                seeds = []
                for seed in seed_combo:
                    if seed == "":
                        continue  # Skip empty strings
                    elif len(seed) == 44:  # Likely a pubkey
                        try:
                            pubkey = Pubkey.from_string(seed)
                            seeds.append(bytes(pubkey))
                        except:
                            seeds.append(seed.encode('utf-8'))
                    else:  # String seed
                        seeds.append(seed.encode('utf-8'))
                
                if not seeds:
                    continue
                
                # Try to find PDA
                try:
                    pda, bump = Pubkey.find_program_address(seeds, PUMP_PROGRAM_ID)
                    
                    if str(pda) == target_pda:
                        print(f"\n🎯 MATCH FOUND!")
                        print(f"   Seeds: {list(seed_combo)}")
                        print(f"   PDA: {pda}")
                        print(f"   Bump: {bump}")
                        print(f"   Tested: {tested} combinations")
                        return seed_combo, bump
                        
                except:
                    continue  # Skip invalid combinations
                    
            except Exception as e:
                continue
        
        if tested >= max_combinations:
            break
    
    print(f"\n❌ No match found after testing {tested} combinations")
    return None, None

def test_specific_patterns(target_pda: str, mint: str):
    """
    تست patterns مشخص که احتمال بالایی دارند
    """
    
    print(f"\n🧪 Testing specific high-probability patterns...")
    
    patterns = [
        # Standard creator-vault patterns
        {
            "name": "creator-vault + mint + fee_payer",
            "seeds": [b"creator-vault", bytes(Pubkey.from_string(mint)), bytes(Pubkey.from_string("AreSXNRAsnwrKaQvg2H5trpQNqfprRPT62Y5EDU5h7xf"))]
        },
        {
            "name": "creator-vault + mint + second_account", 
            "seeds": [b"creator-vault", bytes(Pubkey.from_string(mint)), bytes(Pubkey.from_string("BqUrQ1t9EMjDYW5xVroLZJgwBWVeTbsW7Lcmb7bGpump"))]
        },
        
        # Alternative orders
        {
            "name": "mint + creator-vault + fee_payer",
            "seeds": [bytes(Pubkey.from_string(mint)), b"creator-vault", bytes(Pubkey.from_string("AreSXNRAsnwrKaQvg2H5trpQNqfprRPT62Y5EDU5h7xf"))]
        },
        {
            "name": "fee_payer + mint + creator-vault",
            "seeds": [bytes(Pubkey.from_string("AreSXNRAsnwrKaQvg2H5trpQNqfprRPT62Y5EDU5h7xf")), bytes(Pubkey.from_string(mint)), b"creator-vault"]
        },
        
        # Different seed strings
        {
            "name": "vault + mint + fee_payer",
            "seeds": [b"vault", bytes(Pubkey.from_string(mint)), bytes(Pubkey.from_string("AreSXNRAsnwrKaQvg2H5trpQNqfprRPT62Y5EDU5h7xf"))]
        },
        {
            "name": "creator + mint + fee_payer", 
            "seeds": [b"creator", bytes(Pubkey.from_string(mint)), bytes(Pubkey.from_string("AreSXNRAsnwrKaQvg2H5trpQNqfprRPT62Y5EDU5h7xf"))]
        },
        
        # Only two seeds
        {
            "name": "mint + fee_payer",
            "seeds": [bytes(Pubkey.from_string(mint)), bytes(Pubkey.from_string("AreSXNRAsnwrKaQvg2H5trpQNqfprRPT62Y5EDU5h7xf"))]
        },
        {
            "name": "creator-vault + mint",
            "seeds": [b"creator-vault", bytes(Pubkey.from_string(mint))]
        }
    ]
    
    for pattern in patterns:
        try:
            pda, bump = Pubkey.find_program_address(pattern["seeds"], PUMP_PROGRAM_ID)
            
            print(f"   {pattern['name']}: {pda}")
            
            if str(pda) == target_pda:
                print(f"   🎯 MATCH! {pattern['name']}")
                print(f"   Seeds: {[s.hex() if isinstance(s, bytes) else str(s) for s in pattern['seeds']]}")
                print(f"   Bump: {bump}")
                return pattern, bump
                
        except Exception as e:
            print(f"   ❌ {pattern['name']}: Error - {e}")
    
    return None, None

def main():
    target_pda = "3kfLBHtbkE7Xbh8QqaJjtigAo67oQjXvSbGM3qvhmDMr"
    mint = "2E8dVd79jKPwk5SCz621HRjSFBsQce5toihhEG8rpump"
    
    print("=" * 80)
    print("🔍 BRUTE FORCE PDA FINDER")
    print("=" * 80)
    
    # First try specific patterns
    pattern, bump = test_specific_patterns(target_pda, mint)
    
    if not pattern:
        # If no match, try brute force
        print(f"\nNo match in specific patterns. Starting brute force...")
        seeds, bump = find_pda_combination(target_pda, mint, max_combinations=5000)
        
        if seeds:
            print(f"\n✅ SOLUTION FOUND via brute force!")
        else:
            print(f"\n❌ No solution found. The PDA might use:")
            print(f"   1. More than 4 seeds")
            print(f"   2. Unusual seed patterns")
            print(f"   3. Account addresses not in our known list")
    else:
        print(f"\n✅ SOLUTION FOUND via specific pattern!")

if __name__ == "__main__":
    main()
