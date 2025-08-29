# 🔐 Security Guide - Private Key Management

## Overview
This project uses a secure approach for managing private keys by separating them from the codebase and environment files that might be committed to version control.

## Architecture

### 🗂️ File Structure
```
solana-sniper-bot-v2/
├── .env                          # Public environment variables (safe to commit)
├── wallet-private-key.json       # Private key file (NEVER commit)
├── scripts/setup-private-key.js   # Utility for setting up private keys
└── .gitignore                    # Ensures sensitive files are not committed
```

## 🔑 Private Key Loading Priority

The application loads private keys in the following order:

1. **wallet-private-key.json** (Recommended)
   - JSON array format: `[214,40,106,246,...]`
   - Highest priority
   - Most secure (separate from config)

2. **SOLANA_PRIVATE_KEY environment variable** (Fallback)
   - Base64 format
   - Only used if JSON file doesn't exist
   - Can be set in .env for development

## ⚙️ Setup Instructions

### Method 1: Using the Setup Script (Recommended)
```bash
# Convert and save your private key
node scripts/setup-private-key.js "YOUR_PRIVATE_KEY_HERE"
```

The script supports multiple formats:
- **Base64**: `1ihq9m1oxyA2oreV+v3wa...`
- **Base58**: `5Jx8pBCXGZVGGvmH7...`
- **JSON Array**: `[214,40,106,246,109,...]`

### Method 2: Manual Setup
1. Create `wallet-private-key.json` in the project root
2. Convert your private key to a JSON array of 64 numbers
3. Save the array to the file

Example:
```json
[214,40,106,246,109,104,199,32,54,162,183,149,250,253,240,104,251,111,111,74,115,208,105,83,195,78,159,181,150,115,215,245,104,161,192,106,65,149,224,160,142,184,174,171,164,62,80,164,7,40,23,121,127,3,180,120,203,81,134,13,101,50,226,160]
```

## 🔒 Security Best Practices

### ✅ Do's
- ✅ Use `wallet-private-key.json` for private key storage
- ✅ Ensure the file has restricted permissions (600)
- ✅ Keep private keys out of version control
- ✅ Use different keys for development and production
- ✅ Create backups of your private keys securely
- ✅ Regularly rotate your keys

### ❌ Don'ts
- ❌ Never commit private keys to Git
- ❌ Never share private keys in chat or email
- ❌ Don't store private keys in plain text files
- ❌ Don't use the same key across multiple projects
- ❌ Don't store keys in public repositories

## 🚀 Production Deployment

### Option 1: File-based (Recommended)
1. Securely transfer `wallet-private-key.json` to production server
2. Set file permissions: `chmod 600 wallet-private-key.json`
3. Application will automatically load the key

### Option 2: Environment Variable
1. Set `SOLANA_PRIVATE_KEY` in your production environment
2. Remove or ensure `wallet-private-key.json` doesn't exist
3. Application will fallback to environment variable

## 📋 Verification

Test your setup:
```bash
# Check if wallet loads correctly
node -e "
const fs = require('fs');
const { Keypair } = require('@solana/web3.js');

if (fs.existsSync('./wallet-private-key.json')) {
  const keyData = JSON.parse(fs.readFileSync('./wallet-private-key.json', 'utf8'));
  const wallet = Keypair.fromSecretKey(new Uint8Array(keyData));
  console.log('✅ Wallet loaded:', wallet.publicKey.toString());
} else {
  console.log('❌ wallet-private-key.json not found');
}
"
```

## 🚨 Emergency Procedures

### If Private Key is Compromised:
1. **Immediately** transfer all funds to a new wallet
2. Generate a new private key
3. Update the private key file
4. Revoke access to the compromised key
5. Review access logs and security

### Key Recovery:
- Always maintain secure backups of your private keys
- Test backup restoration procedures regularly
- Consider using hardware wallets for high-value operations

## 📞 Support

If you encounter issues with private key setup:
1. Check file permissions and format
2. Verify the key using the verification script above
3. Ensure `.gitignore` includes `wallet-private-key.json`
4. Review application logs for detailed error messages

---
**⚠️ Remember: Your private key controls your wallet. Keep it secure!**
