/**
 * 🎯 Get Latest 5 PumpFun Launched Tokens
 * Script to fetch the newest token launches on PumpFun
 */

import * as dotenv from 'dotenv';
import { RPCManager } from './src/rpc-manager';
import { Connection, PublicKey } from '@solana/web3.js';

// Load environment variables
dotenv.config();

const PUMP_PROGRAM_ID = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P";

async function getLatestPumpFunTokens() {
    console.log('🔍 Searching for latest PumpFun token launches...');
    
    try {
        const rpcManager = RPCManager.getInstance();
        const connection = rpcManager.getConnection();
        
        // Get recent signatures from PumpFun program
        const signatures = await connection.getSignaturesForAddress(
            new PublicKey(PUMP_PROGRAM_ID),
            { limit: 100 }
        );
        
        console.log(`📡 Found ${signatures.length} recent transactions`);
        
        const tokens = [];
        
        for (let i = 0; i < Math.min(signatures.length, 20) && tokens.length < 5; i++) {
            const signature = signatures[i];
            
            try {
                // Get transaction details
                const transaction = await connection.getTransaction(signature.signature, {
                    maxSupportedTransactionVersion: 0
                });
                
                if (!transaction || !transaction.meta) continue;
                
                // Look for token creation patterns in logs
                const logs = transaction.meta.logMessages || [];
                const isTokenCreation = logs.some(log => 
                    log.includes('create') || 
                    log.includes('initialize') ||
                    log.includes('mint')
                );
                
                if (isTokenCreation && transaction.transaction.message) {
                    // Extract account keys (potential token addresses)
                    const accounts = transaction.transaction.message.staticAccountKeys || [];
                    
                    // Look for new token mint (usually one of the first accounts)
                    for (const account of accounts.slice(0, 10)) {
                        const accountStr = account.toString();
                        
                        // Basic validation for token mint format
                        if (accountStr.length === 44 && 
                            !accountStr.includes('11111111111111111111111111111111') &&
                            !accountStr.includes('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA') &&
                            !accountStr.includes('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P')) {
                            
                            tokens.push({
                                address: accountStr,
                                signature: signature.signature,
                                blockTime: signature.blockTime ? new Date(signature.blockTime * 1000) : null,
                                slot: signature.slot
                            });
                            break;
                        }
                    }
                }
            } catch (error) {
                console.log(`⚠️  Error processing signature ${signature.signature}: ${error.message}`);
                continue;
            }
            
            // Small delay to avoid rate limits
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        console.log('\n🎯 Latest 5 PumpFun Token Launches:');
        console.log('=' .repeat(60));
        
        tokens.slice(0, 5).forEach((token, index) => {
            console.log(`${index + 1}. Token Address: ${token.address}`);
            console.log(`   Signature: ${token.signature}`);
            console.log(`   Time: ${token.blockTime?.toLocaleString() || 'Unknown'}`);
            console.log(`   Slot: ${token.slot}`);
            console.log('');
        });
        
        if (tokens.length === 0) {
            console.log('❌ No token launches found in recent transactions');
        }
        
    } catch (error) {
        console.error('❌ Error fetching PumpFun tokens:', error);
    }
}

// Run the script
getLatestPumpFunTokens().catch(console.error);
