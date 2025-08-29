#!/usr/bin/env node

/**
 * Test wallet loading functionality
 * This script tests if the wallet can be loaded correctly from various sources
 */

const fs = require('fs');
const path = require('path');
const { Keypair } = require('@solana/web3.js');

function testWalletLoading() {
    console.log('🧪 Testing Wallet Loading Functionality');
    console.log('========================================');
    
    let walletLoaded = false;
    let publicKey = null;
    
    // Test 1: Load from JSON file
    console.log('\n1️⃣ Testing wallet loading from JSON file...');
    const privateKeyPath = path.join(__dirname, '..', 'wallet-private-key.json');
    
    if (fs.existsSync(privateKeyPath)) {
        try {
            console.log('📂 JSON file found:', privateKeyPath);
            const privateKeyData = fs.readFileSync(privateKeyPath, 'utf8');
            const privateKeyArray = JSON.parse(privateKeyData);
            
            if (!Array.isArray(privateKeyArray)) {
                throw new Error('Private key data is not an array');
            }
            
            if (privateKeyArray.length !== 64) {
                throw new Error(`Invalid array length: ${privateKeyArray.length} (expected 64)`);
            }
            
            console.log('✅ Private key array format is valid');
            
            const wallet = Keypair.fromSecretKey(new Uint8Array(privateKeyArray));
            publicKey = wallet.publicKey.toString();
            
            console.log('✅ Wallet loaded successfully from JSON file');
            console.log('📍 Public key:', publicKey);
            
            // Check file permissions
            const stats = fs.statSync(privateKeyPath);
            const permissions = (stats.mode & parseInt('777', 8)).toString(8);
            console.log('🔒 File permissions:', permissions);
            
            if (permissions === '600') {
                console.log('✅ File permissions are secure (600)');
            } else {
                console.log('⚠️  File permissions should be 600 for security');
                console.log('   Run: chmod 600 wallet-private-key.json');
            }
            
            walletLoaded = true;
            
        } catch (error) {
            console.error('❌ Error loading from JSON file:', error.message);
        }
    } else {
        console.log('📂 JSON file not found:', privateKeyPath);
    }
    
    // Test 2: Load from environment variable (fallback)
    console.log('\n2️⃣ Testing wallet loading from environment variable...');
    
    if (process.env.SOLANA_PRIVATE_KEY) {
        try {
            console.log('🌐 SOLANA_PRIVATE_KEY environment variable found');
            const privateKeyBase64 = process.env.SOLANA_PRIVATE_KEY;
            const privateKeyBuffer = Buffer.from(privateKeyBase64, 'base64');
            
            if (privateKeyBuffer.length !== 64) {
                throw new Error(`Invalid key length: ${privateKeyBuffer.length} (expected 64)`);
            }
            
            const wallet = Keypair.fromSecretKey(privateKeyBuffer);
            const envPublicKey = wallet.publicKey.toString();
            
            console.log('✅ Wallet loaded successfully from environment');
            console.log('📍 Public key:', envPublicKey);
            
            if (walletLoaded && publicKey !== envPublicKey) {
                console.log('⚠️  WARNING: Different keys found in JSON file and environment!');
                console.log('   JSON file will take priority');
            } else if (walletLoaded && publicKey === envPublicKey) {
                console.log('✅ Same key found in both sources (consistent)');
            }
            
            if (!walletLoaded) {
                walletLoaded = true;
                publicKey = envPublicKey;
            }
            
        } catch (error) {
            console.error('❌ Error loading from environment:', error.message);
        }
    } else {
        console.log('🌐 SOLANA_PRIVATE_KEY environment variable not set');
    }
    
    // Test 3: Check gitignore
    console.log('\n3️⃣ Testing security configuration...');
    
    const gitignorePath = path.join(__dirname, '..', '.gitignore');
    if (fs.existsSync(gitignorePath)) {
        const gitignoreContent = fs.readFileSync(gitignorePath, 'utf8');
        
        if (gitignoreContent.includes('wallet-private-key.json')) {
            console.log('✅ wallet-private-key.json is in .gitignore');
        } else {
            console.log('❌ wallet-private-key.json is NOT in .gitignore');
            console.log('   Add "wallet-private-key.json" to .gitignore');
        }
        
        if (gitignoreContent.includes('.env')) {
            console.log('✅ .env is in .gitignore');
        } else {
            console.log('⚠️  .env should be in .gitignore');
        }
    } else {
        console.log('⚠️  .gitignore file not found');
    }
    
    // Final results
    console.log('\n📊 Test Results');
    console.log('================');
    
    if (walletLoaded) {
        console.log('✅ Wallet loading: SUCCESS');
        console.log('📍 Final public key:', publicKey);
        
        // Test a basic operation
        try {
            const testMessage = Buffer.from('test message');
            const signature = Keypair.fromSecretKey(
                new Uint8Array(JSON.parse(fs.readFileSync(privateKeyPath, 'utf8')))
            ).sign(testMessage);
            console.log('✅ Wallet can sign messages');
        } catch (error) {
            console.log('⚠️  Wallet signing test failed:', error.message);
        }
        
    } else {
        console.log('❌ Wallet loading: FAILED');
        console.log('');
        console.log('🔧 To fix this issue:');
        console.log('1. Create wallet-private-key.json using: node scripts/setup-private-key.js "YOUR_KEY"');
        console.log('2. Or set SOLANA_PRIVATE_KEY environment variable');
    }
    
    console.log('\n🔐 Security checklist:');
    console.log('□ Private key file exists and is readable');
    console.log('□ File permissions are set to 600');
    console.log('□ wallet-private-key.json is in .gitignore');
    console.log('□ .env is in .gitignore');
    console.log('□ Private keys are not committed to version control');
    
    return walletLoaded;
}

if (require.main === module) {
    const success = testWalletLoading();
    process.exit(success ? 0 : 1);
}

module.exports = testWalletLoading;
