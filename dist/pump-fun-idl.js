"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PUMP_FUN_IDL = exports.PUMP_FUN_PROGRAM_ID = void 0;
// Complete IDL for Pump.fun program
exports.PUMP_FUN_PROGRAM_ID = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P";
exports.PUMP_FUN_IDL = {
    version: "0.1.0",
    name: "pump_fun",
    metadata: {
        address: exports.PUMP_FUN_PROGRAM_ID
    },
    instructions: [
        {
            name: "buy",
            accounts: [
                { name: "global", isMut: false, isSigner: false },
                { name: "feeRecipient", isMut: true, isSigner: false },
                { name: "mint", isMut: false, isSigner: false },
                { name: "bondingCurve", isMut: true, isSigner: false },
                { name: "associatedBondingCurve", isMut: true, isSigner: false },
                { name: "associatedUser", isMut: true, isSigner: false },
                { name: "user", isMut: true, isSigner: true },
                { name: "systemProgram", isMut: false, isSigner: false },
                { name: "tokenProgram", isMut: false, isSigner: false },
                { name: "associatedTokenProgram", isMut: false, isSigner: false },
                { name: "rent", isMut: false, isSigner: false },
                { name: "eventAuthority", isMut: false, isSigner: false },
                { name: "program", isMut: false, isSigner: false }
            ],
            args: [
                { name: "amount", type: "u64" },
                { name: "maxSolCost", type: "u64" }
            ]
        }
    ],
    accounts: [
        {
            name: "global",
            type: {
                kind: "struct",
                fields: [{ name: "discriminator", type: "u64" }]
            }
        },
        {
            name: "bondingCurve",
            type: {
                kind: "struct",
                fields: [
                    { name: "virtualSolReserves", type: "u64" },
                    { name: "virtualTokenReserves", type: "u64" },
                    { name: "realSolReserves", type: "u64" },
                    { name: "realTokenReserves", type: "u64" },
                    { name: "tokenTotalSupply", type: "u64" },
                    { name: "complete", type: "bool" }
                ]
            }
        }
    ]
};
//# sourceMappingURL=pump-fun-idl.js.map