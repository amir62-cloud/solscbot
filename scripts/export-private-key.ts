/**
 * Export Solana private key in Base58 format for Phantom/Solflare import.
 * Security note: This prints the secret to stdout. Run locally and handle carefully.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import bs58 from 'bs58';

function main() {
  const keypairPath = path.join(os.homedir(), '.config', 'solana', 'id.json');
  if (!fs.existsSync(keypairPath)) {
    console.error(`❌ Keypair not found at ${keypairPath}`);
    process.exit(1);
  }
  const raw = fs.readFileSync(keypairPath, 'utf8');
  const arr: number[] = JSON.parse(raw);
  const secretKey = Uint8Array.from(arr);
  const base58 = bs58.encode(secretKey);

  console.log('\n✅ Private key (Base58) for wallet import (Phantom/Solflare):');
  console.log(base58);
  console.log('\n⚠️ Keep this secret. Anyone with this key controls your funds.');
}

main();
