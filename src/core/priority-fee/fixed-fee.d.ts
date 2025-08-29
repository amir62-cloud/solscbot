import { PriorityFeePlugin } from './dynamic-fee';
export declare class FixedPriorityFee extends PriorityFeePlugin {
    private fixedFee;
    constructor(fixedFee: number);
    getPriorityFee(): Promise<number | null>;
}
//# sourceMappingURL=fixed-fee.d.ts.map