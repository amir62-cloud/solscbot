#!/usr/bin/env python3
"""
Enhanced Creator Vault Analysis
تحلیل گر پیشرفته creator vault در pump.fun

بررسی دقیق‌تر آدرس های creator vault
"""

import requests
import base58
from solders.pubkey import Pubkey
import hashlib
from typing import List, Optional, Tuple

# Helius RPC endpoint
RPC_URL = "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f"

def is_on_curve(pubkey_str: str) -> bool:
    """بررسی اینکه آیا آدرس روی curve هست (PDA نیست)"""
    try:
        pubkey = Pubkey.from_string(pubkey_str)
        # اگر روی curve باشد، PDA نیست
        return pubkey.is_on_curve()
    except:
        return False

def analyze_creator_vaults():
    """تحلیل creator vault های مختلف"""
    
    # آدرس های مختلف creator vault
    vaults = {
        "Fixed Vault (Success)": "G5UZAVbAf46s7cKWoyKu8kYTip9DGTpbLZ2qa9Aq69dP",
        "Expected for Token 1": "2q68du3herVyryCQS3GTAyq5NG81kHVLcdm4WXmef9bZ", 
        "Expected for Token 2": "GpcBrLbn6JRa9wUKK4mXDzNKE5auRVQu7mVkqYVwu3Do"
    }
    
    print("🔍 تحلیل creator vault های مختلف:")
    print("="*60)
    
    for name, vault in vaults.items():
        on_curve = is_on_curve(vault)
        print(f"📋 {name}:")
        print(f"   Address: {vault}")
        print(f"   On Curve: {on_curve} ({'❌ PDA' if not on_curve else '✅ Regular Key'})")
        print()

def get_account_info(address: str) -> dict:
    """دریافت اطلاعات اکانت"""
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
        return data.get('result', {})
    except Exception as e:
        print(f"❌ Error getting account info: {e}")
        return {}

def analyze_account_details():
    """تحلیل جزئیات اکانت ها"""
    
    vaults = [
        "G5UZAVbAf46s7cKWoyKu8kYTip9DGTpbLZ2qa9Aq69dP",
        "2q68du3herVyryCQS3GTAyq5NG81kHVLcdm4WXmef9bZ", 
        "GpcBrLbn6JRa9wUKK4mXDzNKE5auRVQu7mVkqYVwu3Do"
    ]
    
    print("🔍 تحلیل جزئیات اکانت ها:")
    print("="*60)
    
    for i, vault in enumerate(vaults, 1):
        print(f"📋 Vault {i}: {vault}")
        
        account_info = get_account_info(vault)
        
        if account_info and account_info.get('value'):
            account_data = account_info['value']
            print(f"   ✅ Account exists")
            print(f"   Owner: {account_data.get('owner', 'Unknown')}")
            print(f"   Lamports: {account_data.get('lamports', 0)}")
            print(f"   Executable: {account_data.get('executable', False)}")
            
            if account_data.get('data'):
                data_len = len(account_data['data'][0]) if account_data['data'][0] else 0
                print(f"   Data length: {data_len} bytes")
        else:
            print(f"   ❌ Account does not exist or is empty")
        
        print()

def analyze_successful_buy_transaction():
    """تحلیل تراکنش buy موفق"""
    
    # بررسی تراکنش موفق 
    tx_sig = "2HYHEi2i8ADNUGciJZReMB3VSEbTfrpxvxa5ThBPBAMrj86WvRFsCuXDZdVbZewjF7U7mfYZGCH8cKhCPmESj8kA"
    
    payload = {
        "jsonrpc": "2.0",
        "id": 1,
        "method": "getTransaction",
        "params": [
            tx_sig,
            {
                "encoding": "json",
                "commitment": "confirmed",
                "maxSupportedTransactionVersion": 0
            }
        ]
    }
    
    try:
        response = requests.post(RPC_URL, json=payload, timeout=30)
        data = response.json()
        
        if 'result' in data and data['result']:
            tx_data = data['result']
            
            # بررسی لاگ ها برای Buy instruction
            logs = tx_data.get('meta', {}).get('logMessages', [])
            
            print("🔍 لاگ های تراکنش موفق:")
            print("="*60)
            
            buy_instruction_found = False
            for i, log in enumerate(logs):
                if "Instruction: Buy" in log:
                    buy_instruction_found = True
                    print(f"✅ Buy instruction found at log {i}")
                elif buy_instruction_found and ("AnchorError" in log or "Error" in log):
                    print(f"❌ Error found: {log}")
                elif buy_instruction_found and "Program" in log and "success" in log:
                    print(f"✅ Success: {log}")
                    break
            
            if not buy_instruction_found:
                print("❌ No Buy instruction found in transaction")
            
    except Exception as e:
        print(f"❌ Error analyzing transaction: {e}")

def reverse_engineer_pattern():
    """تلاش برای reverse engineering الگوی creator vault"""
    
    print("\n🔍 Reverse Engineering Creator Vault Pattern:")
    print("="*60)
    
    # داده های شناخته شده
    successful_mint = "27aDNXLNtddxBApbKE5NE9Mm8iSsfEqsL17MnGx4pump"
    successful_vault = "G5UZAVbAf46s7cKWoyKu8kYTip9DGTpbLZ2qa9Aq69dP"
    
    failed_cases = [
        ("8Gm3878JG2n1oi4ZmVpBaUpjLRHm6HkXhLAv6kWrpump", "2q68du3herVyryCQS3GTAyq5NG81kHVLcdm4WXmef9bZ"),
        ("GfjWCVbZKKPxRz3L8CD74BfATme1JhWMHqLFpdtgpump", "GpcBrLbn6JRa9wUKK4mXDzNKE5auRVQu7mVkqYVwu3Do")
    ]
    
    print(f"✅ Successful case:")
    print(f"   Mint: {successful_mint}")
    print(f"   Vault: {successful_vault}")
    print(f"   On Curve: {is_on_curve(successful_vault)}")
    
    print(f"\n❌ Failed cases:")
    for mint, vault in failed_cases:
        print(f"   Mint: {mint}")
        print(f"   Expected Vault: {vault}")  
        print(f"   On Curve: {is_on_curve(vault)}")
        print()
    
    # فرضیه: اگر همه off-curve باشند، پس PDA هستند
    # اگر successful vault on-curve باشد، پس ثابت است
    
    successful_on_curve = is_on_curve(successful_vault)
    failed_on_curves = [is_on_curve(vault) for _, vault in failed_cases]
    
    print(f"🎯 تحلیل:")
    if successful_on_curve and not any(failed_on_curves):
        print("✅ فرضیه: Creator vault یک آدرس ثابت است (not PDA)")
        print("❌ مشکل: ربات ما از همین آدرس استفاده می‌کند اما ناموفق است")
        print("🔍 احتمال: ممکن است creator vault بر اساس creator تغییر کند")
    elif not successful_on_curve and not any(failed_on_curves):
        print("✅ فرضیه: Creator vault یک PDA است")
        print("🔍 احتمال: الگوی seed ها هنوز کشف نشده")
    else:
        print("❓ الگو نامشخص - نیاز به تحلیل بیشتر")

def main():
    """تابع اصلی"""
    print("🚀 Enhanced Creator Vault Analysis")
    print("="*50)
    
    # تحلیل on-curve بودن آدرس ها
    analyze_creator_vaults()
    
    # تحلیل جزئیات اکانت ها
    analyze_account_details()
    
    # تحلیل تراکنش موفق
    analyze_successful_buy_transaction()
    
    # reverse engineering
    reverse_engineer_pattern()

if __name__ == "__main__":
    main()
