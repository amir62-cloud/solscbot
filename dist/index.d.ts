/**
 * 🚀 Advanced Pump.fun Sniper Bot - Main Entry Point
 *
 * Features:
 * - Real-time WebSocket token detection via pumpporta             logger.info('📡 Initializing Solana connection...');
        const connection = new Connection(CONFIG.RPC_URL, 'confirmed');   // Step 3: Initialize connection
        logger.info('📡 Initializing Solana connection...');
        const connection = new Connection(CONFIG.RPC_URL, 'confirmed');   // Step 3: Initialize connection
        logger.info('📡 Initializing Solana connection...');
        const connection = new Connection(CONFIG.RPC_URL, 'confirmed');un
 * - Automatic buying with configurable parameters
 * - Advanced filtering and risk management
 * - Modular Chainstack-style architecture
 * - Professional priority fee management
 */
export { PriorityFeeManager } from './core/priority-fee/manager';
export { DynamicPriorityFee } from './core/priority-fee/dynamic-fee';
export { FixedPriorityFee } from './core/priority-fee/fixed-fee';
export { PriorityFeePlugin } from './core/priority-fee/dynamic-fee';
export { PUMP_FUN_PROGRAM_ID, PUMP_GLOBAL_ACCOUNT, PUMP_FEE_ACCOUNT, PUMP_EVENT_AUTHORITY, getRequiredAddressesForBuy, findBondingCurvePda, findAssociatedBondingCurvePda, findEventAuthorityPda } from './core/pubkeys';
export { PumpFunInstructionBuilder } from './platforms/pumpfun/instruction-builder';
export { PumpFunCurveManager } from './platforms/pumpfun/curve-manager';
export type { BondingCurveState, DecodedBondingCurve } from './platforms/pumpfun/curve-manager';
export type { BuyInstructionParams } from './platforms/pumpfun/instruction-builder';
export type { SignatureProvider } from './pump-executor';
export { PUMP_FEE_ACCOUNT as FEE_RECIPIENT, PUMP_EVENT_AUTHORITY as EVENT_AUTHORITY, PUMP_GLOBAL_ACCOUNT as GLOBAL_ACCOUNTS } from './core/pubkeys';
export { PumpFunBot } from './pump-bot';
