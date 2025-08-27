// bin/extract-pumpfun-account-order.js
const { Connection, PublicKey } = require('@solana/web3.js');
const fs = require('fs');

(async () => {
  const RPC = process.env.RPC_HTTP_LIST || "https://api.mainnet-beta.solana.com";
  const conn = new Connection(RPC, 'confirmed');

  // 1) وارد یک signature موفق که روی chain بوده شو
  // از لاگت یک signature که توی لاگها موفق بوده یا کسی توی پلتفرم منتشر کرده استفاده کن.
  const sig = process.argv[2];
  if (!sig) {
    console.error("Usage: node extract-pumpfun-account-order.js <signature>");
    process.exit(1);
  }

  const tx = await conn.getTransaction(sig, { 
    commitment: 'confirmed',
    maxSupportedTransactionVersion: 0
  });
  if (!tx) {
    console.error("Transaction not found:", sig);
    process.exit(2);
  }

  // پیدا کردن instruction که به pump.fun program invoked شده
  const entries = [];
  const message = tx.transaction.message;
  const instructions = message.compiledInstructions || message.instructions || [];
  
  for (let i = 0; i < instructions.length; i++) {
    const ix = instructions[i];
    const accountKeys = message.staticAccountKeys || message.accountKeys || [];
    
    entries.push({
      index: i,
      programIdIndex: ix.programIdIndex,
      accounts: ix.accountKeyIndexes ? 
        ix.accountKeyIndexes.map(a => accountKeys[a].toString()) :
        ix.accounts ? ix.accounts.map(a => accountKeys[a].toString()) : [],
      dataLen: ix.data ? ix.data.length : 0
    });
  }

  const out = {
    signature: sig,
    slot: tx.slot,
    blockTime: tx.blockTime,
    accountKeys: (message.staticAccountKeys || message.accountKeys || []).map(k => k.toString()),
    instructions: entries,
    logMessages: tx.meta && tx.meta.logMessages ? tx.meta.logMessages : []
  };

  fs.writeFileSync(`./tmp-pumpfun-tx-${sig}.json`, JSON.stringify(out,null,2));
  console.log("Wrote ./tmp-pumpfun-tx-" + sig + ".json");
})();
