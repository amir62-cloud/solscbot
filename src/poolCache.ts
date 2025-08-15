import { CONFIG } from "./config";
import { PublicKey } from "@solana/web3.js";

export interface PoolInfo {
    address: string;
    tokenMint: string;
    baseTokenMint: string;
    tokenVault: string;
    baseTokenVault: string;
    owner: string;
    fee: number;
    lastPrice: number;
    tokenDecimals: number;
    baseTokenDecimals: number;
}

interface PoolCacheEntry {
    poolInfo: PoolInfo;
    lastPrice: number;
    timestamp: number;
}

const poolCache = new Map<string, PoolCacheEntry>();

/**
 * Updates the pool cache with new pool information and calculates price change
 * @param poolInfo New pool information
 * @returns Price change percentage if available, undefined otherwise
 */
export async function updatePoolCache(poolInfo: PoolInfo): Promise<number | undefined> {
    const cached = poolCache.get(poolInfo.tokenMint);
    const currentTime = Date.now();
    
    // Calculate price change if we have historical data
    let priceChange: number | undefined;
    if (cached && cached.lastPrice > 0) {
        priceChange = ((poolInfo.lastPrice - cached.lastPrice) / cached.lastPrice) * 100;
    }
    
    // Update cache
    poolCache.set(poolInfo.tokenMint, {
        poolInfo,
        lastPrice: poolInfo.lastPrice,
        timestamp: currentTime
    });
    
    // Clean up old entries if cache is too large
    if (poolCache.size > CONFIG.MAX_CACHE_SIZE) {
        const oldestKey = Array.from(poolCache.entries())
            .sort(([, a], [, b]) => a.timestamp - b.timestamp)[0][0];
        poolCache.delete(oldestKey);
    }
    
    return priceChange;
}

/**
 * Retrieves pool state from cache
 * @param mint Token mint public key
 * @returns Cached pool entry if found, undefined otherwise
 */
export function getPoolFromCache(mint: PublicKey): PoolCacheEntry | undefined {
    console.log(`[PoolCache] Retrieving state for pool: ${mint.toBase58()}`);
    return poolCache.get(mint.toBase58());
}

/**
 * Clears old entries from the cache.
 * Skeleton function.
 */
export function pruneCache(): void {
  console.log("[Skeleton] Pruning old entries from pool cache.");
  // In a real implementation, you would remove entries older than a certain TTL.
}
