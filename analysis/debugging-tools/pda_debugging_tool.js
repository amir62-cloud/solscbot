#!/usr/bin/env node

/**
 * 🔍 PDA Debugging Tool - TypeScript/JavaScript Version
 * مرحله به مرحله تحلیل Creator و PDA با همون tools بات
 */

const { Connection, PublicKey } = require('@solana/web3.js');
const fetch = require('node-fetch');

// Configuration
const RPC_URL = "https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f";
const PUMP_PROGRAM_ID = new PublicKey("6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P");
const SYSTEM_PROGRAM_ID = new PublicKey("11111111111111111111111111111111");

class PDADebuggingTool {
    constructor() {
        this.connection = new Connection(RPC_URL, 'confirmed');
    }

    async getTransactionDetails(signature) {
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
            console.log(`❌ Error fetching transaction: ${error.message}`);
            return null;
        }
    }

    extractCreatorFromAccountKeys(transaction) {
        console.log("\n🔑 Analyzing account keys for creator...");
        
        try {
            const accountKeys = transaction.transaction.message.accountKeys;
            console.log(`Total account keys: ${accountKeys.length}`);
            
            const creators = [];
            
            accountKeys.forEach((account, index) => {
                const pubkey = typeof account === 'string' ? account : account.toBase58();
                console.log(`Account ${index}: ${pubkey}`);
                
                // Skip system programs
                if (pubkey !== SYSTEM_PROGRAM_ID.toBase58() && 
                    pubkey !== "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA" &&
                    pubkey !== PUMP_PROGRAM_ID.toBase58()) {
                    
                    creators.push({
                        method: index === 0 ? "Fee Payer" : `Account ${index}`,
                        creator: pubkey
                    });
                }
            });
            
            return creators;
        } catch (error) {
            console.log(`❌ Error extracting from account keys: ${error.message}`);
            return [];
        }
    }

    extractCreatorFromLogs(logs) {
        console.log("\n🔍 Analyzing transaction logs for creator...");
        
        const creators = [];
        
        logs.forEach((log, index) => {
            console.log(`Log ${index}: ${log}`);
            
            // Look for create instruction patterns
            if (log.includes("Program log: Instruction: Create")) {
                console.log(`  ✅ Found Create instruction at log ${index}`);
                
                // Look for subsequent logs with addresses
                for (let j = index + 1; j < Math.min(index + 10, logs.length); j++) {
                    const nextLog = logs[j].trim();
                    
                    // Check if it looks like a pubkey (44 chars, base58)
                    if (nextLog.length === 44 && 
                        nextLog !== SYSTEM_PROGRAM_ID.toBase58() &&
                        /^[1-9A-HJ-NP-Za-km-z]+$/.test(nextLog)) {
                        
                        try {
                            // Validate it's a valid pubkey
                            new PublicKey(nextLog);
                            creators.push({
                                method: "From Logs",
                                creator: nextLog
                            });
                            console.log(`  📝 Creator candidate from logs: ${nextLog}`);
                        } catch {
                            continue;
                        }
                    }
                }
            }
        });
        
        return creators;
    }

    calculateCreatorVaultPDA(mint, creator) {
        console.log(`\n🏗️ Creator Vault PDA Analysis:`);
        console.log(`   Mint: ${mint}`);
        console.log(`   Creator: ${creator}`);
        
        const results = {};
        
        try {
            // Current bot implementation
            const mintPubkey = new PublicKey(mint);
            const creatorPubkey = new PublicKey(creator);
            
            const seeds = [
                Buffer.from("creator-vault", "utf8"),
                mintPubkey.toBuffer(),
                creatorPubkey.toBuffer()
            ];
            
            console.log(`   🧪 Testing Current Bot Implementation...`);
            console.log(`   Seeds: ["creator-vault", mint.toBuffer(), creator.toBuffer()]`);
            
            const [pda, bump] = PublicKey.findProgramAddressSync(seeds, PUMP_PROGRAM_ID);
            
            results["Current Bot Implementation"] = {
                pda: pda.toBase58(),
                bump: bump,
                seeds: seeds.map(s => s.toString('hex'))
            };
            
            console.log(`   ✅ Current Bot Implementation: ${pda.toBase58()} (bump: ${bump})`);
            
        } catch (error) {
            console.log(`   ❌ Current Bot Implementation: Error: ${error.message}`);
        }
        
        // Test alternative seed combinations
        const alternatives = [
            {
                name: "String Seeds Only",
                seeds: [
                    Buffer.from("creator-vault", "utf8"),
                    Buffer.from(mint, "utf8"),
                    Buffer.from(creator, "utf8")
                ]
            },
            {
                name: "Only Mint",
                seeds: [
                    Buffer.from("creator-vault", "utf8"),
                    new PublicKey(mint).toBuffer()
                ]
            }
        ];
        
        alternatives.forEach(alt => {
            try {
                console.log(`   🧪 Testing ${alt.name}...`);
                const [pda, bump] = PublicKey.findProgramAddressSync(alt.seeds, PUMP_PROGRAM_ID);
                
                results[alt.name] = {
                    pda: pda.toBase58(),
                    bump: bump
                };
                
                console.log(`   ✅ ${alt.name}: ${pda.toBase58()} (bump: ${bump})`);
            } catch (error) {
                console.log(`   ❌ ${alt.name}: Error: ${error.message}`);
            }
        });
        
        return results;
    }

    async checkAccountExists(address) {
        try {
            const accountInfo = await this.connection.getAccountInfo(new PublicKey(address));
            const exists = accountInfo !== null;
            console.log(`   Account ${address}: ${exists ? '✅ EXISTS' : '❌ NOT FOUND'}`);
            return exists;
        } catch (error) {
            console.log(`   Account ${address}: ❌ ERROR checking existence`);
            return false;
        }
    }

    async findCorrectCreatorVault(mint, creators) {
        console.log(`\n🎯 Finding correct Creator Vault for mint: ${mint}`);
        
        for (const creatorInfo of creators) {
            const creator = creatorInfo.creator;
            console.log(`\n   Testing creator: ${creator} (${creatorInfo.method})`);
            
            try {
                const mintPubkey = new PublicKey(mint);
                const creatorPubkey = new PublicKey(creator);
                
                const seeds = [
                    Buffer.from("creator-vault", "utf8"),
                    mintPubkey.toBuffer(),
                    creatorPubkey.toBuffer()
                ];
                
                const [pda, bump] = PublicKey.findProgramAddressSync(seeds, PUMP_PROGRAM_ID);
                const pdaAddress = pda.toBase58();
                
                console.log(`   Calculated PDA: ${pdaAddress}`);
                
                if (await this.checkAccountExists(pdaAddress)) {
                    console.log(`   ✅ FOUND! Creator Vault: ${pdaAddress}`);
                    return { creator, pda: pdaAddress, bump };
                }
                
            } catch (error) {
                console.log(`   ❌ Error testing creator ${creator}: ${error.message}`);
            }
        }
        
        console.log(`   ❌ No valid Creator Vault found`);
        return null;
    }

    async analyzeTransactionComplete(signature, expectedMint) {
        console.log("=".repeat(80));
        console.log(`🔍 COMPLETE TRANSACTION ANALYSIS`);
        console.log(`Signature: ${signature}`);
        if (expectedMint) {
            console.log(`Expected Mint: ${expectedMint}`);
        }
        console.log("=".repeat(80));
        
        // 1. Get transaction
        const txData = await this.getTransactionDetails(signature);
        if (!txData) {
            return;
        }
        
        // 2. Extract creators using different methods
        console.log(`\n📋 CREATOR EXTRACTION METHODS:`);
        
        let allCreators = [];
        
        // Method 1: From account keys
        const creatorsFromKeys = this.extractCreatorFromAccountKeys(txData);
        allCreators = allCreators.concat(creatorsFromKeys);
        
        // Method 2: From logs
        if (txData.meta && txData.meta.logMessages) {
            const creatorsFromLogs = this.extractCreatorFromLogs(txData.meta.logMessages);
            allCreators = allCreators.concat(creatorsFromLogs);
        }
        
        // Remove duplicates
        const uniqueCreators = [];
        const seen = new Set();
        
        allCreators.forEach(creatorInfo => {
            if (!seen.has(creatorInfo.creator)) {
                seen.add(creatorInfo.creator);
                uniqueCreators.push(creatorInfo);
            }
        });
        
        console.log(`\nFound ${uniqueCreators.length} potential creators:`);
        uniqueCreators.forEach(creatorInfo => {
            console.log(`   ${creatorInfo.method}: ${creatorInfo.creator}`);
        });
        
        // 3. Test PDA calculations
        if (expectedMint && uniqueCreators.length > 0) {
            console.log(`\n🏗️ PDA CALCULATIONS FOR MINT: ${expectedMint}`);
            
            for (const creatorInfo of uniqueCreators) {
                console.log(`\n--- Testing Creator: ${creatorInfo.creator} (${creatorInfo.method}) ---`);
                this.calculateCreatorVaultPDA(expectedMint, creatorInfo.creator);
            }
        }
        
        // 4. Find actual working creator vault
        if (expectedMint && uniqueCreators.length > 0) {
            console.log(`\n🎯 FINDING ACTUAL CREATOR VAULT:`);
            const solution = await this.findCorrectCreatorVault(expectedMint, uniqueCreators);
            
            if (solution) {
                console.log(`\n✅ SOLUTION FOUND!`);
                console.log(`   Correct Creator: ${solution.creator}`);
                console.log(`   Correct Creator Vault: ${solution.pda}`);
                console.log(`   Bump: ${solution.bump}`);
                
                // Show comparison with what bot calculated
                console.log(`\n🔍 COMPARISON WITH BOT LOGS:`);
                console.log(`   Bot calculated Creator Vault: Need to check recent logs...`);
            } else {
                console.log(`\n❌ NO WORKING SOLUTION FOUND`);
            }
        }
    }
}

async function main() {
    const args = process.argv.slice(2);
    
    if (args.length < 1) {
        console.log("Usage: node pda_debugging_tool.js <signature> [mint_address]");
        console.log("\nExample:");
        console.log("node pda_debugging_tool.js 122ykK99N88NJjRcyei2d3BQxhGTPiudr9ym1EiMHxECu7aoFeimkYUyV2FU8o1baGhnRxuQcDtpjWvehTfiAmtE 2E8dVd79jKPwk5SCz621HRjSFBsQce5toihhEG8rpump");
        process.exit(1);
    }
    
    const signature = args[0];
    const mintAddress = args[1] || null;
    
    const tool = new PDADebuggingTool();
    await tool.analyzeTransactionComplete(signature, mintAddress);
}

if (require.main === module) {
    main().catch(error => {
        console.error("❌ Error:", error.message);
        process.exit(1);
    });
}
