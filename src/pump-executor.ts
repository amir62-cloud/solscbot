import { 
    Connection, 
    PublicKey, 
    Transaction,
    Keypair,
    SystemProgram,
    TransactionInstruction,
    SYSVAR_RENT_PUBKEY
} from '@solana/web3.js';
import { 
    TOKEN_PROGRAM_ID, 
    ASSOCIATED_TOKEN_PROGRAM_ID, 
    getAssociatedTokenAddress,
    createAssociatedTokenAccountInstruction
} from '@solana/spl-token';
import { CONFIG } from './config';
import { AnchorProvider, Program, Wallet, BN } from '@coral-xyz/anchor';
import { PUMP_FUN_IDL, PUMP_FUN_PROGRAM_ID, BondingCurveAccount } from './pump-fun-idl';
import { SignatureProvider } from './wallet-manager';

// Pump.fun constants
const PROGRAM_ID = new PublicKey(PUMP_FUN_PROGRAM_ID);
const GLOBAL_ACCOUNT = new PublicKey("4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5db6L6w1CrQnJAv");
const FEE_RECIPIENT = new PublicKey("CebN5LaNDWxA1jg7Hwy4W4y8A8w7z1TfmFWEKx2Qr7ZM");
const EVENT_AUTHORITY = new PublicKey("Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1");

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
    signatureProvider?: SignatureProvider; // اختیاری برای پردازش موازی
}

/**
 * 🚀 Pump.fun Buy-Only Trade Executor (No Selling)
 */
export class PumpFunTradeExecutor {
    private connection: Connection;
    private wallet: Keypair;
    private program: Program;

    constructor(wallet: Keypair, connection: Connection) {
        this.connection = connection;
        this.wallet = wallet;
        
        // Initialize Anchor program directly
        const provider = new AnchorProvider(
            this.connection,
            new Wallet(this.wallet),
            { commitment: 'confirmed' }
        );
        this.program = new Program(PUMP_FUN_IDL as any, provider);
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
            console.log(`🟢 Buying ${params.amount.toString()} lamports worth of ${params.mint.toString()}`);
            
            // انتخاب wallet مناسب - SignatureProvider یا wallet پیش‌فرض
            const currentWallet = params.signatureProvider?.publicKey 
                ? new PublicKey(params.signatureProvider.publicKey)
                : this.wallet.publicKey;
                
            console.log(`📝 Using wallet: ${currentWallet.toString()}`);
            
            // Find bonding curve addresses
            const bondingCurve = await this.findBondingCurveAddress(params.mint);
            const associatedBondingCurve = await this.findAssociatedBondingCurveAddress(bondingCurve, params.mint);
            
            // Get user's associated token account
            const userTokenAccount = await getAssociatedTokenAddress(
                params.mint,
                currentWallet
            );

            // Check if user token account exists, create if not
            const userTokenAccountInfo = await this.connection.getAccountInfo(userTokenAccount);
            const instructions: TransactionInstruction[] = [];
            
            if (!userTokenAccountInfo) {
                instructions.push(
                    createAssociatedTokenAccountInstruction(
                        currentWallet,
                        userTokenAccount,
                        currentWallet,
                        params.mint
                    )
                );
            }

            // Calculate slippage protection
            const curveState = await this.getBondingCurveState(bondingCurve);
            const expectedTokens = this.calculateTokensOut(params.amount, curveState);
            const minTokensOut = expectedTokens.mul(new BN(100 - params.slippagePercent)).div(new BN(100));

            // Create buy instruction using Anchor
            const buyIx = await this.program.methods.buy(
                params.amount,
                minTokensOut
            ).accounts({
                global: GLOBAL_ACCOUNT,
                feeRecipient: FEE_RECIPIENT,
                mint: params.mint,
                bondingCurve: bondingCurve,
                associatedBondingCurve: associatedBondingCurve,
                associatedUser: userTokenAccount,
                user: currentWallet,
                systemProgram: SystemProgram.programId,
                tokenProgram: TOKEN_PROGRAM_ID,
                rent: SYSVAR_RENT_PUBKEY,
                eventAuthority: EVENT_AUTHORITY,
                program: PROGRAM_ID,
            }).instruction();

            instructions.push(buyIx);

            // ساخت و امضای transaction
            const transaction = new Transaction().add(...instructions);
            
            let signature: string;
            
            if (params.signatureProvider) {
                // استفاده از SignatureProvider برای امضای transaction
                console.log(`🔐 Signing with SignatureProvider: ${params.signatureProvider.publicKey}`);
                const signedTransaction = await params.signatureProvider.signTransaction(transaction);
                signature = await this.connection.sendRawTransaction(signedTransaction.serialize());
            } else {
                // استفاده از wallet پیش‌فرض
                signature = await this.program.provider.sendAndConfirm(transaction);
            }
            
            console.log(`✅ Buy transaction confirmed: ${signature}`);
            return { signature, tokensReceived: expectedTokens };
        } catch (error) {
            console.error('❌ Buy failed:', error);
            throw error;
        }
    }

    /**
     * 📊 Get bonding curve state (safe Anchor fetch with fallback)
     */
    private async getBondingCurveState(bondingCurve: PublicKey): Promise<BondingCurveState> {
        try {
            // ✅ استفاده از Anchor با fallback امن
            try {
                const account = await (this.program.account as any).bondingCurve.fetch(bondingCurve);
                return {
                    virtualSolReserves: new BN(account.virtualSolReserves),
                    virtualTokenReserves: new BN(account.virtualTokenReserves),
                    realSolReserves: new BN(account.realSolReserves || 0),
                    realTokenReserves: new BN(account.realTokenReserves || 0),
                    tokenTotalSupply: new BN(account.tokenTotalSupply || 0),
                    complete: !!account.complete
                };
            } catch {
                // Fallback به روش مستقیم اگر IDL مشکل داشت
                const accountInfo = await this.connection.getAccountInfo(bondingCurve);
                if (!accountInfo?.data) {
                    throw new Error('Bonding curve account not found');
                }
                const data = accountInfo.data;
                return {
                    virtualSolReserves: new BN(data.readBigUInt64LE(8).toString()),
                    virtualTokenReserves: new BN(data.readBigUInt64LE(16).toString()),
                    realSolReserves: new BN(data.readBigUInt64LE(24).toString()),
                    realTokenReserves: new BN(data.readBigUInt64LE(32).toString()),
                    tokenTotalSupply: new BN(data.readBigUInt64LE(40).toString()),
                    complete: data.readUInt8(48) === 1
                };
            }
        } catch (error) {
            console.error('❌ Failed to get bonding curve state:', error);
            throw error;
        }
    }

    /**
     * 🧮 Calculate tokens out for SOL in (real bonding curve math with BN)
     */
    private calculateTokensOut(solIn: BN, curveState: BondingCurveState): BN {
        // Real Pump.fun bonding curve formula: x * y = k
        const virtualSolReserves = curveState.virtualSolReserves;
        const virtualTokenReserves = curveState.virtualTokenReserves;
        
        // Constant product formula using BN math
        const k = virtualSolReserves.mul(virtualTokenReserves);
        const newSolReserves = virtualSolReserves.add(solIn);
        const newTokenReserves = k.div(newSolReserves);
        const tokensOut = virtualTokenReserves.sub(newTokenReserves);
        
        return tokensOut.gt(new BN(0)) ? tokensOut : new BN(0);
    }

    /**
     *  Find bonding curve address for a mint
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

}

export { PumpFunTradeExecutor as PumpExecutor };
