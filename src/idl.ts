import idl from './pump-fun-idl.json';

export const PUMP_FUN_IDL = idl;
export const PUMP_FUN_PROGRAM_ADDRESS = PUMP_FUN_IDL.address;

// در صورت نیاز: export type برای type-safety
export type PumpFunIdl = typeof PUMP_FUN_IDL;
