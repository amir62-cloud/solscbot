import { PublicKey } from '@solana/web3.js';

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

// Re-exports
export { DynamicPriorityFee } from './dynamic-fee';
export { FixedPriorityFee } from './fixed-fee';
export { PriorityFeeManager } from './manager';
