const { PublicKey } = require('@solana/web3.js');

const PUMP_FUN_PROGRAM_ID = new PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');

// Test different seed combinations for global volume accumulator
const seeds = [
  'global',
  'global-volume', 
  'globalvolume',
  'volume-global',
  'volume',
  'global_volume',
  'accumulator',
  'global-accumulator'
];

console.log('Testing Global Volume Accumulator Seeds:');
seeds.forEach(seed => {
  try {
    const [pda] = PublicKey.findProgramAddressSync(
      [Buffer.from(seed)],
      PUMP_FUN_PROGRAM_ID
    );
    console.log(`Seed: "${seed}" -> ${pda.toString()}`);
  } catch (e) {
    console.log(`Seed: "${seed}" -> ERROR`);
  }
});

// The expected address from the error log
const expectedAddress = '4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf';
console.log('\nExpected address:', expectedAddress);

// Test user volume accumulator with a sample user
const sampleUser = new PublicKey('BqShb6hn5zg9cZRwSj2bFB1iiA6GkDhh1VAUS8vYHs4c'); // Our wallet

const userSeeds = [
  'user',
  'user-volume',
  'uservolume', 
  'volume-user',
  'user_volume'
];

console.log('\nTesting User Volume Accumulator Seeds:');
userSeeds.forEach(seed => {
  try {
    const [pda] = PublicKey.findProgramAddressSync(
      [Buffer.from(seed), sampleUser.toBuffer()],
      PUMP_FUN_PROGRAM_ID
    );
    console.log(`Seed: "${seed}" -> ${pda.toString()}`);
  } catch (e) {
    console.log(`Seed: "${seed}" -> ERROR`);
  }
});
