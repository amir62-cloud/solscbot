// bin/check-instruction-ordering.js
const { readFileSync } = require('fs');
const { Connection, PublicKey } = require('@solana/web3.js');

// محل فایل خروجی از task1
const sampleJson = JSON.parse(readFileSync(process.argv[2], 'utf8'));
console.log("Sample tx loaded:", process.argv[2]);

// print the pumpfun instruction account list (first instruction matching programId)
const programId = process.env.PUMP_PROGRAM_ID || "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P";
const instructions = sampleJson.instructions;
let targetIx = null;
for(const i of instructions) {
  // programIdIndex gives index in accountKeys for programId
  const programKey = sampleJson.accountKeys[i.programIdIndex];
  if(programKey === programId) {
    targetIx = i;
    break;
  }
}
if(!targetIx) {
  console.error("No instruction for programId", programId);
  process.exit(1);
}
console.log("Reference instruction accounts (chain order):");
console.log(targetIx.accounts);
console.log("Full accountKeys (message):");
console.log(sampleJson.accountKeys);
console.log("Log messages (snippet):", sampleJson.logMessages.slice(0,50).join("\n"));
