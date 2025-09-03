import { Keypair } from '@solana/web3.js';

// ایجاد یک Keypair جدید
const keypair = Keypair.generate();

//console.log('Public Key:', keypair.publicKey.toBase58());
//console.log('Private Key:', keypair.secretKey);
const publicAddress = keypair.publicKey.toBase58();
console.log(publicAddress)
const newKeypair = Keypair.generate();
console.log(newKeypair)
// بدون account های خاص
//const generalFee = await feeManager.calculatePriorityFee();
//console.log(`General priority fee: ${generalFee} microlamports`);