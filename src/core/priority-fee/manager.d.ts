import { Connection, PublicKey } from '@solana/web3.js';
export declare class PriorityFeeManager {
    private connection;
    private enableDynamicFee;
    private enableFixedFee;
    private fixedFee;
    private extraFee;
    private hardCap;
    private dynamicFeePlugin;
    private fixedFeePlugin;
    constructor(connection: Connection, enableDynamicFee: boolean, enableFixedFee: boolean, fixedFee: number, extraFee: number, hardCap: number);
    calculatePriorityFee(accounts?: PublicKey[]): Promise<number | null>;
    private getBaseFee;
}
//# sourceMappingURL=manager.d.ts.map