import { PublicKey, Connection } from '@solana/web3.js';
import { CONFIG } from './config';

const PUMP_FUN_PROGRAM_ID = new PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');
const RPC_URL = process.env.SOLANA_RPC_URL || CONFIG.RPC_URL;

interface TokenDetection {
    tokenAddress: string;
    transactionSignature: string;
    blockTime: number;
}

async function getLatestPumpFunTokens(): Promise<void> {
    console.log('🔍 Starting real-time PumpFun token detection...\n');
    
    try {
        const connection = new Connection(RPC_URL, 'confirmed');
        console.log('📡 Connected to RPC:', connection.rpcEndpoint);
        
        const detectedTokens = new Set<string>();
        let detectionCount = 0;
        
        // Subscribe to all logs to catch new token creations
        const subscriptionId = connection.onLogs(
            'all',
            async (logs, context) => {
                try {
                    // Check if this looks like a token creation
                    if (isTokenCreationLog(logs.logs)) {
                        const tokenInfo = await extractTokenFromLogs(connection, logs, detectedTokens);
                        
                        if (tokenInfo) {
                            detectionCount++;
                            console.log(`🎯 NEW TOKEN #${detectionCount}: ${tokenInfo.tokenAddress}`);
                            console.log(`📝 Signature: ${tokenInfo.transactionSignature}`);
                            console.log(`⏰ Time: ${new Date(tokenInfo.blockTime * 1000).toISOString()}`);
                            console.log('---\n');
                        }
                    }
                } catch (error) {
                    // Silently skip errors
                }
            },
            'confirmed'
        );

        console.log('✅ Real-time monitoring started');
        console.log('👀 Watching for new token launches...');
        console.log('💡 Press Ctrl+C to stop\n');

        // Status updates
        setInterval(() => {
            console.log(`💓 Monitoring active | Detected: ${detectionCount} tokens | ${new Date().toISOString()}`);
        }, 30000);

        // Handle graceful shutdown
        const cleanup = async () => {
            console.log('\n🛑 Stopping monitoring...');
            await connection.removeOnLogsListener(subscriptionId);
            console.log(`📊 Total tokens detected: ${detectionCount}`);
            process.exit(0);
        };

        process.on('SIGINT', cleanup);
        process.on('SIGTERM', cleanup);

        // Keep process alive
        setInterval(() => {}, 1000);
        
    } catch (error) {
        console.error('❌ Error in real-time detection:', error);
    }
}

function isTokenCreationLog(logs: string[]): boolean {
    return logs.some(log => 
        log.includes('Program log: Instruction: Create') ||
        log.includes('mint') ||
        log.includes('Mint') ||
        log.includes('Initialize') ||
        log.includes('CreateMetadataAccountV3') ||
        log.includes('InitializeMint')
    );
}

async function extractTokenFromLogs(
    connection: Connection, 
    logs: any, 
    detectedTokens: Set<string>
): Promise<TokenDetection | null> {
    try {
        // Get full transaction details
        const transaction = await connection.getTransaction(logs.signature, {
            maxSupportedTransactionVersion: 0,
            commitment: 'confirmed'
        });

        if (!transaction || !transaction.meta) {
            return null;
        }

        // Look for new token mints in post token balances
        const postTokenBalances = transaction.meta.postTokenBalances || [];
        const preTokenBalances = transaction.meta.preTokenBalances || [];

        // Find newly created tokens (in post but not in pre)
        const preMints = new Set(preTokenBalances.map(b => b.mint));
        
        for (const postBalance of postTokenBalances) {
            if (postBalance.mint && !preMints.has(postBalance.mint)) {
                // This is a newly created token
                if (!detectedTokens.has(postBalance.mint)) {
                    detectedTokens.add(postBalance.mint);
                    
                    return {
                        tokenAddress: postBalance.mint,
                        transactionSignature: logs.signature,
                        blockTime: transaction.blockTime || Date.now() / 1000
                    };
                }
            }
        }
        
        return null;
    } catch (error) {
        return null;
    }
}

if (require.main === module) {
    getLatestPumpFunTokens().catch(console.error);
}
