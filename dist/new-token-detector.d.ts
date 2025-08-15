import { EventEmitter } from 'events';
export type NewTokenEvent = {
    signature: string;
    slot: number;
    logs: string[];
    mint: string | null;
    timestamp: number;
};
export declare class NewTokenDetector extends EventEmitter {
    private connection;
    private programId;
    private subscriptionId;
    private commitment;
    private processedSignatures;
    private isRunning;
    constructor(rpcHttpUrl: string, wsUrl: string | undefined, pumpProgramId?: string);
    start(): Promise<void>;
    stop(): Promise<void>;
    private extractMintFromLogs;
    private isTokenCreationEvent;
    private isValidSolanaAddress;
    getIsRunning(): boolean;
    getSubscriptionId(): number | null;
    getProcessedCount(): number;
}
export default NewTokenDetector;
