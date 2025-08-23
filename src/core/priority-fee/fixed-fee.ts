import { PriorityFeePlugin } from './dynamic-fee';

/**
 * Fixed priority fee plugin.
 */
export class FixedPriorityFee extends PriorityFeePlugin {
  private fixedFee: number;

  /**
   * Initialize the fixed fee plugin.
   * @param fixedFee Fixed priority fee in microlamports.
   */
  constructor(fixedFee: number) {
    super();
    this.fixedFee = fixedFee;
  }

  /**
   * Return the fixed priority fee.
   * @returns Fixed priority fee in microlamports, or null if fixedFee is 0.
   */
  async getPriorityFee(): Promise<number | null> {
    if (this.fixedFee === 0) {
      return null;
    }
    return this.fixedFee;
  }
}
