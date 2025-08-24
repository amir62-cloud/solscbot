import { Connection, PublicKey } from '@solana/web3.js';
import BN from 'bn.js';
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
export declare class PumpFunCurveManager {
    private connection;
    constructor(connection: Connection);
    /**
     * Get bonding curve state from on-chain account
     * @param bondingCurveAddress Address of the bonding curve
     * @returns DecodedBondingCurve or null if not found
     */
    getBondingCurveState(bondingCurveAddress: PublicKey): Promise<DecodedBondingCurve | null>;
    /**
     * Decode bonding curve account data
     * @param data Raw account data
     * @returns Decoded bonding curve data
     */
    private decodeBondingCurveData;
    /**
     * Calculate current token price from bonding curve
     * @param state Bonding curve state
     * @returns Price in SOL per token (as decimal)
     */
    calculatePrice(state: DecodedBondingCurve): number;
    /**
     * Calculate expected tokens received for SOL input
     * @param state Bonding curve state
     * @param solAmount Amount of SOL to spend (in lamports)
     * @returns Expected tokens to receive
     */
    calculateTokensOut(state: DecodedBondingCurve, solAmount: BN): BN;
    /**
     * Calculate expected SOL received for token input
     * @param state Bonding curve state
     * @param tokenAmount Amount of tokens
     * @returns Expected SOL to receive (in lamports)
     */
    calculateSolOut(state: DecodedBondingCurve, tokenAmount: BN): BN;
    /**
     * Check if bonding curve is complete (migrated to Raydium)
     * @param state Bonding curve state
     * @returns True if curve is complete
     */
    isCurveComplete(state: DecodedBondingCurve): boolean;
    /**
     * Get curve progress percentage
     * @param state Bonding curve state
     * @returns Progress percentage (0-100)
     */
    getCurveProgress(state: DecodedBondingCurve): number;
    /**
     * Validate bonding curve state structure
     * @param state Bonding curve state
     * @returns True if state is valid
     */
    validateState(state: BondingCurveState): boolean;
}
/**
 * Get bonding curve status for migration check
 * @param connection Solana connection
 * @param bondingCurveAddress Bonding curve address
 * @returns Bonding curve state or null
 */
export declare function getBondingCurveStatus(connection: Connection, bondingCurveAddress: PublicKey): Promise<BondingCurveState | null>;
