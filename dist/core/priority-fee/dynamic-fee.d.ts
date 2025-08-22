import { Connection, PublicKey } from '@solana/web3.js';
import { PriorityFeePlugin } from './index';
/**
 * Dynamic priority fee plugin using getRecentPrioritizationFees.
 */
export declare class DynamicPriorityFee extends PriorityFeePlugin {
    private connection;
    /**
     * Initialize the dynamic fee plugin.
     * @param connection Solana RPC connection for network requests.
     */
    constructor(connection: Connection);
    /**
     * Fetch the recent priority fee using getRecentPrioritizationFees.
     * @param accounts List of accounts to consider for the fee calculation.
     *                 If undefined, the fee is calculated without specific account constraints.
     * @returns Median priority fee in microlamports, or null if the request fails.
     */
    getPriorityFee(accounts?: PublicKey[]): Promise<number | null>;
}
