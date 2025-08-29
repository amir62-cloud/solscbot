import { Keypair } from '@solana/web3.js';
export declare class WalletManager {
    private keypairs;
    constructor();
    private loadWalletsFromEnv;
    getKeypairs(): Keypair[];
    hasWallets(): boolean;
    private isBase64;
}
//# sourceMappingURL=wallet-manager.d.ts.map