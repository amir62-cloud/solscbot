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
/**
 * Updates the pool cache with new pool information and calculates price change
 * @param poolInfo New pool information
 * @returns Price change percentage if available, undefined otherwise
 */
export declare function updatePoolCache(poolInfo: PoolInfo): Promise<number | undefined>;
/**
 * Retrieves pool state from cache
 * @param mint Token mint public key
 * @returns Cached pool entry if found, undefined otherwise
 */
export declare function getPoolFromCache(mint: PublicKey): PoolCacheEntry | undefined;
/**
 * Clears old entries from the cache.
 * Skeleton function.
 */
export declare function pruneCache(): void;
export {};
