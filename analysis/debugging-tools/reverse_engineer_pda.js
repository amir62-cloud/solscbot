#!/usr/bin/env node

/**
 * 🔍 Reverse Engineer PDA - Find the correct seeds for expected address
 */

const { Connection, PublicKey } = require('@solana/web3.js');

const PUMP_PROGRAM_ID = new PublicKey("6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P");

class ReverseEngineerPDA {
    
    reverseEngineerSeeds(expectedPDA, mint, possibleCreators) {
        console.log(`🔍 Reverse engineering PDA: ${expectedPDA}`);
        console.log(`   Mint: ${mint}`);
        
        const mintPubkey = new PublicKey(mint);
        
        // Try different seed combinations
        const seedCombinations = [
            // Standard creator-vault patterns
            ...possibleCreators.map(creator => ({
                name: `creator-vault + mint + ${creator.slice(0,8)}...`,
                seeds: [
                    Buffer.from("creator-vault", "utf8"),
                    mintPubkey.toBuffer(),
                    new PublicKey(creator).toBuffer()
                ]
            })),
            
            // Alternative patterns
            ...possibleCreators.map(creator => ({
                name: `mint + creator + creator-vault (${creator.slice(0,8)}...)`,
                seeds: [
                    mintPubkey.toBuffer(),
                    new PublicKey(creator).toBuffer(),
                    Buffer.from("creator-vault", "utf8")
                ]
            })),
            
            // Only mint + creator
            ...possibleCreators.map(creator => ({
                name: `mint + creator only (${creator.slice(0,8)}...)`,
                seeds: [
                    mintPubkey.toBuffer(),
                    new PublicKey(creator).toBuffer()
                ]
            })),
            
            // Different string patterns
            ...possibleCreators.map(creator => ({
                name: `creator + mint + creator-vault (${creator.slice(0,8)}...)`,
                seeds: [
                    new PublicKey(creator).toBuffer(),
                    mintPubkey.toBuffer(),
                    Buffer.from("creator-vault", "utf8")
                ]
            })),
            
            // Vault pattern variations
            ...possibleCreators.map(creator => ({
                name: `vault + mint + creator (${creator.slice(0,8)}...)`,
                seeds: [
                    Buffer.from("vault", "utf8"),
                    mintPubkey.toBuffer(),
                    new PublicKey(creator).toBuffer()
                ]
            })),
            
            // Creator string patterns
            ...possibleCreators.map(creator => ({
                name: `creator-vault + mint + creator_string (${creator.slice(0,8)}...)`,
                seeds: [
                    Buffer.from("creator-vault", "utf8"),
                    mintPubkey.toBuffer(),
                    Buffer.from(creator, "utf8")
                ]
            }))
        ];
        
        console.log(`\n🧪 Testing ${seedCombinations.length} seed combinations...\n`);
        
        for (const combo of seedCombinations) {
            try {
                const [pda, bump] = PublicKey.findProgramAddressSync(combo.seeds, PUMP_PROGRAM_ID);
                
                if (pda.toBase58() === expectedPDA) {
                    console.log(`🎯 MATCH FOUND!`);
                    console.log(`   Pattern: ${combo.name}`);
                    console.log(`   PDA: ${pda.toBase58()}`);
                    console.log(`   Bump: ${bump}`);
                    console.log(`   Seeds: ${combo.seeds.map((s, i) => `[${i}] ${s.toString('hex').slice(0, 20)}...`).join(', ')}`);
                    return { pattern: combo.name, pda: pda.toBase58(), bump, seeds: combo.seeds };
                }
                
            } catch (error) {
                // Skip invalid combinations
                continue;
            }
        }
        
        console.log(`❌ No matching seed combination found`);
        return null;
    }
    
    testReverse() {
        console.log("=" * 80);
        console.log("🔍 REVERSE ENGINEERING CREATOR VAULT PDA");
        console.log("=" * 80);
        
        const expectedPDA = "3kfLBHtbkE7Xbh8QqaJjtigAo67oQjXvSbGM3qvhmDMr";
        const mint = "2E8dVd79jKPwk5SCz621HRjSFBsQce5toihhEG8rpump";
        
        const possibleCreators = [
            "AreSXNRAsnwrKaQvg2H5trpQNqfprRPT62Y5EDU5h7xf", // Fee payer
            "BqUrQ1t9EMjDYW5xVroLZJgwBWVeTbsW7Lcmb7bGpump", // Second account
            "11111111111111111111111111111111", // System program
        ];
        
        const result = this.reverseEngineerSeeds(expectedPDA, mint, possibleCreators);
        
        if (result) {
            console.log(`\n✅ SOLUTION FOUND!`);
            console.log(`The correct PDA calculation pattern is: ${result.pattern}`);
        } else {
            console.log(`\n❌ Could not determine the correct seed pattern`);
            console.log(`This might mean:`);
            console.log(`   1. The creator address is different than our candidates`);
            console.log(`   2. The seed pattern is unusual`);
            console.log(`   3. There might be additional seeds we're not considering`);
        }
    }
}

async function main() {
    const reverseEngineer = new ReverseEngineerPDA();
    reverseEngineer.testReverse();
}

if (require.main === module) {
    main().catch(error => {
        console.error("❌ Error:", error.message);
        process.exit(1);
    });
}
