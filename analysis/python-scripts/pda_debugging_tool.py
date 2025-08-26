#!/usr/bin/env python3
"""
🔍 PDA Debugging Tool - مرحله به مرحله تحلیل Creator و PDA
"""

import json
import sys
import base64
import struct
from typing import Dict, Any, Optional, List, Tuple
import requests
from solders.pubkey import Pubkey
from solders.system_program import ID as SYSTEM_PROGRAM_ID
import hashlib

# Configuration
RPC_URL = "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"
PUMP_PROGRAM_ID = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P"
TOKEN_PROGRAM_ID = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"

class PDADebuggingTool:
    def __init__(self):
        self.headers = {
            'Content-Type': 'application/json'
        }
    
    def rpc_call(self, method: str, params: list) -> dict:
        """RPC call به Solana"""
        payload = {
            "jsonrpc": "2.0",
            "id": 1,
            "method": method,
            "params": params
        }
        
        try:
            response = requests.post(RPC_URL, json=payload, headers=self.headers, timeout=30)
            response.raise_for_status()
            result = response.json()
            
            if 'error' in result:
                print(f"❌ RPC Error: {result['error']}")
                return None
                
            return result.get('result')
        except Exception as e:
            print(f"❌ Network Error: {e}")
            return None
    
    def get_transaction_details(self, signature: str) -> Optional[Dict[str, Any]]:
        """دریافت جزئیات کامل تراکنش"""
        print(f"📡 Fetching transaction: {signature}")
        
        result = self.rpc_call("getTransaction", [
            signature,
            {
                "encoding": "json",
                "commitment": "confirmed",
                "maxSupportedTransactionVersion": 0
            }
        ])
        
        if not result:
            print("❌ Transaction not found")
            return None
            
        print("✅ Transaction fetched successfully")
        return result
    
    def extract_creator_from_logs(self, logs: List[str]) -> Optional[str]:
        """استخراج creator از logs تراکنش"""
        print("\n🔍 Analyzing transaction logs for creator...")
        
        creator_candidates = []
        
        for i, log in enumerate(logs):
            print(f"Log {i}: {log}")
            
            # Check for create instruction patterns
            if "Program log: Instruction: Create" in log:
                print(f"  ✅ Found Create instruction at log {i}")
                
                # Look for subsequent logs with addresses
                for j in range(i+1, min(i+10, len(logs))):
                    next_log = logs[j]
                    
                    # Look for 32-byte base58 addresses (not system program)
                    if len(next_log.strip()) == 44 and next_log != "11111111111111111111111111111111":
                        try:
                            # Validate it's a valid pubkey
                            test_pubkey = Pubkey.from_string(next_log.strip())
                            candidate = str(test_pubkey)
                            if candidate not in creator_candidates and candidate != str(SYSTEM_PROGRAM_ID):
                                creator_candidates.append(candidate)
                                print(f"  📝 Creator candidate: {candidate}")
                        except:
                            continue
        
        # Also check account keys from transaction
        print(f"\n📋 Found {len(creator_candidates)} creator candidates from logs")
        
        if creator_candidates:
            return creator_candidates[0]  # Return first valid candidate
        
        return None
    
    def extract_creator_from_account_keys(self, transaction: Dict[str, Any]) -> Optional[str]:
        """استخراج creator از account keys تراکنش"""
        print("\n🔑 Analyzing account keys for creator...")
        
        try:
            account_keys = transaction['transaction']['message']['accountKeys']
            print(f"Total account keys: {len(account_keys)}")
            
            for i, account in enumerate(account_keys):
                pubkey = account if isinstance(account, str) else account.get('pubkey', '')
                print(f"Account {i}: {pubkey}")
                
                # Skip system program and token program
                if pubkey not in [str(SYSTEM_PROGRAM_ID), TOKEN_PROGRAM_ID, PUMP_PROGRAM_ID]:
                    # First non-system account is likely the fee payer/creator
                    if i > 0:  # Skip first account (usually fee payer)
                        print(f"  📝 Potential creator: {pubkey}")
                        return pubkey
            
            # If no good candidate found, return fee payer
            if len(account_keys) > 0:
                fee_payer = account_keys[0] if isinstance(account_keys[0], str) else account_keys[0].get('pubkey', '')
                print(f"  📝 Using fee payer as creator: {fee_payer}")
                return fee_payer
                
        except Exception as e:
            print(f"❌ Error extracting from account keys: {e}")
        
        return None
    
    def calculate_pda(self, seeds: List[bytes], program_id: str) -> Tuple[str, int]:
        """محاسبه PDA با seeds داده شده"""
        try:
            program_pubkey = Pubkey.from_string(program_id)
            
            # Try to find PDA with error handling
            try:
                pda, bump = Pubkey.find_program_address(seeds, program_pubkey)
                return str(pda), bump
            except Exception as pda_error:
                # If PDA calculation fails, try manual calculation
                print(f"   ⚠️ PDA calculation failed: {str(pda_error)[:50]}...")
                return None, None
                
        except Exception as e:
            print(f"❌ Error in PDA setup: {e}")
            return None, None
    
    def debug_creator_vault_pda(self, mint: str, creator: str) -> Dict[str, Any]:
        """تحلیل کامل Creator Vault PDA"""
        print(f"\n🏗️ Creator Vault PDA Analysis:")
        print(f"   Mint: {mint}")
        print(f"   Creator: {creator}")
        
        results = {}
        
        # Calculate with different seed combinations
        seed_combinations = [
            # Current implementation
            {
                "name": "Current Bot Implementation",
                "seeds": [b"creator-vault", bytes(Pubkey.from_string(mint)), bytes(Pubkey.from_string(creator))]
            },
            # Alternative implementations
            {
                "name": "String Seeds",
                "seeds": [b"creator-vault", mint.encode(), creator.encode()]
            },
            {
                "name": "Only Mint",
                "seeds": [b"creator-vault", bytes(Pubkey.from_string(mint))]
            },
            {
                "name": "Mint + Creator String",
                "seeds": [bytes(Pubkey.from_string(mint)), creator.encode()]
            }
        ]
        
        for combo in seed_combinations:
            try:
                print(f"   🧪 Testing {combo['name']}...")
                pda, bump = self.calculate_pda(combo["seeds"], PUMP_PROGRAM_ID)
                if pda:
                    results[combo["name"]] = {
                        "pda": pda,
                        "bump": bump,
                        "seeds": [s.hex() if isinstance(s, bytes) else str(s) for s in combo["seeds"]]
                    }
                    print(f"   ✅ {combo['name']}: {pda} (bump: {bump})")
                else:
                    print(f"   ❌ {combo['name']}: Failed to calculate")
            except Exception as e:
                print(f"   ❌ {combo['name']}: Error: {str(e)[:50]}...")
        
        return results
    
    def check_account_exists(self, address: str) -> bool:
        """بررسی وجود account در blockchain"""
        result = self.rpc_call("getAccountInfo", [
            address,
            {"encoding": "base64", "commitment": "confirmed"}
        ])
        
        exists = result is not None and result.get('value') is not None
        print(f"   Account {address}: {'✅ EXISTS' if exists else '❌ NOT FOUND'}")
        return exists
    
    def find_correct_creator_vault(self, mint: str, possible_creators: List[str]) -> Optional[str]:
        """پیدا کردن Creator Vault درست با تست creators مختلف"""
        print(f"\n🎯 Finding correct Creator Vault for mint: {mint}")
        
        for creator in possible_creators:
            print(f"\n   Testing creator: {creator}")
            
            # Test current implementation
            try:
                seeds = [b"creator-vault", bytes(Pubkey.from_string(mint)), bytes(Pubkey.from_string(creator))]
                pda, bump = self.calculate_pda(seeds, PUMP_PROGRAM_ID)
                
                if pda and self.check_account_exists(pda):
                    print(f"   ✅ FOUND! Creator Vault: {pda}")
                    return creator, pda
                    
            except Exception as e:
                print(f"   ❌ Error testing creator {creator}: {e}")
        
        print(f"   ❌ No valid Creator Vault found")
        return None, None
    
    def analyze_transaction_complete(self, signature: str, expected_mint: str = None):
        """تحلیل کامل یک تراکنش"""
        print("=" * 80)
        print(f"🔍 COMPLETE TRANSACTION ANALYSIS")
        print(f"Signature: {signature}")
        if expected_mint:
            print(f"Expected Mint: {expected_mint}")
        print("=" * 80)
        
        # 1. Get transaction
        tx_data = self.get_transaction_details(signature)
        if not tx_data:
            return
        
        # 2. Extract creators using different methods
        print(f"\n📋 CREATOR EXTRACTION METHODS:")
        
        creators = []
        
        # Method 1: From logs
        if 'logs' in tx_data['meta']:
            creator_from_logs = self.extract_creator_from_logs(tx_data['meta']['logs'])
            if creator_from_logs:
                creators.append(("From Logs", creator_from_logs))
        
        # Method 2: From account keys
        creator_from_keys = self.extract_creator_from_account_keys(tx_data)
        if creator_from_keys:
            creators.append(("From Account Keys", creator_from_keys))
        
        # Method 3: Fee payer
        try:
            fee_payer = tx_data['transaction']['message']['accountKeys'][0]
            if isinstance(fee_payer, dict):
                fee_payer = fee_payer.get('pubkey', '')
            creators.append(("Fee Payer", fee_payer))
        except:
            pass
        
        print(f"\nFound {len(creators)} potential creators:")
        unique_creators = []
        for method, creator in creators:
            print(f"   {method}: {creator}")
            if creator not in unique_creators:
                unique_creators.append(creator)
        
        # 3. Test PDA calculations
        if expected_mint and unique_creators:
            print(f"\n🏗️ PDA CALCULATIONS FOR MINT: {expected_mint}")
            
            for creator in unique_creators:
                print(f"\n--- Testing Creator: {creator} ---")
                self.debug_creator_vault_pda(expected_mint, creator)
        
        # 4. Find actual working creator vault
        if expected_mint and unique_creators:
            print(f"\n🎯 FINDING ACTUAL CREATOR VAULT:")
            correct_creator, correct_vault = self.find_correct_creator_vault(expected_mint, unique_creators)
            
            if correct_creator:
                print(f"\n✅ SOLUTION FOUND!")
                print(f"   Correct Creator: {correct_creator}")
                print(f"   Correct Creator Vault: {correct_vault}")
                
                # Show the exact seeds that work
                seeds = [b"creator-vault", bytes(Pubkey.from_string(expected_mint)), bytes(Pubkey.from_string(correct_creator))]
                print(f"   Seeds: {[s.hex() if isinstance(s, bytes) else str(s) for s in seeds]}")
            else:
                print(f"\n❌ NO WORKING SOLUTION FOUND")

def main():
    if len(sys.argv) < 2:
        print("Usage: python3 pda_debugging_tool.py <signature> [mint_address]")
        print("\nExample:")
        print("python3 pda_debugging_tool.py 122ykK99N88NJjRcyei2d3BQxhGTPiudr9ym1EiMHxECu7aoFeimkYUyV2FU8o1baGhnRxuQcDtpjWvehTfiAmtE")
        sys.exit(1)
    
    signature = sys.argv[1]
    mint_address = sys.argv[2] if len(sys.argv) > 2 else None
    
    tool = PDADebuggingTool()
    tool.analyze_transaction_complete(signature, mint_address)

if __name__ == "__main__":
    main()
