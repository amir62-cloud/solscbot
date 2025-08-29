import { Connection, PublicKey } from '@solana/web3.js';
import BN from 'bn.js';
export interface BondingCurveState {
    virtualTokenReserves: BN;
    virtualSolReserves: BN;
    realTokenReserves: BN;
    realSolReserves: BN;
    tokenTotalSupply: BN;
    complete: boolean;
}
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
export declare class PumpFunCurveManager {
    private connection;
    constructor(connection: Connection);
    getBondingCurveState(bondingCurveAddress: PublicKey): Promise<DecodedBondingCurve | null>;
    private decodeBondingCurveData;
    calculatePrice(state: DecodedBondingCurve): number;
    calculateTokensOut(state: DecodedBondingCurve, solAmount: BN): BN;
    calculateSolOut(state: DecodedBondingCurve, tokenAmount: BN): BN;
    isCurveComplete(state: DecodedBondingCurve): boolean;
    getCurveProgress(state: DecodedBondingCurve): number;
    validateState(state: BondingCurveState): boolean;
}
export declare function getBondingCurveStatus(connection: Connection, bondingCurveAddress: PublicKey): Promise<BondingCurveState | null>;
//# sourceMappingURL=curve-manager.d.ts.map