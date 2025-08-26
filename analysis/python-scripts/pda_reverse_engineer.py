#!/usr/bin/env python3
"""
🔬 PDA Reverse Engineering Tool for Pump.fun
تحلیلگر قدرتمند برای کشف ساختار صحیح Creator Vault PDA

بر اساس خطاهای ConstraintSeeds، آدرس مورد انتظار را کشف می‌کند
"""

import requests
import json
import base64
import hashlib
import base58
from typing import List, Dict, Optional, Tuple
import time

class PumpFunPDAAnalyzer:
    def __init__(self):
        # RPC endpoint
        self.rpc_url = "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"
        
        # Program IDs
        self.pump_program_id = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P"
        
        # Known constants from bot
        self.known_addresses = {
            "PUMP_GLOBAL": "4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf",
            "PUMP_FEE": "62qc2CNXwrYqQScmEdiZFFAnJR262PxWEuNQtxfafNgV", 
            "PUMP_EVENT_AUTHORITY": "Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1",
            "SYSTEM_PROGRAM": "11111111111111111111111111111111",
        }
        
        # Failed transactions from our bot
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
                "our_vault": "GWSmFaZSV6cLLCURSicMs3ZSBpbaNMSe5C2seapffpMU"
            }
        ]

    def rpc_call(self, method: str, params: List) -> Dict:
        """Make RPC call to Solana"""
        payload = {
            "jsonrpc": "2.0",
            "id": 1,
            "method": method,
            "params": params
        }
        
        response = requests.post(self.rpc_url, json=payload)
        return response.json()

    def find_pda_with_seeds(self, seeds: List[bytes], program_id: str) -> str:
        """Calculate PDA from seeds and program ID using pure Python"""
        try:
            # Convert program_id from base58
            program_bytes = base58.b58decode(program_id)
            
            # Prepare seeds for hashing
            seed_data = b"".join(seeds)
            seed_data += program_bytes
            seed_data += b"ProgramDerivedAddress"
            
            # SHA256 hash
            hash_result = hashlib.sha256(seed_data).digest()
            
            # Convert to base58 (Solana address format)
            return base58.b58encode(hash_result).decode('utf-8')[:44]  # Solana addresses are 44 chars
            
        except Exception as e:
            return f"ERROR: {e}"

    def test_seed_combinations(self, mint: str, creator: str, expected: str) -> List[Dict]:
        """Test various seed combinations to find the correct one"""
        print(f"\n🔬 Testing seed combinations for:")
        print(f"   Mint: {mint}")
        print(f"   Creator: {creator}")
        print(f"   Expected: {expected}")
        print(f"   {'='*60}")
        
        results = []
        
        # Convert to bytes
        mint_bytes = base58.b58decode(mint)
        creator_bytes = base58.b58decode(creator)
        
        # Different seed patterns to test
        seed_patterns = [
            # Pattern 1: Basic creator vault patterns
            {
                "name": "creator + mint + creator",
                "seeds": [b"creator", mint_bytes, creator_bytes]
            },
            {
                "name": "creator-vault + mint + creator", 
                "seeds": [b"creator-vault", mint_bytes, creator_bytes]
            },
            {
                "name": "creator_vault + mint + creator",
                "seeds": [b"creator_vault", mint_bytes, creator_bytes]
            },
            {
                "name": "vault + mint + creator",
                "seeds": [b"vault", mint_bytes, creator_bytes]
            },
            
            # Pattern 2: Only creator (no mint)
            {
                "name": "creator + creator",
                "seeds": [b"creator", creator_bytes]
            },
            {
                "name": "creator-vault + creator",
                "seeds": [b"creator-vault", creator_bytes]
            },
            {
                "name": "creator_vault + creator", 
                "seeds": [b"creator_vault", creator_bytes]
            },
            {
                "name": "vault + creator",
                "seeds": [b"vault", creator_bytes]
            },
            
            # Pattern 3: Reversed order
            {
                "name": "creator + creator + mint",
                "seeds": [b"creator", creator_bytes, mint_bytes]
            },
            {
                "name": "creator-vault + creator + mint",
                "seeds": [b"creator-vault", creator_bytes, mint_bytes]
            },
            
            # Pattern 4: Only mint
            {
                "name": "creator + mint",
                "seeds": [b"creator", mint_bytes]
            },
            {
                "name": "creator-vault + mint",
                "seeds": [b"creator-vault", mint_bytes]
            },
        ]
        
        for pattern in seed_patterns:
            calculated = self.find_pda_with_seeds(pattern["seeds"], self.pump_program_id)
            
            is_match = calculated == expected
            status = "🎯 MATCH!" if is_match else "❌"
            
            result = {
                "pattern": pattern["name"],
                "calculated": calculated,
                "expected": expected,
                "match": is_match,
                "seeds": pattern["seeds"]
            }
            results.append(result)
            
            print(f"   {status} {pattern['name']:<25} → {calculated}")
            
            if is_match:
                print(f"   🎉 SUCCESS! Found correct pattern: {pattern['name']}")
                print(f"   💡 Seeds: {[seed.decode() if isinstance(seed, bytes) and len(seed) < 50 else f'<{type(seed).__name__}>' for seed in pattern['seeds']]}")
        
        return results

    def get_recent_pump_transactions(self, limit: int = 10) -> List[str]:
        """Get recent transactions for pump.fun program"""
        print(f"\n📡 Fetching recent pump.fun transactions...")
        
        try:
            # Get recent signatures for pump program
            response = self.rpc_call("getSignaturesForAddress", [
                self.pump_program_id,
                {"limit": limit, "commitment": "confirmed"}
            ])
            
            if "result" in response:
                signatures = [tx["signature"] for tx in response["result"]]
                print(f"✅ Found {len(signatures)} recent transactions")
                return signatures
            else:
                print(f"❌ Error fetching transactions: {response}")
                return []
                
        except Exception as e:
            print(f"❌ Exception: {e}")
            return []

    def analyze_transaction(self, signature: str) -> Dict:
        """Analyze a specific transaction for buy instructions"""
        print(f"\n🔍 Analyzing transaction: {signature[:20]}...")
        
        try:
            # Get transaction details
            response = self.rpc_call("getTransaction", [
                signature,
                {
                    "encoding": "json",
                    "maxSupportedTransactionVersion": 0,
                    "commitment": "confirmed"
                }
            ])
            
            if "result" not in response or not response["result"]:
                return {"error": "Transaction not found"}
            
            tx = response["result"]
            
            # Look for buy instruction in logs
            logs = tx.get("meta", {}).get("logMessages", [])
            
            # Check if this is a buy transaction
            is_buy = any("Instruction: Buy" in log for log in logs)
            
            if not is_buy:
                return {"type": "not_buy", "logs": logs[:5]}  # Return first 5 logs for reference
            
            # Extract account keys
            message = tx["transaction"]["message"]
            account_keys = []
            
            if "accountKeys" in message:
                account_keys = [key if isinstance(key, str) else key.get("pubkey", "") for key in message["accountKeys"]]
            elif "staticAccountKeys" in message:
                account_keys = message["staticAccountKeys"]
            
            # Look for constraint seeds errors
            constraint_error = None
            for log in logs:
                if "ConstraintSeeds" in log:
                    constraint_error = log
                    break
            
            return {
                "type": "buy",
                "signature": signature,
                "account_keys": account_keys[:10],  # First 10 accounts
                "constraint_error": constraint_error,
                "logs_sample": logs[:10],
                "success": tx.get("meta", {}).get("err") is None
            }
            
        except Exception as e:
            return {"error": str(e)}

    def test_with_known_addresses(self, mint: str, expected_vault: str) -> List[Dict]:
        """Test PDA calculation with known pump.fun addresses as creators"""
        print(f"\n🧪 Testing with known pump.fun addresses as creators...")
        print(f"   Mint: {mint}")
        print(f"   Expected vault: {expected_vault}")
        
        results = []
        
        # Test with all known addresses
        test_creators = list(self.known_addresses.values()) + [mint]  # Include mint itself
        
        for name, creator in self.known_addresses.items():
            print(f"\n   Testing {name}: {creator}")
            
            # Test different seed patterns
            patterns = [
                {
                    "name": f"creator + {name}",
                    "seeds": [b"creator", base58.b58decode(creator)]
                },
                {
                    "name": f"creator-vault + {name}",
                    "seeds": [b"creator-vault", base58.b58decode(creator)]
                },
                {
                    "name": f"creator + mint + {name}",
                    "seeds": [b"creator", base58.b58decode(mint), base58.b58decode(creator)]
                },
                {
                    "name": f"creator-vault + mint + {name}",
                    "seeds": [b"creator-vault", base58.b58decode(mint), base58.b58decode(creator)]
                }
            ]
            
            for pattern in patterns:
                calculated = self.find_pda_with_seeds(pattern["seeds"], self.pump_program_id)
                is_match = calculated == expected_vault
                
                if is_match:
                    print(f"      🎯 MATCH! {pattern['name']} → {calculated}")
                    results.append({
                        "creator_name": name,
                        "creator_address": creator,
                        "pattern": pattern["name"],
                        "calculated": calculated,
                        "match": True
                    })
                else:
                    print(f"      ❌ {pattern['name']} → {calculated[:20]}...")
        
        return results

    def run_comprehensive_analysis(self):
        """Run complete PDA analysis"""
        print("🚀 Starting Comprehensive PDA Analysis for Pump.fun")
        print("=" * 60)
        
        # Step 1: Analyze our failed cases
        print("\n📋 STEP 1: Analyzing Failed Cases from Bot")
        all_results = []
        
        for i, case in enumerate(self.failed_cases, 1):
            print(f"\n--- Case {i} ---")
            
            # Test normal seed combinations
            results = self.test_seed_combinations(
                case["mint"], 
                case["creator"], 
                case["expected_vault"]
            )
            all_results.extend(results)
            
            # Test with known addresses
            known_results = self.test_with_known_addresses(
                case["mint"],
                case["expected_vault"]
            )
            all_results.extend(known_results)
        
        # Step 2: Analyze recent transactions
        print(f"\n📋 STEP 2: Analyzing Recent Pump.fun Transactions")
        signatures = self.get_recent_pump_transactions(20)
        
        buy_transactions = []
        for sig in signatures[:10]:  # Analyze first 10
            analysis = self.analyze_transaction(sig)
            if analysis.get("type") == "buy":
                buy_transactions.append(analysis)
            time.sleep(0.1)  # Rate limiting
        
        print(f"✅ Found {len(buy_transactions)} buy transactions")
        
        # Step 3: Generate report
        print(f"\n📋 STEP 3: Generating Final Report")
        self.generate_report(all_results, buy_transactions)

    def generate_report(self, pda_results: List[Dict], buy_transactions: List[Dict]):
        """Generate comprehensive analysis report"""
        
        successful_patterns = [r for r in pda_results if r.get("match", False)]
        
        print(f"\n🎯 FINAL ANALYSIS REPORT")
        print("=" * 60)
        
        if successful_patterns:
            print(f"✅ SUCCESS! Found {len(successful_patterns)} matching patterns:")
            for pattern in successful_patterns:
                print(f"   🎉 {pattern.get('pattern', 'Unknown')}")
                if 'creator_name' in pattern:
                    print(f"      Creator: {pattern['creator_name']} ({pattern['creator_address']})")
                print(f"      Result: {pattern.get('calculated', 'N/A')}")
        else:
            print("❌ No matching patterns found in current analysis")
            print("💡 This suggests the PDA structure is more complex")
        
        print(f"\n📊 Buy Transactions Analysis:")
        print(f"   Total analyzed: {len(buy_transactions)}")
        successful_buys = [tx for tx in buy_transactions if tx.get("success", False)]
        print(f"   Successful: {len(successful_buys)}")
        failed_buys = [tx for tx in buy_transactions if not tx.get("success", False)]
        print(f"   Failed: {len(failed_buys)}")
        
        # Show constraint errors from real transactions
        constraint_errors = [tx for tx in buy_transactions if tx.get("constraint_error")]
        if constraint_errors:
            print(f"\n⚠️  Found {len(constraint_errors)} transactions with ConstraintSeeds errors:")
            for tx in constraint_errors[:3]:  # Show first 3
                print(f"   {tx['signature'][:20]}... → {tx.get('constraint_error', 'Unknown error')}")
        
        # Recommendations
        print(f"\n💡 RECOMMENDATIONS:")
        if successful_patterns:
            best_pattern = successful_patterns[0]
            print(f"   1. Use pattern: {best_pattern.get('pattern', 'Unknown')}")
            if 'creator_name' in best_pattern:
                print(f"   2. Use creator: {best_pattern['creator_name']}")
            print(f"   3. Test this pattern in your bot code")
        else:
            print(f"   1. The PDA structure may require additional reverse engineering")
            print(f"   2. Consider analyzing account data from successful transactions")
            print(f"   3. May need to examine the actual pump.fun program code")
        
        return successful_patterns

if __name__ == "__main__":
    analyzer = PumpFunPDAAnalyzer()
    analyzer.run_comprehensive_analysis()
