import { Connection, Keypair, PublicKey, Transaction } from '@solana/web3.js';
import BN from 'bn.js';
import { DecodedBondingCurve } from './';
export interface SignatureProvider {
    publicKey: string;
    signTransaction: (transaction: Transaction) => Promise<Transaction>;
}
export interface TradeParams {
    mint: PublicKey;
    amount: BN;
    slippagePercent: number;
    creator: PublicKey;
    txSignature?: string;
    signatureProvider?: SignatureProvider;
}
/**
 * 🚀 Pump.fun Trade Executor - Refactored with Chainstack Architecture
 *
 * This executor now uses a modular, professional architecture:
 * - AddressProvider: Handles all address derivations and PDAs
 * - InstructionBuilder: Creates properly formatted instructions
 * - CurveManager: Manages bonding curve state and calculations
 */
export declare class PumpExecutor {
    private connection;
    private wallet;
    private curveManager;
    constructor(wallet: Keypair, connection: Connection);
    /**
     * Get wallet (for external access)
     */
    get walletKeypair(): Keypair;
    /**
     * 💰 Buy tokens from bonding curve (main entry point - refactored)
     */
    buyTokens(params: TradeParams): Promise<{
        signature: string;
        tokensReceived: BN;
    }>;
    /**
     * Find bonding curve address for a mint
     */
    findBondingCurveAddress(mint: PublicKey): Promise<PublicKey>;
    /**
     * 🔍 Find associated bonding curve address
     */
    findAssociatedBondingCurveAddress(bondingCurve: PublicKey, mint: PublicKey): Promise<PublicKey>;
    /**
     * Get bonding curve state
     */
    getBondingCurveState(mint: PublicKey): Promise<DecodedBondingCurve | null>;
}
