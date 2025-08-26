#!/usr/bin/env node

/**
 * 🔍 Extract All Account Keys from Transaction
 */

const { Connection, PublicKey } = require('@solana/web3.js');

const RPC_URL = "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f";
const PUMP_PROGRAM_ID = new PublicKey("6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P");

class TransactionAccountExtractor {
    constructor() {
        this.connection = new Connection(RPC_URL, 'confirmed');
    }

    async getTransactionAccounts(signature) {
        console.log(`📡 Fetching transaction: ${signature}`);
        
        try {
            const tx = await this.connection.getTransaction(signature, {
                commitment: 'confirmed',
                maxSupportedTransactionVersion: 0
            });
            
            if (!tx) {
                console.log("❌ Transaction not found");
                return null;
            }
            
            console.log("✅ Transaction fetched successfully");
            return tx;
        } catch (error) {
            console.log(`❌ Error: ${error.message}`);
            return null;
        }
    }

    extractAllAccounts(transaction) {
        console.log("\n🔑 EXTRACTING ALL ACCOUNT KEYS:");
        
        const accounts = [];
        
        // Static account keys
        if (transaction.transaction.message.accountKeys) {
            transaction.transaction.message.accountKeys.forEach((account, index) => {
                const pubkey = typeof account === 'string' ? account : account.toBase58();
                accounts.push({
                    index,
                    type: 'static',
                    pubkey,
                    writable: transaction.transaction.message.header.numReadonlySignedAccounts > index ? false : 
                             transaction.transaction.message.header.numReadonlyUnsignedAccounts > (index - transaction.transaction.message.header.numRequiredSignatures) ? false : true
                });
            });
        }
        
        // Address lookup table accounts
        if (transaction.meta && transaction.meta.loadedAddresses) {
            if (transaction.meta.loadedAddresses.writable) {
                transaction.meta.loadedAddresses.writable.forEach((account, index) => {
                    accounts.push({
                        index: accounts.length,
                        type: 'lookup_writable',
                        pubkey: account.toBase58(),
                        writable: true
                    });
                });
            }
            
            if (transaction.meta.loadedAddresses.readonly) {
                transaction.meta.loadedAddresses.readonly.forEach((account, index) => {
                    accounts.push({
                        index: accounts.length,
                        type: 'lookup_readonly',
                        pubkey: account.toBase58(),
                        writable: false
                    });
                });
            }
        }
        
        return accounts;
    }

    async testAllAccountsAsCreator(mint, accounts, expectedPDA) {
        console.log(`\n🧪 TESTING ALL ACCOUNTS AS POTENTIAL CREATOR:`);
        console.log(`   Target PDA: ${expectedPDA}`);
        console.log(`   Mint: ${mint}`);
        
        const mintPubkey = new PublicKey(mint);
        
        for (const account of accounts) {
            console.log(`\n--- Testing Account ${account.index}: ${account.pubkey} (${account.type}) ---`);
            
            try {
                const creatorPubkey = new PublicKey(account.pubkey);
                
                // Test standard pattern
                const seeds = [
                    Buffer.from("creator-vault", "utf8"),
                    mintPubkey.toBuffer(),
                    creatorPubkey.toBuffer()
                ];
                
                const [pda, bump] = PublicKey.findProgramAddressSync(seeds, PUMP_PROGRAM_ID);
                
                console.log(`   📍 Calculated PDA: ${pda.toBase58()}`);
                console.log(`   🔢 Bump: ${bump}`);
                
                if (pda.toBase58() === expectedPDA) {
                    console.log(`   🎯 MATCH FOUND!`);
                    console.log(`   ✅ Correct Creator: ${account.pubkey}`);
                    console.log(`   ✅ Account Type: ${account.type}`);
                    console.log(`   ✅ Account Index: ${account.index}`);
                    console.log(`   ✅ Writable: ${account.writable}`);
                    return account;
                }
                
            } catch (error) {
                console.log(`   ❌ Error testing: ${error.message}`);
            }
        }
        
        console.log(`\n❌ No matching creator found among all accounts`);
        return null;
    }

    async analyzeTransaction(signature, expectedMint, expectedPDA) {
        console.log("=" * 80);
        console.log("🔍 COMPLETE ACCOUNT ANALYSIS");
        console.log("=" * 80);
        
        const transaction = await this.getTransactionAccounts(signature);
        if (!transaction) return;
        
        const accounts = this.extractAllAccounts(transaction);
        
        console.log(`\nFound ${accounts.length} total accounts:`);
        accounts.forEach(account => {
            console.log(`   [${account.index}] ${account.pubkey} (${account.type}, ${account.writable ? 'writable' : 'readonly'})`);
        });
        
        if (expectedMint && expectedPDA) {
            const solution = await this.testAllAccountsAsCreator(expectedMint, accounts, expectedPDA);
            
            if (solution) {
                console.log(`\n✅ PROBLEM SOLVED!`);
                console.log(`The correct creator is account ${solution.index}: ${solution.pubkey}`);
            }
        }
    }
}

async function main() {
    const signature = "122ykK99N88NJjRcyei2d3BQxhGTPiudr9ym1EiMHxECu7aoFeimkYUyV2FU8o1baGhnRxuQcDtpjWvehTfiAmtE";
    const expectedMint = "2E8dVd79jKPwk5SCz621HRjSFBsQce5toihhEG8rpump";
    const expectedPDA = "3kfLBHtbkE7Xbh8QqaJjtigAo67oQjXvSbGM3qvhmDMr";
    
    const extractor = new TransactionAccountExtractor();
    await extractor.analyzeTransaction(signature, expectedMint, expectedPDA);
}

if (require.main === module) {
    main().catch(error => {
        console.error("❌ Error:", error.message);
        process.exit(1);
    });
}
