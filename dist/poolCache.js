"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updatePoolCache = updatePoolCache;
exports.getPoolFromCache = getPoolFromCache;
exports.pruneCache = pruneCache;
const config_1 = require("./config");
const poolCache = new Map();
/**
 * Updates the pool cache with new pool information and calculates price change
 * @param poolInfo New pool information
 * @returns Price change percentage if available, undefined otherwise
 */
async function updatePoolCache(poolInfo) {
    const cached = poolCache.get(poolInfo.tokenMint);
    const currentTime = Date.now();
    // Calculate price change if we have historical data
    let priceChange;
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
    if (poolCache.size > config_1.CONFIG.MAX_CACHE_SIZE) {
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
function getPoolFromCache(mint) {
    console.log(`[PoolCache] Retrieving state for pool: ${mint.toBase58()}`);
    return poolCache.get(mint.toBase58());
}
/**
 * Clears old entries from the cache.
 * Skeleton function.
 */
function pruneCache() {
    console.log("[Skeleton] Pruning old entries from pool cache.");
    // In a real implementation, you would remove entries older than a certain TTL.
}
//# sourceMappingURL=poolCache.js.map