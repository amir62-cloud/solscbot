#!/usr/bin/env python3
"""
🎯 Creator Vault Detective - Final PDA Solution Finder
مقایسه تراکنش‌های موفق با ناموفق برای کشف creator vault واقعی
"""

import requests
import json
import base58

class CreatorVaultDetective:
    def __init__(self):
        self.rpc_url = "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"
        self.pump_program_id = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P"
        
        # موفق transaction از تحلیل قبل
        self.successful_case = {
            "signature": "2HYHEi2i8ADNUGciJZReMB3VSEbTfrpxvxa5ThBPBAMrj86WvRFsCuXDZdVbZewjF7U7mfYZGCH8cKhCPmESj8kA",
            "mint": "27aDNXLNtddxBApbKE5NE9Mm8iSsfEqsL17MnGx4pump",
            "accounts": [
                "4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf",  # [0] Global
                "G5UZAVbAf46s7cKWoyKu8kYTip9DGTpbLZ2qa9Aq69dP",  # [1] Fee Recipient (possible creator vault?)
                "27aDNXLNtddxBApbKE5NE9Mm8iSsfEqsL17MnGx4pump", # [2] Mint
                "CDECfhQezLYbmAfGpXdSccXGUqxkDbpXarFZeqTuHVJQ", # [3] Bonding Curve
                "3CfA3SBPwWbsW6jFrhZgfQL7rNN3qaYgGQdbcSafceXQ",  # [4] Associated Bonding
                "3am1m7xTBdyWiFVBXnh6GXm3xWKuN5innSSqtL4xxbS2",  # [5] Associated User
                "HD8xYzNiuLBgbMjJSiVwWGSRoZiewEHjb26XwQVws81t", # [6] User
                "11111111111111111111111111111111",              # [7] System Program
                "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",  # [8] Token Program
                "5dDyeu7kuYmpULjDwKbM3Zrhmozj5UkTLDp1JRhFskq5",  # [9] Event Authority/Creator Vault?
                "Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1", # [10] Event Authority
                "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P",  # [11] Program
                "Hq2wp8uJ9jCPsYgNHex8RtqdvMPfVGoYwjvF1ATiwn2Y", # [12] Global Volume Accumulator
                "9mG97887vx3drPMG9TvdWhK75VR3dG6CPTAhJdAuY3ji"   # [13] User Volume Accumulator?
            ]
        }
        
        # ناموفق cases از ربات ما
        self.failed_cases = [
            {
                "mint": "2Ygzy9cxXRhpVpjvjNsPuAc12CdiA3XF4yzQTHtMpump",
                "creator": "2Ygzy9cxXRhpVpjvjNsPuAc12CdiA3XF4yzQTHtMpump",
                "expected_vault": "Dc7PCKGZ6Wbt54eg6zPDSmqPL9t79g9BW5XaZRh2TTMm",
                "our_vault": "DU7RNmmdFvUk4WeTwK13QesD2p3dakH2KzG3HnKMfSfU"
            },
            {
                "mint": "DxwdR8XBwWMWeNiDtLoNN79DzmBc8vhTecwWdpg9pump",
                "creator": "DxwdR8XBwWMWeNiDtLoNN79DzmBc8vhTecwWdpg9pump",
                "expected_vault": "BDuLV2ooYxyA7AFS8LnBSBFvNSY99Kqfia5cam2o7sHz",
                "our_vault": "GWSmFaZSV6cLLCURSicMs3ZSBFvNSY99Kqfia5cam2o7sHz"
            }
        ]

    def analyze_pattern(self):
        """تحلیل الگو در تراکنش موفق"""
        print("🔍 PATTERN ANALYSIS")
        print("=" * 60)
        
        mint = self.successful_case["mint"]
        accounts = self.successful_case["accounts"]
        
        print(f"✅ Successful Transaction Analysis:")
        print(f"   Mint: {mint}")
        print(f"   Transaction has {len(accounts)} accounts")
        
        print(f"\n🎯 Key Insight: Looking at account positions...")
        print(f"   [0] Global: {accounts[0]}")
        print(f"   [1] Fee/Creator?: {accounts[1]} 🤔")
        print(f"   [2] Mint: {accounts[2]}")
        print(f"   [3] Bonding Curve: {accounts[3]}")
        print(f"   [9] Mystery Account: {accounts[9]} 🤔")
        print(f"   [13] Another Mystery: {accounts[13]} 🤔")
        
        # بررسی اینکه کدام account می‌تواند creator vault باشد
        print(f"\n🕵️ Creator Vault Candidates:")
        
        # نامزد 1: Fee recipient position (معمولاً جایی که creator vault قرار می‌گیرد)
        candidate1 = accounts[1]  # G5UZAVbAf46s7cKWoyKu8kYTip9DGTpbLZ2qa9Aq69dP
        print(f"   Candidate 1 (Fee pos): {candidate1}")
        
        # نامزد 2: Mystery account در position 9
        candidate2 = accounts[9]  # 5dDyeu7kuYmpULjDwKbM3Zrhmozj5UkTLDp1JRhFskq5
        print(f"   Candidate 2 (Pos 9): {candidate2}")
        
        # نامزد 3: Mystery account در position 13
        candidate3 = accounts[13]  # 9mG97887vx3drPMG9TvdWhK75VR3dG6CPTAhJdAuY3ji
        print(f"   Candidate 3 (Pos 13): {candidate3}")
        
        print(f"\n💡 CRITICAL DISCOVERY:")
        print(f"   بر اساس تحلیل، Creator Vault احتمالاً در position های زیر است:")
        print(f"   - Position 1: {candidate1}")
        print(f"   - Position 9: {candidate2}")
        print(f"   - Position 13: {candidate3}")
        
        return [candidate1, candidate2, candidate3]

    def test_reverse_pda_calculation(self):
        """تست محاسبه معکوس PDA"""
        print(f"\n🧪 REVERSE PDA CALCULATION TEST")
        print("=" * 60)
        
        # استفاده از mint موفق برای تست
        successful_mint = self.successful_case["mint"]
        creator_candidates = self.analyze_pattern()
        
        print(f"\n🔬 Testing with successful mint: {successful_mint}")
        
        # تست هر نامزد به عنوان creator
        for i, candidate in enumerate(creator_candidates, 1):
            print(f"\n   Testing Candidate {i}: {candidate}")
            
            # تست الگوهای مختلف seeds
            patterns = [
                (f"creator + {candidate[:8]}...", [b"creator", base58.b58decode(candidate)]),
                (f"creator-vault + {candidate[:8]}...", [b"creator-vault", base58.b58decode(candidate)]),
                (f"creator + mint + {candidate[:8]}...", [b"creator", base58.b58decode(successful_mint), base58.b58decode(candidate)]),
                (f"creator-vault + mint + {candidate[:8]}...", [b"creator-vault", base58.b58decode(successful_mint), base58.b58decode(candidate)]),
            ]
            
            for pattern_name, seeds in patterns:
                try:
                    calculated = self.find_pda_with_seeds(seeds, self.pump_program_id)
                    print(f"      {pattern_name} → {calculated[:20]}...")
                    
                    # بررسی اینکه آیا این آدرس در لیست accounts هست
                    if calculated in self.successful_case["accounts"]:
                        print(f"         🎯 FOUND! This address exists in successful transaction!")
                        return candidate, pattern_name, calculated
                        
                except Exception as e:
                    print(f"      ❌ Error: {e}")
        
        return None

    def find_pda_with_seeds(self, seeds, program_id):
        """محاسبه PDA از seeds"""
        import hashlib
        
        program_bytes = base58.b58decode(program_id)
        seed_data = b"".join(seeds)
        seed_data += program_bytes
        seed_data += b"ProgramDerivedAddress"
        
        hash_result = hashlib.sha256(seed_data).digest()
        return base58.b58encode(hash_result).decode('utf-8')[:44]

    def generate_final_solution(self):
        """تولید راه‌حل نهایی"""
        print(f"\n🎯 FINAL SOLUTION GENERATION")
        print("=" * 60)
        
        # تست reverse calculation
        result = self.test_reverse_pda_calculation()
        
        if result:
            creator, pattern, calculated_address = result
            print(f"\n✅ SUCCESS! Found the pattern:")
            print(f"   Creator: {creator}")
            print(f"   Pattern: {pattern}")
            print(f"   Calculated Address: {calculated_address}")
            
            print(f"\n🔧 CODE SOLUTION:")
            print(f"   Replace your creator vault calculation with:")
            if "creator-vault" in pattern:
                print(f"   seeds = [Buffer.from('creator-vault'), creatorPublicKey.toBuffer()]")
            else:
                print(f"   seeds = [Buffer.from('creator'), creatorPublicKey.toBuffer()]")
            
            print(f"\n💡 IMPORTANT:")
            print(f"   - The creator is NOT the mint address!")
            print(f"   - The creator is: {creator}")
            print(f"   - This suggests creator extraction logic needs fixing")
            
        else:
            print(f"\n❌ Pattern not found in current analysis")
            print(f"   Need deeper investigation of successful transactions")
            
            # Plan B: آنالیز manual
            print(f"\n📋 MANUAL ANALYSIS REQUIRED:")
            print(f"   1. Check if Fee Recipient IS the creator vault:")
            print(f"      Address: G5UZAVbAf46s7cKWoyKu8kYTip9DGTpbLZ2qa9Aq69dP")
            
            print(f"\n   2. Check mystery accounts as potential creator vaults:")
            print(f"      Mystery 1: 5dDyeu7kuYmpULjDwKbM3Zrhmozj5UkTLDp1JRhFskq5")
            print(f"      Mystery 2: 9mG97887vx3drPMG9TvdWhK75VR3dG6CPTAhJdAuY3ji")

    def run_detective_analysis(self):
        """اجرای تحلیل کامل کارآگاه"""
        print("🕵️ CREATOR VAULT DETECTIVE ANALYSIS")
        print("=" * 80)
        
        print(f"🎯 Mission: Find the real creator vault calculation method")
        print(f"📊 Data: 1 successful transaction + 2 failed cases")
        
        self.analyze_pattern()
        self.generate_final_solution()
        
        print(f"\n🏁 DETECTIVE REPORT COMPLETE")
        print("=" * 80)

if __name__ == "__main__":
    detective = CreatorVaultDetective()
    detective.run_detective_analysis()
