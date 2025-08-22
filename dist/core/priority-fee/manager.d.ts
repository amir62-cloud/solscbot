import { Connection, PublicKey } from '@solana/web3.js';
/**
 * Manager for priority fee calculation and validation.
 */
export declare class PriorityFeeManager {
    private connection;
    private enableDynamicFee;
    private enableFixedFee;
    private fixedFee;
    private extraFee;
    private hardCap;
    private dynamicFeePlugin;
    private fixedFeePlugin;
    /**
     * Initialize the priority fee manager.
     * @param connection Solana RPC connection for dynamic fee calculation.
     * @param enableDynamicFee Whether to enable dynamic fee calculation.
     * @param enableFixedFee Whether to enable fixed fee.
     * @param fixedFee Fixed priority fee in microlamports.
     * @param extraFee Percentage increase to apply to the base fee.
     * @param hardCap Maximum allowed priority fee in microlamports.
     */
    constructor(connection: Connection, enableDynamicFee: boolean, enableFixedFee: boolean, fixedFee: number, extraFee: number, hardCap: number);
    /**
     * Calculate the priority fee based on the configuration.
     * @param accounts List of accounts to consider for dynamic fee calculation.
     *                 If undefined, the fee is calculated without specific account constraints.
     * @returns Calculated priority fee in microlamports, or null if no fee should be applied.
     */
    calculatePriorityFee(accounts?: PublicKey[]): Promise<number | null>;
    /**
     * Determine the base fee based on the configuration.
     * @param accounts List of accounts to consider for dynamic fee calculation.
     * @returns Base fee in microlamports, or null if no fee should be applied.
     */
    private getBaseFee;
}
