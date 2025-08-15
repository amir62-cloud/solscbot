export type NewTokenEvent = {
    signature: string;
    slot: number;
    logs: string[];
    mint: string | null;
};
export declare class PumpDetector {
    private connection;
    private programId;
    private subscriptionId;
    private commitment;
    constructor(rpcHttpUrl: string, wsUrl: string | undefined, pumpProgramId?: string);
    start(onNewToken: (e: NewTokenEvent) => Promise<void> | void): Promise<void>;
    stop(): Promise<void>;
    private extractMintFromLogs;
    isRunning(): boolean;
    getProgramId(): string;
}
export default PumpDetector;
