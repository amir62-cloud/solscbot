#!/usr/bin/env node

/**
 * Utility to convert private key from various formats to JSON array format
 * Usage: node scripts/setup-private-key.js [base64_private_key]
 */

const fs = require('fs');
const path = require('path');
const { Keypair } = require('@solana/web3.js');

function convertPrivateKey(privateKeyInput) {
    try {
        let privateKeyBytes;
        
        // Try Base64 format first
        try {
            const privateKeyBuffer = Buffer.from(privateKeyInput, 'base64');
            if (privateKeyBuffer.length === 64) {
                privateKeyBytes = privateKeyBuffer;
                console.log('✅ Detected Base64 format');
            }
        } catch (e) {
            // Not Base64, continue
        }
        
        // Try Base58 format (Solana CLI format)
        if (!privateKeyBytes) {
            try {
                const bs58 = require('bs58');
                const privateKeyBuffer = bs58.decode(privateKeyInput);
                if (privateKeyBuffer.length === 64) {
                    privateKeyBytes = privateKeyBuffer;
                    console.log('✅ Detected Base58 format');
                }
            } catch (e) {
                // Not Base58, continue
            }
        }
        
        // Try JSON array format
        if (!privateKeyBytes) {
            try {
                const privateKeyArray = JSON.parse(privateKeyInput);
                if (Array.isArray(privateKeyArray) && privateKeyArray.length === 64) {
                    privateKeyBytes = new Uint8Array(privateKeyArray);
                    console.log('✅ Detected JSON array format');
                }
            } catch (e) {
                // Not JSON array
            }
        }
        
        if (!privateKeyBytes) {
            throw new Error('Invalid private key format. Supported formats: Base64, Base58, JSON array');
        }
        
        // Validate by creating a keypair
        const wallet = Keypair.fromSecretKey(privateKeyBytes);
        console.log('✅ Private key validated successfully');
        console.log('📍 Public key:', wallet.publicKey.toString());
        
        // Convert to JSON array
        const privateKeyArray = Array.from(privateKeyBytes);
        
        return privateKeyArray;
        
    } catch (error) {
        console.error('❌ Error converting private key:', error.message);
        throw error;
    }
}

function savePrivateKeyToFile(privateKeyArray) {
    const filePath = path.join(__dirname, '..', 'wallet-private-key.json');
    
    try {
        // Create backup if file exists
        if (fs.existsSync(filePath)) {
            const backupPath = filePath + '.backup.' + Date.now();
            fs.copyFileSync(filePath, backupPath);
            console.log('📋 Created backup:', backupPath);
        }
        
        // Write new private key
        fs.writeFileSync(filePath, JSON.stringify(privateKeyArray), 'utf8');
        console.log('✅ Private key saved to:', filePath);
        
        // Set file permissions (readable only by owner)
        fs.chmodSync(filePath, 0o600);
        console.log('🔒 File permissions set to 600 (owner read/write only)');
        
    } catch (error) {
        console.error('❌ Error saving private key:', error.message);
        throw error;
    }
}

function main() {
    console.log('🔐 Solana Private Key Setup Utility');
    console.log('====================================');
    
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        console.log('Usage: node scripts/setup-private-key.js [private_key]');
        console.log('');
        console.log('Supported formats:');
        console.log('  - Base64: 1ihq9m1oxyA2oreV+v3wa...');
        console.log('  - Base58: 5Jx8pBCXGZVGGvmH7...');
        console.log('  - JSON Array: [214,40,106,246,109,...]');
        console.log('');
        console.log('Example:');
        console.log('  node scripts/setup-private-key.js "1ihq9m1oxyA2oreV+v3waPtvb0pz0GlTw06ftZZz1/VoocBqQZXgoI64rqukPlCkBygXeX8DtHjLUYYNZTLioA=="');
        return;
    }
    
    const privateKeyInput = args[0];
    
    try {
        console.log('🔍 Processing private key...');
        const privateKeyArray = convertPrivateKey(privateKeyInput);
        
        console.log('💾 Saving to file...');
        savePrivateKeyToFile(privateKeyArray);
        
        console.log('');
        console.log('✅ Setup completed successfully!');
        console.log('⚠️  Make sure wallet-private-key.json is in your .gitignore');
        console.log('🔒 Never share your private key with anyone');
        
    } catch (error) {
        console.error('');
        console.error('❌ Setup failed:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}

module.exports = { convertPrivateKey, savePrivateKeyToFile };
