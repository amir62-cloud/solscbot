#!/usr/bin/env node

/**
 * 🔑 Private Key Format Converter
 * This utility helps convert between different private key formats for Solana
 */

const { Keypair } = require('@solana/web3.js');
const bs58 = require('bs58').default;

function convertPrivateKey(privateKey, fromFormat, toFormat) {
  try {
    let keypair;
    
    // Load the keypair based on source format
    if (fromFormat === 'base64') {
      const secretKeyBuffer = Buffer.from(privateKey, 'base64');
      keypair = Keypair.fromSecretKey(secretKeyBuffer);
    } else if (fromFormat === 'base58') {
      keypair = Keypair.fromSecretKey(bs58.decode(privateKey));
    } else if (fromFormat === 'json') {
      const secretKeyArray = JSON.parse(privateKey);
      keypair = Keypair.fromSecretKey(new Uint8Array(secretKeyArray));
    } else {
      throw new Error('Unsupported source format. Use: base64, base58, or json');
    }
    
    // Convert to target format
    const secretKey = keypair.secretKey;
    
    if (toFormat === 'base64') {
      return Buffer.from(secretKey).toString('base64');
    } else if (toFormat === 'base58') {
      return bs58.encode(secretKey);
    } else if (toFormat === 'json') {
      return JSON.stringify(Array.from(secretKey));
    } else {
      throw new Error('Unsupported target format. Use: base64, base58, or json');
    }
    
  } catch (error) {
    throw new Error(`Failed to convert private key: ${error.message}`);
  }
}

// CLI usage
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.length !== 3) {
    console.log('🔑 Private Key Format Converter');
    console.log('Usage: node extract-key.js <private_key> <from_format> <to_format>');
    console.log('Formats: base64, base58, json');
    console.log('');
    console.log('Example:');
    console.log('  node extract-key.js "your_base64_key" base64 base58');
    process.exit(1);
  }
  
  const [privateKey, fromFormat, toFormat] = args;
  
  try {
    const converted = convertPrivateKey(privateKey, fromFormat, toFormat);
    console.log(`✅ Converted from ${fromFormat} to ${toFormat}:`);
    console.log(converted);
    
    // Also show the public key
    const keypair = fromFormat === 'base64' 
      ? Keypair.fromSecretKey(Buffer.from(privateKey, 'base64'))
      : fromFormat === 'base58'
      ? Keypair.fromSecretKey(bs58.decode(privateKey))
      : Keypair.fromSecretKey(new Uint8Array(JSON.parse(privateKey)));
    
    console.log(`🔍 Public Key: ${keypair.publicKey.toBase58()}`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

module.exports = { convertPrivateKey };