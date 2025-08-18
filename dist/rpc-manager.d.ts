import { Connection } from '@solana/web3.js';
import { EventEmitter } from 'events';
/**
 * Simple singleton RPC Manager
 * مدیریت ساده و مرکزی RPC
 */
export declare class RPCManager extends EventEmitter {
    private static instance;
    private connection;
    private currentUrl;
    private constructor();
    static getInstance(rpcUrl?: string): RPCManager;
    getConnection(): Connection;
    setEndpoint(url: string): void;
    disconnect(): void;
}
