import { Connection, Keypair, PublicKey, Transaction, TransactionInstruction } from '@solana/web3.js';
import { createAssociatedTokenAccountInstruction } from '@solana/spl-token';
import BN from 'bn.js';
import WebSocket from 'ws';

// Import our new modular architecture
import { 
  PumpFunInstructionBuilder,
  PumpFunCurveManager,
  BondingCurveState,
  getRequiredAddressesForBuy, 
  findBondingCurvePda, 
  getAssociatedBondingCurve,
  PriorityFeeManager
} from './';
import { getBondingCurveStatus } from './platforms/pumpfun/curve-manager';
import { AutoBuyer, AutoBuyConfig, TokenInfo } from './auto-buyer';
import { CONFIG } from './config';

// Custom interface for signature provider
export interface SignatureProvider {
    publicKey: string;
    signTransaction: (transaction: Transaction) => Promise<Transaction>;
}

export interface TradeParams {
    mint: PublicKey;
    amount: BN;
    slippagePercent: number;
    creator: PublicKey;
    txSignature?: string; // اضافه کردن signature برای استخراج creator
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
export class PumpExecutor {
    private connection: Connection;
    private wallet: Keypair;
    private curveManager: PumpFunCurveManager;

    constructor(wallet: Keypair, connection: Connection) {
        this.connection = connection;
        this.wallet = wallet;
        this.curveManager = new PumpFunCurveManager(connection);
        
        console.log('⚡ PumpExecutor initialized with modular Chainstack-style architecture');
    }

    /**
     * Get wallet (for external access)
     */
    public get walletKeypair(): Keypair {
        return this.wallet;
    }
    /**
     * 💰 Buy tokens from bonding curve (main entry point - refactored)
     */
    public async buyTokens(params: TradeParams): Promise<{ signature: string; tokensReceived: BN }> {
        try {
            console.log(`🟢 Executing REAL BUY: ${params.amount.toString()} lamports worth of ${params.mint.toString()}`);
            console.log(`📝 Using wallet: ${this.wallet.publicKey.toString()}`);
            
            // Calculate minimum tokens (simple calculation for now)
            const minTokenAmount = new BN(1);
            
            // 1. Get all required addresses from AddressProvider
            const addresses = getRequiredAddressesForBuy(
                params.mint, 
                params.creator,
                this.wallet.publicKey
            );

            // 2. Check bonding curve status for migration
            const curveState = await getBondingCurveStatus(this.connection, addresses.bondingCurve);
            const isAmm = curveState ? curveState.complete : false;
            
            if (curveState) {
                console.log(`📊 Curve progress: ${this.curveManager.getCurveProgress(curveState).toFixed(2)}%`);
                console.log(`💰 Current price: ${this.curveManager.calculatePrice(curveState).toFixed(8)} SOL`);
                console.log(`🔄 Migration status: ${isAmm ? 'Migrated to AMM' : 'Still in pump phase'}`);
            }

            // 3. Build transaction instructions
            const instructions: TransactionInstruction[] = [];
            
            // Check if user token account exists, create if not
            const userTokenAccountInfo = await this.connection.getAccountInfo(addresses.associatedUser);
            if (!userTokenAccountInfo) {
                const createAtaIx = createAssociatedTokenAccountInstruction(
                    this.wallet.publicKey,        // payer
                    addresses.associatedUser,   // ata
                    this.wallet.publicKey,        // owner
                    addresses.mint                // mint
                );
                instructions.push(createAtaIx);
                console.log(`📝 Adding create ATA instruction for: ${addresses.associatedUser.toString()}`);
            }

            // 4. Build buy instruction using new buildBuyInstruction method
            if (params.txSignature) {
                const amountInSol = params.amount.toNumber() / 1_000_000_000; // Convert lamports to SOL
                const buyIx = await PumpFunInstructionBuilder.buildBuyInstruction(
                    this.connection,
                    this.wallet.publicKey,
                    params.mint,
                    amountInSol,
                    params.txSignature,
                    isAmm
                );
                instructions.push(buyIx);
                console.log(`📝 Using new buildBuyInstruction with ${isAmm ? 'AMM' : 'Pump'} mode`);
            } else {
                // Fallback to old method if no txSignature provided
                const maxSolCost = params.amount.mul(new BN(100 + params.slippagePercent)).div(new BN(100));
                const buyIx = PumpFunInstructionBuilder.createBuyInstruction({
                    mint: addresses.mint,
                    bondingCurve: addresses.bondingCurve,
                    associatedBondingCurve: addresses.associatedBondingCurve,
                    userTokenAccount: addresses.associatedUser,
                    creatorVault: addresses.creatorVault,
                    buyer: addresses.user,
                    solAmount: params.amount,
                    minTokenAmount: new BN(0)
                });
                instructions.push(buyIx);
                console.log(`📝 Using legacy createBuyInstruction method`);
            }

            // 5. Create and send transaction (same as before)
            const transaction = new Transaction().add(...instructions);
            const { blockhash } = await this.connection.getLatestBlockhash('confirmed');
            transaction.recentBlockhash = blockhash;
            transaction.feePayer = this.wallet.publicKey;
            
            // Sign and send transaction
            transaction.sign(this.wallet);
            const signature = await this.connection.sendRawTransaction(transaction.serialize(), {
                skipPreflight: false,
                preflightCommitment: 'confirmed'
            });
            
            // Confirm transaction
            const confirmation = await this.connection.confirmTransaction(signature, 'confirmed');
            if (confirmation.value.err) {
                throw new Error(`Transaction failed: ${JSON.stringify(confirmation.value.err)}`);
            }
            
            console.log(`✅ Modular buy transaction confirmed: ${signature}`);
            
            // Calculate tokens received using curve manager
            let tokensReceived = params.amount.div(new BN(1000)); // Default estimate
            if (curveState) {
                tokensReceived = this.curveManager.calculateTokensOut(curveState, params.amount);
                console.log(`🧮 Calculated tokens received: ${tokensReceived.toString()}`);
            }
            
            return { signature, tokensReceived };
            
        } catch (error) {
            console.error('❌ Modular buy failed:', error);
            throw error;
        }
    }

    /**
     * Find bonding curve address for a mint
     */
    public async findBondingCurveAddress(mint: PublicKey): Promise<PublicKey> {
        return findBondingCurvePda(mint)[0];
    }

    /**
     * 🔍 Find associated bonding curve address
     */
    public async findAssociatedBondingCurveAddress(bondingCurve: PublicKey, mint: PublicKey): Promise<PublicKey> {
        return getAssociatedBondingCurve(mint, bondingCurve);
    }

    /**
     * Get bonding curve state
     */
    public async getBondingCurveState(mint: PublicKey): Promise<BondingCurveState | null> {
        // Simple calculation for this method
        const dummyCreator = new PublicKey('11111111111111111111111111111111'); // Dummy creator
        const addresses = getRequiredAddressesForBuy(mint, dummyCreator, this.wallet.publicKey);
        return this.curveManager.getBondingCurveState(addresses.bondingCurve);
    }
}
