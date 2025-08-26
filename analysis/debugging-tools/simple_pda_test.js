#!/usr/bin/env node

/**
 * 🔍 Simple PDA Test - Direct Test with Known Values
 */

const { Connection, PublicKey } = require('@solana/web3.js');

// Configuration
const RPC_URL = "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f";
const PUMP_PROGRAM_ID = new PublicKey("6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P");

class SimplePDATest {
    constructor() {
        this.connection = new Connection(RPC_URL, 'confirmed');
    }

    async checkAccountExists(address) {
        try {
            const accountInfo = await this.connection.getAccountInfo(new PublicKey(address));
            const exists = accountInfo !== null;
            return exists;
        } catch (error) {
            return false;
        }
    }

    calculateCreatorVaultPDA(mint, creator) {
        console.log(`🏗️ Testing PDA for:`);
        console.log(`   Mint: ${mint}`);
        console.log(`   Creator: ${creator}`);
        
        try {
            const mintPubkey = new PublicKey(mint);
            const creatorPubkey = new PublicKey(creator);
            
            const seeds = [
                Buffer.from("creator-vault", "utf8"),
                mintPubkey.toBuffer(),
                creatorPubkey.toBuffer()
            ];
            
            const [pda, bump] = PublicKey.findProgramAddressSync(seeds, PUMP_PROGRAM_ID);
            
            console.log(`   📍 Calculated PDA: ${pda.toBase58()}`);
            console.log(`   🔢 Bump: ${bump}`);
            console.log(`   📋 Seeds: ["creator-vault", mint.toBuffer(), creator.toBuffer()]`);
            
            return {
                pda: pda.toBase58(),
                bump: bump
            };
            
        } catch (error) {
            console.log(`   ❌ Error: ${error.message}`);
            return null;
        }
    }

    async testKnownValues() {
        console.log("=" * 80);
        console.log("🔍 TESTING KNOWN VALUES FROM TRANSACTION");
        console.log("=" * 80);
        
        const mint = "2E8dVd79jKPwk5SCz621HRjSFBsQce5toihhEG8rpump";
        
        // Test different potential creators
        const creators = [
            "AreSXNRAsnwrKaQvg2H5trpQNqfprRPT62Y5EDU5h7xf", // Fee payer from analysis
            "BqUrQ1t9EMjDYW5xVroLZJgwBWVeTbsW7Lcmb7bGpump", // Second account
            "11111111111111111111111111111111", // System program (what bot is getting)
        ];
        
        for (const creator of creators) {
            console.log(`\n--- Testing Creator: ${creator} ---`);
            
            const result = this.calculateCreatorVaultPDA(mint, creator);
            
            if (result) {
                console.log(`   🔍 Checking if account exists...`);
                const exists = await this.checkAccountExists(result.pda);
                console.log(`   ${exists ? '✅ ACCOUNT EXISTS!' : '❌ Account not found'}`);
                
                if (exists) {
                    console.log(`\n🎯 SOLUTION FOUND!`);
                    console.log(`   ✅ Correct Creator: ${creator}`);
                    console.log(`   ✅ Correct Creator Vault: ${result.pda}`);
                    console.log(`   ✅ Bump: ${result.bump}`);
                    break;
                }
            }
        }
        
        // Also test what the bot calculated in its logs
        console.log(`\n--- Bot's Calculation from Logs ---`);
        console.log(`From bot logs, it calculated:`);
        console.log(`   Creator Vault: CY4mzdnGxpPPUCpM5BRXy6cvTRPnV5oo9DLZEeQF7dD5`);
        console.log(`   But transaction expected: 3kfLBHtbkE7Xbh8QqaJjtigAo67oQjXvSbGM3qvhmDMr`);
        
        console.log(`\n🔍 Checking bot's calculated address...`);
        const botExists = await this.checkAccountExists("CY4mzdnGxpPPUCpM5BRXy6cvTRPnV5oo9DLZEeQF7dD5");
        console.log(`   Bot's address exists: ${botExists ? '✅ YES' : '❌ NO'}`);
        
        console.log(`\n🔍 Checking transaction's expected address...`);
        const expectedExists = await this.checkAccountExists("3kfLBHtbkE7Xbh8QqaJjtigAo67oQjXvSbGM3qvhmDMr");
        console.log(`   Expected address exists: ${expectedExists ? '✅ YES' : '❌ NO'}`);
    }
}

async function main() {
    const test = new SimplePDATest();
    await test.testKnownValues();
}

if (require.main === module) {
    main().catch(error => {
        console.error("❌ Error:", error.message);
        process.exit(1);
    });
}
