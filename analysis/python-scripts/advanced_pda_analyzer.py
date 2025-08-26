#!/usr/bin/env python3
"""
🔬 Advanced PDA Analysis - Deep Transaction Inspector
تحلیل عمقی تراکنش‌های موفق pump.fun برای کشف ساختار creator vault
"""

import requests
import json
import base58
import time

class AdvancedPDAAnalyzer:
    def __init__(self):
        self.rpc_url = "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"
        self.pump_program_id = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P"
        
    def rpc_call(self, method: str, params: list) -> dict:
        """Make RPC call to Solana"""
        payload = {
            "jsonrpc": "2.0",
            "id": 1,
            "method": method,
            "params": params
        }
        response = requests.post(self.rpc_url, json=payload)
        return response.json()

    def analyze_successful_buy_transaction(self, signature: str):
        """Analyze a successful buy transaction in detail"""
        print(f"\n🔍 Deep Analysis of Transaction: {signature}")
        print("=" * 80)
        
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
                print("❌ Transaction not found")
                return
            
            tx = response["result"]
            meta = tx.get("meta", {})
            
            # Check if successful
            if meta.get("err"):
                print(f"❌ Transaction failed: {meta['err']}")
                return
            
            # Get logs
            logs = meta.get("logMessages", [])
            
            # Check if this is a buy transaction
            is_buy = any("Instruction: Buy" in log for log in logs)
            if not is_buy:
                print("❌ This is not a buy transaction")
                return
            
            print("✅ This is a successful buy transaction!")
            
            # Extract account keys
            message = tx["transaction"]["message"]
            account_keys = []
            
            if "accountKeys" in message:
                account_keys = [key if isinstance(key, str) else key.get("pubkey", "") for key in message["accountKeys"]]
            elif "staticAccountKeys" in message:
                account_keys = message["staticAccountKeys"]
            
            print(f"\n📋 Transaction Accounts ({len(account_keys)} total):")
            for i, account in enumerate(account_keys):
                print(f"   [{i:2d}] {account}")
            
            # Look for buy instruction details
            instructions = message.get("instructions", [])
            print(f"\n🔧 Instructions ({len(instructions)} total):")
            
            for i, ix in enumerate(instructions):
                program_idx = ix.get("programIdIndex", -1)
                if program_idx < len(account_keys):
                    program_id = account_keys[program_idx]
                    if program_id == self.pump_program_id:
                        print(f"\n   🎯 Pump.fun Instruction [{i}]:")
                        print(f"      Program: {program_id}")
                        
                        accounts = ix.get("accounts", [])
                        print(f"      Accounts ({len(accounts)} used):")
                        for j, acc_idx in enumerate(accounts):
                            if acc_idx < len(account_keys):
                                account = account_keys[acc_idx]
                                print(f"         [{j:2d}] Index {acc_idx:2d} → {account}")
                        
                        # Try to identify which account is the creator vault
                        if len(accounts) >= 8:  # Standard buy instruction has ~10+ accounts
                            print(f"\n      🔍 Analyzing Account Roles:")
                            print(f"         [0] Global: {account_keys[accounts[0]] if accounts[0] < len(account_keys) else 'N/A'}")
                            print(f"         [1] Fee Recipient: {account_keys[accounts[1]] if accounts[1] < len(account_keys) else 'N/A'}")
                            print(f"         [2] Mint: {account_keys[accounts[2]] if accounts[2] < len(account_keys) else 'N/A'}")
                            print(f"         [3] Bonding Curve: {account_keys[accounts[3]] if accounts[3] < len(account_keys) else 'N/A'}")
                            print(f"         [4] Associated Bonding: {account_keys[accounts[4]] if accounts[4] < len(account_keys) else 'N/A'}")
                            print(f"         [5] Associated User: {account_keys[accounts[5]] if accounts[5] < len(account_keys) else 'N/A'}")
                            print(f"         [6] User: {account_keys[accounts[6]] if accounts[6] < len(account_keys) else 'N/A'}")
                            print(f"         [7] System Program: {account_keys[accounts[7]] if accounts[7] < len(account_keys) else 'N/A'}")
                            if len(accounts) > 8:
                                print(f"         [8] Token Program: {account_keys[accounts[8]] if accounts[8] < len(account_keys) else 'N/A'}")
                            if len(accounts) > 9:
                                print(f"         [9] Event Authority: {account_keys[accounts[9]] if accounts[9] < len(account_keys) else 'N/A'}")
                            if len(accounts) > 10:
                                print(f"         [10] Program: {account_keys[accounts[10]] if accounts[10] < len(account_keys) else 'N/A'}")
                            
                            # The creator vault is likely one of these accounts
                            mint_address = account_keys[accounts[2]] if accounts[2] < len(account_keys) else None
                            
                            if mint_address:
                                print(f"\n      🎯 Searching for Creator Vault...")
                                self.reverse_engineer_creator_vault(mint_address, account_keys, accounts)
            
            # Look for program data logs
            print(f"\n📊 Transaction Logs Analysis:")
            for i, log in enumerate(logs):
                if "Program data:" in log:
                    print(f"   [{i:2d}] {log[:100]}...")
                elif "Instruction: Buy" in log:
                    print(f"   [{i:2d}] 🎯 {log}")
                elif "error" in log.lower() or "fail" in log.lower():
                    print(f"   [{i:2d}] ❌ {log}")
            
        except Exception as e:
            print(f"❌ Error analyzing transaction: {e}")

    def reverse_engineer_creator_vault(self, mint: str, all_accounts: list, instruction_accounts: list):
        """Try to reverse engineer which account is the creator vault"""
        print(f"      🔬 Reverse Engineering Creator Vault for mint: {mint}")
        
        # Get all non-standard accounts (not system, token program, etc.)
        known_programs = {
            "11111111111111111111111111111111",  # System
            "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",  # Token
            "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL",  # AToken
            self.pump_program_id,  # Pump
            "4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf",  # Global
            "62qc2CNXwrYqQScmEdiZFFAnJR262PxWEuNQtxfafNgV",  # Fee
        }
        
        candidate_vaults = []
        for i, acc_idx in enumerate(instruction_accounts):
            if acc_idx < len(all_accounts):
                account = all_accounts[acc_idx]
                if account not in known_programs and account != mint:
                    candidate_vaults.append((i, account))
        
        print(f"      📋 Creator Vault Candidates:")
        for role_idx, vault_address in candidate_vaults:
            print(f"         Role[{role_idx}]: {vault_address}")
            
            # Try to check if this could be our missing creator vault
            # by comparing with our failed cases
            if vault_address in ["Dc7PCKGZ6Wbt54eg6zPDSmqPL9t79g9BW5XaZRh2TTMm", 
                               "BDuLV2ooYxyA7AFS8LnBSBFvNSY99Kqfia5cam2o7sHz"]:
                print(f"         🎯 MATCH! This matches our failed expected address!")
                return vault_address
        
        return None

    def get_successful_buy_transactions(self, limit: int = 5):
        """Get recent successful buy transactions"""
        print(f"📡 Fetching recent successful pump.fun transactions...")
        
        try:
            response = self.rpc_call("getSignaturesForAddress", [
                self.pump_program_id,
                {"limit": limit * 3, "commitment": "confirmed"}  # Get more to filter
            ])
            
            if "result" not in response:
                print("❌ No transactions found")
                return []
            
            signatures = []
            for tx_info in response["result"]:
                if tx_info.get("err") is None:  # Only successful transactions
                    signatures.append(tx_info["signature"])
                    if len(signatures) >= limit:
                        break
            
            print(f"✅ Found {len(signatures)} successful transactions")
            return signatures
            
        except Exception as e:
            print(f"❌ Error: {e}")
            return []

    def run_deep_analysis(self):
        """Run comprehensive deep analysis"""
        print("🚀 Starting Deep PDA Analysis for Pump.fun")
        print("=" * 80)
        
        # Get successful transactions
        successful_txs = self.get_successful_buy_transactions(3)
        
        if not successful_txs:
            print("❌ No successful transactions found")
            return
        
        # Analyze each transaction
        for i, signature in enumerate(successful_txs, 1):
            print(f"\n🔍 Analysis {i}/{len(successful_txs)}")
            self.analyze_successful_buy_transaction(signature)
            
            if i < len(successful_txs):
                time.sleep(0.5)  # Rate limiting
        
        print(f"\n🎯 ANALYSIS COMPLETE")
        print("=" * 80)
        print("💡 Next steps:")
        print("   1. Look for patterns in successful creator vault addresses")
        print("   2. Compare account roles between successful and failed transactions")
        print("   3. Try to reverse engineer the exact PDA seeds")

if __name__ == "__main__":
    analyzer = AdvancedPDAAnalyzer()
    analyzer.run_deep_analysis()
