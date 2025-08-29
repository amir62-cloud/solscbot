import { Connection, PublicKey } from '@solana/web3.js';
export declare abstract class PriorityFeePlugin {
    abstract getPriorityFee(accounts?: PublicKey[]): Promise<number | null>;
}
export declare class DynamicPriorityFee extends PriorityFeePlugin {
    private connection;
    constructor(connection: Connection);
    getPriorityFee(accounts?: PublicKey[]): Promise<number | null>;
}
//# sourceMappingURL=dynamic-fee.d.ts.map