const { PublicKey } = require('@solana/web3.js');

const PUMP_FUN_PROGRAM_ID = new PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');

// Expected addresses from error log
const expectedGlobalAddress = '4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf';
const expectedSecondAddress = 'Hq2wp8uJ9jCPsYgNHex8RtqdvMPfVGoYwjvF1ATiwn2Y';

// Test with empty seeds for global-like accounts
console.log('Testing hardcoded global addresses:');
const hardcodedTests = [
  [],
  [Buffer.from("")],
];

hardcodedTests.forEach((seeds, i) => {
  try {
    const [pda] = PublicKey.findProgramAddressSync(seeds, PUMP_FUN_PROGRAM_ID);
    const match = pda.toString() === expectedSecondAddress ? ' *** MATCH! ***' : '';
    console.log(`${i}: ${seeds.length ? seeds.map(s => s.toString('utf8') || '[Buffer]').join(' + ') : 'empty'} -> ${pda.toString()}${match}`);
  } catch (e) {
    console.log(`${i}: ERROR - ${e.message}`);
  }
});

// Maybe the second address is derived without any user input - just different seed words
console.log('\nTesting different static seeds for second address:');
const staticSeeds = [
  'user',
  'volume', 
  'accumulator',
  'counter',
  'state',
  'config',
  'admin',
  'fee',
  'treasury',
  'vault',
  'pool',
  'authority',
  'metadata',
  'data',
  'info'
];

staticSeeds.forEach(seed => {
  try {
    const [pda] = PublicKey.findProgramAddressSync([Buffer.from(seed)], PUMP_FUN_PROGRAM_ID);
    const match = pda.toString() === expectedSecondAddress ? ' *** MATCH! ***' : '';
    console.log(`${seed} -> ${pda.toString()}${match}`);
  } catch (e) {
    console.log(`${seed} -> ERROR`);
  }
});

// Test different length numbers
console.log('\nTesting with number seeds:');
for (let i = 0; i <= 10; i++) {
  try {
    const buffer = Buffer.alloc(1);
    buffer.writeUInt8(i, 0);
    const [pda] = PublicKey.findProgramAddressSync([buffer], PUMP_FUN_PROGRAM_ID);
    const match = pda.toString() === expectedSecondAddress ? ' *** MATCH! ***' : '';
    console.log(`[${i}] -> ${pda.toString()}${match}`);
  } catch (e) {
    console.log(`[${i}] -> ERROR`);
  }
}
