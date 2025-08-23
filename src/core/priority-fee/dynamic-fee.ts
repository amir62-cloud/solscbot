import { Connection, PublicKey } from '@solana/web3.js';

/**
 * Base abstract class for priority fee calculation plugins.
 */
export abstract class PriorityFeePlugin {
  /**
   * Calculate the priority fee.
   * @returns Priority fee in microlamports, or null if no fee should be applied.
   */
  abstract getPriorityFee(accounts?: PublicKey[]): Promise<number | null>;
}

/**
 * Dynamic priority fee plugin using getRecentPrioritizationFees.
 */
export class DynamicPriorityFee extends PriorityFeePlugin {
  private connection: Connection;

  /**
   * Initialize the dynamic fee plugin.
   * @param connection Solana RPC connection for network requests.
   */
  constructor(connection: Connection) {
    super();
    this.connection = connection;
  }

  /**
   * Fetch the recent priority fee using getRecentPrioritizationFees.
   * @param accounts List of accounts to consider for the fee calculation.
   *                 If undefined, the fee is calculated without specific account constraints.
   * @returns Median priority fee in microlamports, or null if the request fails.
   */
  async getPriorityFee(accounts?: PublicKey[]): Promise<number | null> {
    try {
      // Call getRecentPrioritizationFees
      const response = await this.connection.getRecentPrioritizationFees({
        lockedWritableAccounts: accounts
      });

      if (!response || response.length === 0) {
        console.warn('No prioritization fees found in the response');
        return null;
      }

      // Extract fees and calculate 70th percentile
      const fees = response.map(item => item.prioritizationFee);
      
      if (fees.length === 0) {
        console.warn('No fees found in response');
        return null;
      }

      // Sort fees and get 70th percentile
      fees.sort((a, b) => a - b);
      const percentileIndex = Math.floor(fees.length * 0.7);
      const priorityFee = fees[percentileIndex];

      console.log(`🔥 Dynamic priority fee calculated: ${priorityFee} microlamports (70th percentile)`);
      return priorityFee;

    } catch (error) {
      console.error('Failed to fetch recent priority fee:', error);
      return null;
    }
  }
}
