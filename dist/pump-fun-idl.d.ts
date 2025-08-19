export interface BondingCurveAccount {
    virtualSolReserves: string;
    virtualTokenReserves: string;
    realSolReserves: string;
    realTokenReserves: string;
    tokenTotalSupply: string;
    complete: boolean;
}
export interface BuyEvent {
    user: string;
    mint: string;
    bondingCurve: string;
    virtualSolReserves: string;
    virtualTokenReserves: string;
}
export declare const PUMP_FUN_PROGRAM_ID = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P";
export declare const PUMP_FUN_IDL: {
    readonly version: "0.1.0";
    readonly name: "pump_fun";
    readonly metadata: {
        readonly address: "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P";
    };
    readonly instructions: readonly [{
        readonly name: "buy";
        readonly accounts: readonly [{
            readonly name: "global";
            readonly isMut: false;
            readonly isSigner: false;
        }, {
            readonly name: "feeRecipient";
            readonly isMut: true;
            readonly isSigner: false;
        }, {
            readonly name: "mint";
            readonly isMut: false;
            readonly isSigner: false;
        }, {
            readonly name: "bondingCurve";
            readonly isMut: true;
            readonly isSigner: false;
        }, {
            readonly name: "associatedBondingCurve";
            readonly isMut: true;
            readonly isSigner: false;
        }, {
            readonly name: "associatedUser";
            readonly isMut: true;
            readonly isSigner: false;
        }, {
            readonly name: "user";
            readonly isMut: true;
            readonly isSigner: true;
        }, {
            readonly name: "systemProgram";
            readonly isMut: false;
            readonly isSigner: false;
        }, {
            readonly name: "tokenProgram";
            readonly isMut: false;
            readonly isSigner: false;
        }, {
            readonly name: "associatedTokenProgram";
            readonly isMut: false;
            readonly isSigner: false;
        }, {
            readonly name: "rent";
            readonly isMut: false;
            readonly isSigner: false;
        }, {
            readonly name: "eventAuthority";
            readonly isMut: false;
            readonly isSigner: false;
        }, {
            readonly name: "program";
            readonly isMut: false;
            readonly isSigner: false;
        }];
        readonly args: readonly [{
            readonly name: "amount";
            readonly type: "u64";
        }, {
            readonly name: "maxSolCost";
            readonly type: "u64";
        }];
    }];
    readonly accounts: readonly [{
        readonly name: "global";
        readonly type: {
            readonly kind: "struct";
            readonly fields: readonly [{
                readonly name: "discriminator";
                readonly type: "u64";
            }];
        };
    }, {
        readonly name: "bondingCurve";
        readonly type: {
            readonly kind: "struct";
            readonly fields: readonly [{
                readonly name: "virtualSolReserves";
                readonly type: "u64";
            }, {
                readonly name: "virtualTokenReserves";
                readonly type: "u64";
            }, {
                readonly name: "realSolReserves";
                readonly type: "u64";
            }, {
                readonly name: "realTokenReserves";
                readonly type: "u64";
            }, {
                readonly name: "tokenTotalSupply";
                readonly type: "u64";
            }, {
                readonly name: "complete";
                readonly type: "bool";
            }];
        };
    }];
};
