import { Connection, PublicKey } from '@solana/web3.js';
import BN from 'bn.js';
import { PUMP_FUN_IDL } from '../../idl';

/**
 * Bonding curve state structure
 */
export interface BondingCurveState {
  virtualTokenReserves: BN;
  virtualSolReserves: BN;
  realTokenReserves: BN;
  realSolReserves: BN;
  tokenTotalSupply: BN;
  complete: boolean;
}

/**
 * Decoded bonding curve account data
 */
export interface DecodedBondingCurve {
  discriminator: Buffer;
  virtualTokenReserves: BN;
  virtualSolReserves: BN;
  realTokenReserves: BN;
  realSolReserves: BN;
  tokenTotalSupply: BN;
  complete: boolean;
  creator: PublicKey;
}

/**
 * Curve manager for Pump.fun bonding curve operations
 */
export class PumpFunCurveManager {
  private connection: Connection;

  constructor(connection: Connection) {
    this.connection = connection;
  }

  /**
   * Get bonding curve state from on-chain account
   * @param bondingCurveAddress Address of the bonding curve
   * @returns BondingCurveState or null if not found
   */
  async getBondingCurveState(bondingCurveAddress: PublicKey): Promise<BondingCurveState | null> {
    try {
      const accountInfo = await this.connection.getAccountInfo(bondingCurveAddress);
      
      if (!accountInfo || !accountInfo.data) {
        console.warn(`⚠️ Bonding curve account not found: ${bondingCurveAddress.toString()}`);
        return null;
      }

      // Decode using IDL structure
      const decoded = this.decodeBondingCurveData(accountInfo.data);
      
      return {
        virtualTokenReserves: decoded.virtualTokenReserves,
        virtualSolReserves: decoded.virtualSolReserves,
        realTokenReserves: decoded.realTokenReserves,
        realSolReserves: decoded.realSolReserves,
        tokenTotalSupply: decoded.tokenTotalSupply,
        complete: decoded.complete
      };

    } catch (error) {
      console.error('❌ Failed to get bonding curve state:', error);
      return null;
    }
  }

  /**
   * Decode bonding curve account data
   * @param data Raw account data
   * @returns Decoded bonding curve data
   */
  private decodeBondingCurveData(data: Buffer): DecodedBondingCurve {
    // Skip discriminator (8 bytes)
    let offset = 8;

    return {
      discriminator: data.subarray(0, 8),
      virtualTokenReserves: new BN(data.subarray(offset, offset + 8), 'le'),
      virtualSolReserves: new BN(data.subarray(offset + 8, offset + 16), 'le'),
      realTokenReserves: new BN(data.subarray(offset + 16, offset + 24), 'le'),
      realSolReserves: new BN(data.subarray(offset + 24, offset + 32), 'le'),
      tokenTotalSupply: new BN(data.subarray(offset + 32, offset + 40), 'le'),
      complete: data[offset + 40] === 1,
      creator: new PublicKey(data.subarray(offset + 41, offset + 73))
    };
  }

  /**
   * Calculate current token price from bonding curve
   * @param state Bonding curve state
   * @returns Price in SOL per token (as decimal)
   */
  calculatePrice(state: BondingCurveState): number {
    if (state.virtualTokenReserves.isZero()) {
      return 0;
    }

    // Price = virtual_sol_reserves / virtual_token_reserves
    const priceInLamports = state.virtualSolReserves.toNumber() / state.virtualTokenReserves.toNumber();
    return priceInLamports / 1e9; // Convert lamports to SOL
  }

  /**
   * Calculate expected tokens received for SOL input
   * @param state Bonding curve state
   * @param solAmount Amount of SOL to spend (in lamports)
   * @returns Expected tokens to receive
   */
  calculateTokensOut(state: BondingCurveState, solAmount: BN): BN {
    // Bonding curve formula: tokens_out = (sol_in * virtual_token_reserves) / (virtual_sol_reserves + sol_in)
    const numerator = solAmount.mul(state.virtualTokenReserves);
    const denominator = state.virtualSolReserves.add(solAmount);
    
    if (denominator.isZero()) {
      return new BN(0);
    }

    return numerator.div(denominator);
  }

  /**
   * Calculate expected SOL received for token input
   * @param state Bonding curve state
   * @param tokenAmount Amount of tokens  
   * @returns Expected SOL to receive (in lamports)
   */
  calculateSolOut(state: BondingCurveState, tokenAmount: BN): BN {
    // Bonding curve formula: sol_out = (token_in * virtual_sol_reserves) / (virtual_token_reserves + token_in)
    const numerator = tokenAmount.mul(state.virtualSolReserves);
    const denominator = state.virtualTokenReserves.add(tokenAmount);
    
    if (denominator.isZero()) {
      return new BN(0);
    }

    return numerator.div(denominator);
  }

  /**
   * Check if bonding curve is complete (migrated to Raydium)
   * @param state Bonding curve state
   * @returns True if curve is complete
   */
  isCurveComplete(state: BondingCurveState): boolean {
    return state.complete;
  }

  /**
   * Get curve progress percentage
   * @param state Bonding curve state
   * @returns Progress percentage (0-100)
   */
  getCurveProgress(state: BondingCurveState): number {
    if (state.complete) {
      return 100;
    }

    // Estimate progress based on SOL raised vs typical graduation target
    const solRaised = state.realSolReserves.toNumber() / 1e9; // Convert to SOL
    const estimatedTarget = 85; // Typical pump.fun graduation target in SOL
    
    return Math.min((solRaised / estimatedTarget) * 100, 100);
  }

  /**
   * Validate bonding curve state structure
   * @param state Bonding curve state
   * @returns True if state is valid
   */
  validateState(state: BondingCurveState): boolean {
    return (
      state.virtualTokenReserves &&
      state.virtualSolReserves &&
      state.tokenTotalSupply &&
      !state.virtualTokenReserves.isNeg() &&
      !state.virtualSolReserves.isNeg() &&
      !state.tokenTotalSupply.isNeg()
    );
  }
}

/**
 * Get bonding curve status for migration check
 * @param connection Solana connection
 * @param bondingCurveAddress Bonding curve address
 * @returns Bonding curve state or null
 */
export async function getBondingCurveStatus(
  connection: Connection, 
  bondingCurveAddress: PublicKey
): Promise<BondingCurveState | null> {
  const manager = new PumpFunCurveManager(connection);
  return await manager.getBondingCurveState(bondingCurveAddress);
}
