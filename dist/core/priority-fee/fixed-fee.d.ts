import { PriorityFeePlugin } from './dynamic-fee';
/**
 * Fixed priority fee plugin.
 */
export declare class FixedPriorityFee extends PriorityFeePlugin {
    private fixedFee;
    /**
     * Initialize the fixed fee plugin.
     * @param fixedFee Fixed priority fee in microlamports.
     */
    constructor(fixedFee: number);
    /**
     * Return the fixed priority fee.
     * @returns Fixed priority fee in microlamports, or null if fixedFee is 0.
     */
    getPriorityFee(): Promise<number | null>;
}
