import { Connection, PublicKey } from '@solana/web3.js';

async function testGlobalAccounts() {
  console.log("🧪 Testing Global Account Ownership...");
  
  const connection = new Connection('https://api.mainnet-beta.solana.com');
  
  const accounts = [
    'Eb2KpSC8uMt9GmzyAEm5Eb1AAAgTjRaXWFjKyFXHZxF3',  // Real TX Global
    '4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf',  // Current setting
    'CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM',  // Fee
    'FaugoLfSHnoHk5xqfd957AzKV493R4fWCFmR1DxCGE8Z',  // Volume
  ];
  
  for (const addr of accounts) {
    try {
      const pubkey = new PublicKey(addr);
      const info = await connection.getAccountInfo(pubkey);
      console.log(`${addr}: ${info?.owner?.toString() || 'NOT_FOUND'}`);
    } catch (e) {
      console.log(`${addr}: ERROR - ${e.message}`);
    }
  }
  
  // Check for PumpFun Program owned accounts
  console.log("\n🔍 Looking for PUMP-OWNED accounts...");
  const pumpProgram = '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P';
  
  // Let me try to find program accounts
  try {
    const programAccounts = await connection.getProgramAccounts(new PublicKey(pumpProgram), {
      filters: [],
      commitment: 'confirmed'
    });
    console.log(`Found ${programAccounts.length} pump-owned accounts`);
    if (programAccounts.length > 0) {
      console.log("First few accounts:");
      programAccounts.slice(0, 5).forEach((acc, i) => {
        console.log(`${i}: ${acc.pubkey.toString()}`);
      });
    }
  } catch (e) {
    console.log("Error getting program accounts:", e.message);
  }
}

testGlobalAccounts().catch(console.error);
