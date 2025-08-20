import { Connection, Keypair, PublicKey, Transaction, TransactionInstruction, SystemProgram, SYSVAR_RENT_PUBKEY } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID, ASSOCIATED_TOKEN_PROGRAM_ID, getAssociatedTokenAddress, createAssociatedTokenAccountInstruction } from '@solana/spl-token';
import { Program, AnchorProvider, Wallet } from '@coral-xyz/anchor';
import BN from 'bn.js';
import { PUMP_FUN_IDL } from './pump-fun-idl';

// Custom interface for signature provider
export interface SignatureProvider {
    publicKey: string;
    signTransaction: (transaction: Transaction) => Promise<Transaction>;
}

// Pump.fun constants
const PROGRAM_ID = new PublicKey("6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P");
const GLOBAL_ACCOUNT = new PublicKey("4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5db6L6w1CrQnJAv");
const FEE_RECIPIENT = new PublicKey("CebN5LaNDWxA1jg7Hwy4W4y8A8w7z1TfmFWEKx2Qr7ZM");
const EVENT_AUTHORITY = new PublicKey("Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1");

// Alternative global account addresses from pump.fun
const GLOBAL_ACCOUNTS = [
    new PublicKey("4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5db6L6w1CrQnJAv"),
    new PublicKey("7VTLLtL1xP5oQBYnMNdCWqpPBiuwY6bfPiU6VStSW6S2"),
];

export interface BondingCurveState {
    virtualTokenReserves: BN;
    virtualSolReserves: BN;
    realTokenReserves: BN;
    realSolReserves: BN;
    tokenTotalSupply: BN;
    complete: boolean;
}

export interface TradeParams {
    mint: PublicKey;
    amount: BN;
    slippagePercent: number;
    signatureProvider?: SignatureProvider;
}

/**
 * 🚀 Pump.fun Buy-Only Trade Executor (No Selling)
 */
export class PumpExecutor {
    private connection: Connection;
    private wallet: Keypair;

    constructor(wallet: Keypair, connection: Connection) {
        this.connection = connection;
        this.wallet = wallet;
        
        // Skip Anchor Program initialization for now - use raw transactions
        console.log('⚡ PumpExecutor initialized with raw transaction mode');
    }

    /**
     * Get wallet (for external access)
     */
    public get walletKeypair(): Keypair {
        return this.wallet;
    }

    /**
     * 💰 Buy tokens from bonding curve (main entry point)
     */
    public async buyTokens(params: TradeParams): Promise<{ signature: string; tokensReceived: BN }> {
        try {
            console.log(`🟢 Executing REAL BUY: ${params.amount.toString()} lamports worth of ${params.mint.toString()}`);
            console.log(`📝 Using wallet: ${this.wallet.publicKey.toString()}`);
            
            // Find bonding curve addresses
            const bondingCurve = await this.findBondingCurveAddress(params.mint);
            const associatedBondingCurve = await this.findAssociatedBondingCurveAddress(bondingCurve, params.mint);
            
            // Get user's associated token account
            const userTokenAccount = await getAssociatedTokenAddress(
                params.mint,
                this.wallet.publicKey
            );

            // Build transaction instructions
            const instructions: TransactionInstruction[] = [];
            
            // Check if user token account exists, create if not
            const userTokenAccountInfo = await this.connection.getAccountInfo(userTokenAccount);
            if (!userTokenAccountInfo) {
                const createAtaIx = createAssociatedTokenAccountInstruction(
                    this.wallet.publicKey,  // payer
                    userTokenAccount,       // ata
                    this.wallet.publicKey,  // owner
                    params.mint             // mint
                );
                instructions.push(createAtaIx);
                console.log(`📝 Adding create ATA instruction for: ${userTokenAccount.toString()}`);
            }

            // Build buy instruction manually (without Anchor)
            const maxSolCost = params.amount.mul(new BN(100 + params.slippagePercent)).div(new BN(100));
            const buyIx = await this.createBuyInstruction(
                params.mint,
                bondingCurve,
                associatedBondingCurve,
                userTokenAccount,
                params.amount,
                maxSolCost
            );
            
            instructions.push(buyIx);

            // Create and send transaction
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
            
            console.log(`✅ Real buy transaction confirmed: ${signature}`);
            
            // Estimate tokens received (simplified calculation)
            const tokensReceived = params.amount.div(new BN(1000)); // Rough estimate
            
            return { signature, tokensReceived };
            
        } catch (error) {
            console.error('❌ Real buy failed:', error);
            throw error;
        }
    }

    /**
     * Find bonding curve address for a mint
     */
    public async findBondingCurveAddress(mint: PublicKey): Promise<PublicKey> {
        const [bondingCurve] = PublicKey.findProgramAddressSync(
            [Buffer.from("bonding-curve"), mint.toBuffer()],
            PROGRAM_ID
        );
        
        return bondingCurve;
    }

    /**
     * 🔍 Find associated bonding curve address
     */
    public async findAssociatedBondingCurveAddress(bondingCurve: PublicKey, mint: PublicKey): Promise<PublicKey> {
        return await getAssociatedTokenAddress(
            mint,
            bondingCurve,
            true
        );
    }

    /**
     * 🔨 Create buy instruction manually (raw instruction building)
     */
    private async createBuyInstruction(
        mint: PublicKey,
        bondingCurve: PublicKey,
        associatedBondingCurve: PublicKey,
        userTokenAccount: PublicKey,
        amount: BN,
        maxSolCost: BN
    ): Promise<TransactionInstruction> {
        // Derive global account properly
        const [globalAccount] = PublicKey.findProgramAddressSync(
            [Buffer.from("global")],
            PROGRAM_ID
        );
        
        // Pump.fun buy instruction discriminator
        const discriminator = Buffer.from([102, 6, 61, 18, 1, 218, 235, 234]);
        
        // Serialize instruction data
        const data = Buffer.concat([
            discriminator,
            amount.toArrayLike(Buffer, 'le', 8),      // amount (u64)
            maxSolCost.toArrayLike(Buffer, 'le', 8)   // max_sol_cost (u64)
        ]);

        // Account metas for buy instruction - order matters!
        const keys = [
            { pubkey: this.wallet.publicKey, isSigner: true, isWritable: true },  // user
            { pubkey: mint, isSigner: false, isWritable: false },                  // mint
            { pubkey: bondingCurve, isSigner: false, isWritable: true },          // bondingCurve
            { pubkey: associatedBondingCurve, isSigner: false, isWritable: true }, // associatedBondingCurve
            { pubkey: userTokenAccount, isSigner: false, isWritable: true },      // associatedUser
            { pubkey: globalAccount, isSigner: false, isWritable: false },        // globalAccount
            { pubkey: SystemProgram.programId, isSigner: false, isWritable: false }, // systemProgram
            { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },     // tokenProgram
            { pubkey: SYSVAR_RENT_PUBKEY, isSigner: false, isWritable: false },   // rent
            { pubkey: EVENT_AUTHORITY, isSigner: false, isWritable: false },      // eventAuthority
            { pubkey: PROGRAM_ID, isSigner: false, isWritable: false }            // program
        ];

        return new TransactionInstruction({
            keys,
            programId: PROGRAM_ID,
            data
        });
    }
}
