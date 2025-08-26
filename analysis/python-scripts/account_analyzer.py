#!/usr/bin/env python3
"""
🔍 Account Data Analyzer - تحلیل account واقعی که وجود داره
"""

import requests
import json
import base64
from solders.pubkey import Pubkey

# Configuration
RPC_URL = "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"

def rpc_call(method: str, params: list) -> dict:
    """RPC call به Solana"""
    payload = {
        "jsonrpc": "2.0",
        "id": 1,
        "method": method,
        "params": params
    }
    
    headers = {'Content-Type': 'application/json'}
    
    try:
        response = requests.post(RPC_URL, json=payload, headers=headers, timeout=30)
        response.raise_for_status()
        result = response.json()
        
        if 'error' in result:
            print(f"❌ RPC Error: {result['error']}")
            return None
            
        return result.get('result')
    except Exception as e:
        print(f"❌ Network Error: {e}")
        return None

def analyze_account(address: str):
    """تحلیل کامل یک account"""
    print(f"🔍 Analyzing account: {address}")
    
    # Get account info
    result = rpc_call("getAccountInfo", [
        address,
        {"encoding": "base64", "commitment": "confirmed"}
    ])
    
    if not result or not result.get('value'):
        print(f"❌ Account not found or empty")
        return
    
    account_info = result['value']
    
    print(f"✅ Account found!")
    print(f"   Owner: {account_info.get('owner', 'Unknown')}")
    print(f"   Lamports: {account_info.get('lamports', 0)}")
    print(f"   Executable: {account_info.get('executable', False)}")
    print(f"   Rent Epoch: {account_info.get('rentEpoch', 'Unknown')}")
    
    # Analyze data
    data = account_info.get('data')
    if data and len(data) > 0:
        try:
            # Decode base64 data
            raw_data = base64.b64decode(data[0])
            print(f"   Data Length: {len(raw_data)} bytes")
            print(f"   Data (hex): {raw_data.hex()[:100]}{'...' if len(raw_data) > 50 else ''}")
            
            # Try to extract pubkeys from data
            print(f"\n📋 Potential Pubkeys in data:")
            for i in range(0, len(raw_data) - 31, 4):  # Search for 32-byte sequences
                try:
                    potential_pubkey_bytes = raw_data[i:i+32]
                    if len(potential_pubkey_bytes) == 32:
                        potential_pubkey = Pubkey(potential_pubkey_bytes)
                        pubkey_str = str(potential_pubkey)
                        
                        # Skip system program and obvious invalid keys
                        if pubkey_str != "11111111111111111111111111111111" and not pubkey_str.startswith("1111"):
                            print(f"   Offset {i:3d}: {pubkey_str}")
                except:
                    continue
                    
        except Exception as e:
            print(f"   ❌ Error decoding data: {e}")
    
def main():
    print("=" * 80)
    print("🔍 ACCOUNT DATA ANALYZER")
    print("=" * 80)
    
    # Analyze the known existing creator vault
    expected_vault = "3kfLBHtbkE7Xbh8QqaJjtigAo67oQjXvSbGM3qvhmDMr"
    analyze_account(expected_vault)
    
    print("\n" + "=" * 80)
    print("🔍 COMPARISON WITH BOT'S CALCULATED ADDRESS")
    print("=" * 80)
    
    # Also analyze what bot calculated (should not exist)
    bot_calculated = "CY4mzdnGxpPPUCpM5BRXy6cvTRPnV5oo9DLZEeQF7dD5"
    analyze_account(bot_calculated)

if __name__ == "__main__":
    main()
