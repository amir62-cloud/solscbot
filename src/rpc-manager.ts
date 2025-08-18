import { Connection } from '@solana/web3.js';
import { EventEmitter } from 'events';
import { CONFIG } from './config';

/**
 * Simple singleton RPC Manager
 * مدیریت ساده و مرکزی RPC
 */
export class RPCManager extends EventEmitter {
    private static instance: RPCManager | null = null;
    private connection: Connection | null = null;
    private currentUrl: string;

    private constructor(rpcUrl?: string) {
        super();
        const envUrl = process.env.SOLANA_RPC_URL || CONFIG.RPC_URL;
        this.currentUrl = rpcUrl || envUrl;
        console.log(`🔗 RPC Manager initialized with: ${this.currentUrl}`);
    }

    static getInstance(rpcUrl?: string): RPCManager {
        if (!this.instance) {
            this.instance = new RPCManager(rpcUrl);
        }
        return this.instance;
    }

    getConnection(): Connection {
        if (!this.connection) {
            this.connection = new Connection(this.currentUrl, {
                commitment: 'confirmed',
                disableRetryOnRateLimit: false,
            });
            console.log(`✅ Connection established to: ${this.currentUrl}`);
            this.emit('connected', { endpoint: this.currentUrl });
        }
        return this.connection;
    }

    setEndpoint(url: string): void {
        if (url && url !== this.currentUrl) {
            this.currentUrl = url;
            this.connection = null; // Will recreate on next getConnection()
            console.log(`🔄 RPC endpoint changed to: ${url}`);
            this.emit('endpointChanged', { endpoint: url });
        }
    }

    disconnect(): void {
        this.connection = null;
        this.emit('disconnected');
        console.log('🔌 RPC connection closed');
    }
}
