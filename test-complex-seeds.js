const { PublicKey } = require('@solana/web3.js');

const PUMP_FUN_PROGRAM_ID = new PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');

// Check if the expected second address is simply a hardcoded PublicKey
const expectedSecondAddress = 'Hq2wp8uJ9jCPsYgNHex8RtqdvMPfVGoYwjvF1ATiwn2Y';

console.log('Expected second address:', expectedSecondAddress);

// Maybe it's not a PDA at all, but a hardcoded address
console.log('\nChecking if it\'s a valid hardcoded address...');
try {
  const hardcodedKey = new PublicKey(expectedSecondAddress);
  console.log('Valid PublicKey:', hardcodedKey.toString());
  
  // Check if it's on-curve (typical for PDAs)
  console.log('Is on-curve (typical for regular keys):', PublicKey.isOnCurve(hardcodedKey));
} catch (e) {
  console.log('Not a valid PublicKey');
}

// Since we know the global address works, let's use that and fix the user one
// Maybe the user volume accumulator is not account-specific but uses a different seed pattern

console.log('\nTesting mint-based combinations...');
// Sample mint from one of the failed transactions
const sampleMint = new PublicKey('FmZrXpr1Aen7jb4nHrPWxvTTTukJALoRvbUsC2Mspump');
const mintSeeds = [
  ['user', sampleMint.toBuffer()],
  ['volume', sampleMint.toBuffer()],
  ['accumulator', sampleMint.toBuffer()],
  [Buffer.from('user'), sampleMint.toBuffer()],
];

mintSeeds.forEach((seeds, i) => {
  try {
    const [pda] = PublicKey.findProgramAddressSync(seeds, PUMP_FUN_PROGRAM_ID);
    const match = pda.toString() === expectedSecondAddress ? ' *** MATCH! ***' : '';
    console.log(`${i}: ${seeds[0].toString('utf8')} + mint -> ${pda.toString()}${match}`);
  } catch (e) {
    console.log(`${i}: ERROR`);
  }
});

// Test with bonding curve
console.log('\nTesting bonding curve based combinations...');
const sampleBondingCurve = new PublicKey('7EEo1MFWyqhkX1wijYo5wzD18szWg9QCUPfvNvp2bu1Z');
const curveSeeds = [
  ['user', sampleBondingCurve.toBuffer()],
  ['volume', sampleBondingCurve.toBuffer()],
  ['accumulator', sampleBondingCurve.toBuffer()],
];

curveSeeds.forEach((seeds, i) => {
  try {
    const [pda] = PublicKey.findProgramAddressSync(seeds, PUMP_FUN_PROGRAM_ID);
    const match = pda.toString() === expectedSecondAddress ? ' *** MATCH! ***' : '';
    console.log(`${i}: ${seeds[0].toString('utf8')} + bonding_curve -> ${pda.toString()}${match}`);
  } catch (e) {
    console.log(`${i}: ERROR`);
  }
});

// Maybe it's the user + mint combination
console.log('\nTesting user + mint combinations...');
const sampleUser = new PublicKey('BqShb6hn5zg9cZRwSj2bFB1iiA6GkDhh1VAUS8vYHs4c');
const userMintSeeds = [
  ['user', sampleUser.toBuffer(), sampleMint.toBuffer()],
  ['volume', sampleUser.toBuffer(), sampleMint.toBuffer()],
  [sampleUser.toBuffer(), sampleMint.toBuffer()],
  ['user-volume', sampleUser.toBuffer(), sampleMint.toBuffer()],
];

userMintSeeds.forEach((seeds, i) => {
  try {
    const [pda] = PublicKey.findProgramAddressSync(seeds, PUMP_FUN_PROGRAM_ID);
    const match = pda.toString() === expectedSecondAddress ? ' *** MATCH! ***' : '';
    console.log(`${i}: user+mint combination -> ${pda.toString()}${match}`);
  } catch (e) {
    console.log(`${i}: ERROR`);
  }
});
