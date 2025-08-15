"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PUMP_FUN_IDL = void 0;
// Real Pump.fun IDL with actual buy/sell instructions
exports.PUMP_FUN_IDL = {
    "version": "0.1.0",
    "name": "pump_fun",
    "instructions": [
        {
            "name": "create",
            "accounts": [
                { "name": "mint", "isMut": true, "isSigner": true },
                { "name": "mintAuthority", "isMut": false, "isSigner": false },
                { "name": "bondingCurve", "isMut": true, "isSigner": false },
                { "name": "associatedBondingCurve", "isMut": true, "isSigner": false },
                { "name": "global", "isMut": false, "isSigner": false },
                { "name": "mplTokenMetadata", "isMut": false, "isSigner": false },
                { "name": "metadata", "isMut": true, "isSigner": false },
                { "name": "user", "isMut": true, "isSigner": true },
                { "name": "systemProgram", "isMut": false, "isSigner": false },
                { "name": "tokenProgram", "isMut": false, "isSigner": false },
                { "name": "associatedTokenProgram", "isMut": false, "isSigner": false },
                { "name": "rent", "isMut": false, "isSigner": false },
                { "name": "eventAuthority", "isMut": false, "isSigner": false },
                { "name": "program", "isMut": false, "isSigner": false }
            ],
            "args": [
                { "name": "name", "type": "string" },
                { "name": "symbol", "type": "string" },
                { "name": "uri", "type": "string" }
            ]
        },
        {
            "name": "buy",
            "accounts": [
                { "name": "global", "isMut": false, "isSigner": false },
                { "name": "feeRecipient", "isMut": true, "isSigner": false },
                { "name": "mint", "isMut": false, "isSigner": false },
                { "name": "bondingCurve", "isMut": true, "isSigner": false },
                { "name": "associatedBondingCurve", "isMut": true, "isSigner": false },
                { "name": "associatedUser", "isMut": true, "isSigner": false },
                { "name": "user", "isMut": true, "isSigner": true },
                { "name": "systemProgram", "isMut": false, "isSigner": false },
                { "name": "tokenProgram", "isMut": false, "isSigner": false },
                { "name": "rent", "isMut": false, "isSigner": false },
                { "name": "eventAuthority", "isMut": false, "isSigner": false },
                { "name": "program", "isMut": false, "isSigner": false }
            ],
            "args": [
                { "name": "amount", "type": "u64" },
                { "name": "maxSolCost", "type": "u64" }
            ]
        },
        {
            "name": "sell",
            "accounts": [
                { "name": "global", "isMut": false, "isSigner": false },
                { "name": "feeRecipient", "isMut": true, "isSigner": false },
                { "name": "mint", "isMut": false, "isSigner": false },
                { "name": "bondingCurve", "isMut": true, "isSigner": false },
                { "name": "associatedBondingCurve", "isMut": true, "isSigner": false },
                { "name": "associatedUser", "isMut": true, "isSigner": false },
                { "name": "user", "isMut": true, "isSigner": true },
                { "name": "systemProgram", "isMut": false, "isSigner": false },
                { "name": "associatedTokenProgram", "isMut": false, "isSigner": false },
                { "name": "tokenProgram", "isMut": false, "isSigner": false },
                { "name": "eventAuthority", "isMut": false, "isSigner": false },
                { "name": "program", "isMut": false, "isSigner": false }
            ],
            "args": [
                { "name": "amount", "type": "u64" },
                { "name": "minSolOutput", "type": "u64" }
            ]
        }
    ],
    "accounts": [
        {
            "name": "global",
            "type": {
                "kind": "struct",
                "fields": [
                    { "name": "discriminator", "type": "u64" },
                    { "name": "initialized", "type": "bool" },
                    { "name": "authority", "type": "publicKey" },
                    { "name": "feeRecipient", "type": "publicKey" },
                    { "name": "initialVirtualTokenReserves", "type": "u64" },
                    { "name": "initialVirtualSolReserves", "type": "u64" },
                    { "name": "initialRealTokenReserves", "type": "u64" },
                    { "name": "tokenTotalSupply", "type": "u64" },
                    { "name": "feeBasisPoints", "type": "u64" }
                ]
            }
        },
        {
            "name": "bondingCurve",
            "type": {
                "kind": "struct",
                "fields": [
                    { "name": "discriminator", "type": "u64" },
                    { "name": "virtualTokenReserves", "type": "u64" },
                    { "name": "virtualSolReserves", "type": "u64" },
                    { "name": "realTokenReserves", "type": "u64" },
                    { "name": "realSolReserves", "type": "u64" },
                    { "name": "tokenTotalSupply", "type": "u64" },
                    { "name": "complete", "type": "bool" }
                ]
            }
        }
    ],
    "events": [
        {
            "name": "CreateEvent",
            "fields": [
                { "name": "name", "type": "string" },
                { "name": "symbol", "type": "string" },
                { "name": "uri", "type": "string" },
                { "name": "mint", "type": "publicKey" },
                { "name": "bondingCurve", "type": "publicKey" },
                { "name": "user", "type": "publicKey" }
            ]
        },
        {
            "name": "TradeEvent",
            "fields": [
                { "name": "mint", "type": "publicKey" },
                { "name": "solAmount", "type": "u64" },
                { "name": "tokenAmount", "type": "u64" },
                { "name": "isBuy", "type": "bool" },
                { "name": "user", "type": "publicKey" },
                { "name": "timestamp", "type": "i64" },
                { "name": "virtualSolReserves", "type": "u64" },
                { "name": "virtualTokenReserves", "type": "u64" }
            ]
        },
        {
            "name": "CompleteEvent",
            "fields": [
                { "name": "user", "type": "publicKey" },
                { "name": "mint", "type": "publicKey" },
                { "name": "bondingCurve", "type": "publicKey" },
                { "name": "timestamp", "type": "i64" }
            ]
        }
    ]
};
//# sourceMappingURL=real-pump-idl.js.map