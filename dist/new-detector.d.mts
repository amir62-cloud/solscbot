export class PumpDetector {
    constructor(rpcHttpUrl: any, wsUrl: any, pumpProgramId: any);
    subscriptionId: number;
    commitment: string;
    connection: Connection;
    programId: PublicKey;
    start(onNewToken: any): Promise<void>;
    stop(): Promise<void>;
    extractMintFromLogs(logs: any): any;
    isRunning(): boolean;
    getProgramId(): string;
}
export default PumpDetector;
import { Connection } from '@solana/web3.js';
import { PublicKey } from '@solana/web3.js';
