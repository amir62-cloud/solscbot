const { PublicKey } = require('@solana/web3.js');

const PUMP_FUN_PROGRAM_ID = new PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');

// Test different parameters to match the expected address
const expectedSecondAddress = 'Hq2wp8uJ9jCPsYgNHex8RtqdvMPfVGoYwjvF1ATiwn2Y';
const sampleUser = new PublicKey('BqShb6hn5zg9cZRwSj2bFB1iiA6GkDhh1VAUS8vYHs4c'); // Our wallet

console.log('Expected second address:', expectedSecondAddress);
console.log('Our wallet:', sampleUser.toString());

// Test different combinations
const variations = [
  // Different seeds
  ['user', sampleUser.toBuffer()],
  ['user-volume', sampleUser.toBuffer()],
  ['user_volume', sampleUser.toBuffer()],
  ['volume', sampleUser.toBuffer()],
  
  // Different parameter order
  [sampleUser.toBuffer(), Buffer.from('user')],
  [sampleUser.toBuffer(), Buffer.from('volume')],
  [sampleUser.toBuffer(), Buffer.from('user-volume')],
  
  // Just user without any prefix
  [sampleUser.toBuffer()],
  
  // Global + user combination
  [Buffer.from('global'), sampleUser.toBuffer()],
  [Buffer.from('global-user'), sampleUser.toBuffer()],
  
  // Test with different string representations of user
  [Buffer.from('user'), Buffer.from(sampleUser.toString())],
  [Buffer.from('volume'), Buffer.from(sampleUser.toString())],
];

console.log('\nTesting different seed combinations for user volume accumulator:');
variations.forEach((seeds, i) => {
  try {
    const [pda] = PublicKey.findProgramAddressSync(seeds, PUMP_FUN_PROGRAM_ID);
    const match = pda.toString() === expectedSecondAddress ? ' *** MATCH! ***' : '';
    console.log(`${i}: ${seeds.map(s => s.toString('utf8') || '[Buffer]').join(' + ')} -> ${pda.toString()}${match}`);
  } catch (e) {
    console.log(`${i}: ERROR`);
  }
});

// Test if the second address is for the PUMP program itself
const PUMP_PROGRAM = new PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');
console.log('\nTesting with PUMP_PROGRAM as parameter:');
const pumpSeeds = [
  ['user', PUMP_PROGRAM.toBuffer()],
  ['global-user'],
  ['accumulator'],
  [Buffer.from('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P')],
];

pumpSeeds.forEach((seeds, i) => {
  try {
    const [pda] = PublicKey.findProgramAddressSync(seeds, PUMP_FUN_PROGRAM_ID);
    const match = pda.toString() === expectedSecondAddress ? ' *** MATCH! ***' : '';
    console.log(`${i}: ${seeds.map(s => s.toString('utf8') || '[Buffer]').join(' + ')} -> ${pda.toString()}${match}`);
  } catch (e) {
    console.log(`${i}: ERROR`);
  }
});
