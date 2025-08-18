// 🔓 ابزار بازیابی کلید خصوصی - فقط برای پشتیبان‌گیری
import { Keypair } from '@solana/web3.js';
import { createDecipheriv, scrypt } from 'crypto';
import { promisify } from 'util';
import bs58 from 'bs58';

/**
 * 🔓 رمزگشایی امن کلید خصوصی با AES-256-GCM
 */
async function decryptPrivateKey(encryptedData: string, password: string): Promise<Keypair> {
    try {
        const scryptAsync = promisify(scrypt);
        const parts = encryptedData.split(':');
        if (parts.length !== 4) throw new Error('Invalid encrypted data format');

        const salt = Buffer.from(parts[0], 'hex');
        const iv = Buffer.from(parts[1], 'hex');
        const authTag = Buffer.from(parts[2], 'hex');
        const encrypted = parts[3];

        const key = (await scryptAsync(password, salt, 32)) as Buffer;
        const decipher = createDecipheriv('aes-256-gcm', key, iv);
        decipher.setAuthTag(authTag);

        let decrypted = decipher.update(encrypted, 'hex', 'utf8');
        decrypted += decipher.final('utf8');

        if (!decrypted) throw new Error('Invalid password or corrupted data');

        const privateKeyBytes = new Uint8Array(Buffer.from(decrypted, 'hex'));
        return Keypair.fromSecretKey(privateKeyBytes);
    } catch (error: any) {
        throw new Error(`Failed to decrypt private key: ${error.message}`);
    }
}

async function main() {
    console.log('🔑 Wallet Decryption Tool');
    console.log('⚠️  WARNING: This tool reveals your private key in plain text!');
    console.log('📝 Use only for backup purposes in a secure environment.\n');
    
    const encryptedKey = process.env.ENCRYPTED_PRIVATE_KEY;
    const password = process.env.MASTER_PASSWORD;

    if (!encryptedKey || !password) {
        console.error('❌ Please set ENCRYPTED_PRIVATE_KEY and MASTER_PASSWORD in your environment.');
        console.log('\nExample usage:');
        console.log('ENCRYPTED_PRIVATE_KEY="salt:iv:authTag:data..." MASTER_PASSWORD="your_password" npx ts-node scripts/decrypt-wallet.ts');
        return;
    }

    try {
        console.log('⏳ Decrypting...');
        const keypair = await decryptPrivateKey(encryptedKey, password);
        const base58PrivateKey = bs58.encode(keypair.secretKey);

        console.log('\n✅ Decryption Successful!');
        console.log('--------------------------------------------------');
        console.log('🔑 Your Base58 Private Key (KEEP IT SAFE!):');
        console.log(base58PrivateKey);
        console.log('--------------------------------------------------');
        console.log('📋 Public Key:', keypair.publicKey.toString());
        console.log('\n⚠️  Remember to clear your terminal history after use!');

    } catch (error) {
        console.error('\n❌ Decryption Failed:');
        console.error(error);
    }
}

main().catch(console.error);
