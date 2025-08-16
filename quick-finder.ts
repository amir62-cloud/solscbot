/**
 * 🚀 Quick Token Finder: Get 5 Latest Tokens Fast
 * ترکیب historical + real-time برای سرعت بیشتر
 */

import { Connection, PublicKey } from '@solana/web3.js';

const RPC_URL = process.env.SOLANA_RPC_URL || 'https://mainnet.helius-rpc.com/?api-key=a7c97e6d-13f3-4191-8d76-bdf7b8e1421f';
const PUMP_FUN_PROGRAM_ID = new PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');

async function getLatest5TokensQuick(): Promise<void> {
    console.log('🚀 پیدا کردن سریع 5 توکن آخر...\n');
    
    const connection = new Connection(RPC_URL, 'confirmed');
    const foundTokens = new Set<string>();
    
    try {
        // 1. اول از historical data استفاده کن
        console.log('📜 جستجو در تراکنش‌های اخیر...');
        
        const signatures = await connection.getSignaturesForAddress(
            PUMP_FUN_PROGRAM_ID,
            { limit: 100 }
        );
        
        console.log(`📈 ${signatures.length} تراکنش پیدا شد`);
        
        for (const sigInfo of signatures) {
            if (foundTokens.size >= 5) break;
            
            try {
                const transaction = await connection.getTransaction(sigInfo.signature, {
                    maxSupportedTransactionVersion: 0
                });
                
                if (transaction?.meta?.postTokenBalances) {
                    const preTokenBalances = transaction.meta.preTokenBalances || [];
                    const postTokenBalances = transaction.meta.postTokenBalances;
                    
                    const preMints = new Set(preTokenBalances.map(b => b.mint));
                    
                    for (const balance of postTokenBalances) {
                        if (balance.mint && !preMints.has(balance.mint) && !foundTokens.has(balance.mint)) {
                            foundTokens.add(balance.mint);
                            
                            console.log(`🎯 توکن ${foundTokens.size}: ${balance.mint}`);
                            console.log(`📝 Signature: ${sigInfo.signature}`);
                            console.log(`⏰ زمان: ${new Date((transaction.blockTime || 0) * 1000).toISOString()}`);
                            console.log('---');
                            
                            if (foundTokens.size >= 5) break;
                        }
                    }
                }
                
                // کمی delay برای جلوگیری از rate limit
                await new Promise(resolve => setTimeout(resolve, 50));
                
            } catch (error) {
                // نادیده بگیر
            }
        }
        
        console.log(`\n✅ ${foundTokens.size} توکن پیدا شد!`);
        
        if (foundTokens.size >= 5) {
            console.log('\n🎉 5 توکن آخر:');
            Array.from(foundTokens).slice(0, 5).forEach((token, index) => {
                console.log(`${index + 1}. ${token}`);
            });
        }
        
    } catch (error) {
        console.error('❌ خطا:', error);
    }
    
    // پاک کردن فایل
    setTimeout(async () => {
        try {
            const fs = await import('fs/promises');
            await fs.unlink(__filename);
            console.log('\n🧹 فایل تست پاک شد');
        } catch (error) {
            console.log('⚠️ خطا در پاک کردن فایل');
        }
        process.exit(0);
    }, 2000);
}

getLatest5TokensQuick().catch(console.error);
