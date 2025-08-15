export default class RealTimeNewTokenDetector {
    constructor(httpUrl: any, wsUrl: any, pumpProgramId?: string);
    connection: Connection;
    programId: PublicKey;
    subscriptionId: number;
    seenSignatures: Set<any>;
    start(onNewTokenCallback: any): Promise<void>;
    stop(): Promise<void>;
    analyzeNewTokenCreation(transaction: any): {
        isNewToken: boolean;
        mint: any;
        hasInitializeMint: boolean;
        hasCreateAccount: boolean;
        hasPumpFunInteraction: boolean;
    };
    cleanupOldSignatures(): void;
}
import { Connection } from '@solana/web3.js';
import { PublicKey } from '@solana/web3.js';
