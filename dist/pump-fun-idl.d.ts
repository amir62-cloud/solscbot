/**
 * 🎯 Official Pump.fun Program IDL
 * - Program ID: 6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P
 * - Standard Anchor IDL format compliant with Chainstack Labs implementation
 * - Complete instruction set with proper PDA derivations and discriminators
 */
export declare const PUMP_FUN_IDL: {
    address: string;
    metadata: {
        name: string;
        version: string;
        spec: string;
        description: string;
    };
    instructions: ({
        name: string;
        docs: string[];
        discriminator: number[];
        accounts: ({
            name: string;
            signer: boolean;
            relations: string[];
            pda?: undefined;
            writable?: undefined;
        } | {
            name: string;
            pda: {
                seeds: {
                    kind: string;
                    value: number[];
                }[];
            };
            signer?: undefined;
            relations?: undefined;
            writable?: undefined;
        } | {
            name: string;
            signer?: undefined;
            relations?: undefined;
            pda?: undefined;
            writable?: undefined;
        } | {
            name: string;
            writable: boolean;
            pda: {
                seeds: ({
                    kind: string;
                    value: number[];
                    path?: undefined;
                } | {
                    kind: string;
                    path: string;
                    value?: undefined;
                })[];
            };
            signer?: undefined;
            relations?: undefined;
        })[];
        args: {
            name: string;
            type: string;
        }[];
    } | {
        name: string;
        docs: string[];
        discriminator: number[];
        accounts: ({
            name: string;
            pda: {
                seeds: {
                    kind: string;
                    value: number[];
                }[];
                program?: undefined;
            };
            writable?: undefined;
            relations?: undefined;
            signer?: undefined;
            address?: undefined;
        } | {
            name: string;
            writable: boolean;
            relations: string[];
            pda?: undefined;
            signer?: undefined;
            address?: undefined;
        } | {
            name: string;
            pda?: undefined;
            writable?: undefined;
            relations?: undefined;
            signer?: undefined;
            address?: undefined;
        } | {
            name: string;
            writable: boolean;
            pda: {
                seeds: ({
                    kind: string;
                    value: number[];
                    path?: undefined;
                } | {
                    kind: string;
                    path: string;
                    value?: undefined;
                })[];
                program?: undefined;
            };
            relations?: undefined;
            signer?: undefined;
            address?: undefined;
        } | {
            name: string;
            writable: boolean;
            pda: {
                seeds: ({
                    kind: string;
                    path: string;
                    value?: undefined;
                } | {
                    kind: string;
                    value: number[];
                    path?: undefined;
                })[];
                program: {
                    kind: string;
                    value: number[];
                };
            };
            relations?: undefined;
            signer?: undefined;
            address?: undefined;
        } | {
            name: string;
            writable: boolean;
            signer: boolean;
            pda?: undefined;
            relations?: undefined;
            address?: undefined;
        } | {
            name: string;
            address: string;
            pda?: undefined;
            writable?: undefined;
            relations?: undefined;
            signer?: undefined;
        })[];
        args: {
            name: string;
            type: string;
        }[];
    } | {
        name: string;
        docs: string[];
        discriminator: number[];
        accounts: ({
            name: string;
            writable: boolean;
            signer: boolean;
            pda?: undefined;
            address?: undefined;
        } | {
            name: string;
            writable: boolean;
            signer: boolean;
            pda: {
                seeds: {
                    kind: string;
                    value: number[];
                }[];
                program?: undefined;
            };
            address?: undefined;
        } | {
            name: string;
            writable: boolean;
            pda: {
                seeds: ({
                    kind: string;
                    value: number[];
                    path?: undefined;
                } | {
                    kind: string;
                    path: string;
                    value?: undefined;
                })[];
                program?: undefined;
            };
            signer?: undefined;
            address?: undefined;
        } | {
            name: string;
            writable: boolean;
            pda: {
                seeds: ({
                    kind: string;
                    path: string;
                    value?: undefined;
                } | {
                    kind: string;
                    value: number[];
                    path?: undefined;
                })[];
                program: {
                    kind: string;
                    value: number[];
                };
            };
            signer?: undefined;
            address?: undefined;
        } | {
            name: string;
            pda: {
                seeds: {
                    kind: string;
                    value: number[];
                }[];
                program?: undefined;
            };
            writable?: undefined;
            signer?: undefined;
            address?: undefined;
        } | {
            name: string;
            address: string;
            writable?: undefined;
            signer?: undefined;
            pda?: undefined;
        } | {
            name: string;
            writable?: undefined;
            signer?: undefined;
            pda?: undefined;
            address?: undefined;
        })[];
        args: {
            name: string;
            type: string;
        }[];
    } | {
        name: string;
        docs: string[];
        discriminator: number[];
        accounts: ({
            name: string;
            signer: boolean;
            relations: string[];
            writable?: undefined;
            pda?: undefined;
            address?: undefined;
        } | {
            name: string;
            writable: boolean;
            pda: {
                seeds: {
                    kind: string;
                    value: number[];
                }[];
            };
            signer?: undefined;
            relations?: undefined;
            address?: undefined;
        } | {
            name: string;
            address: string;
            signer?: undefined;
            relations?: undefined;
            writable?: undefined;
            pda?: undefined;
        } | {
            name: string;
            pda: {
                seeds: {
                    kind: string;
                    value: number[];
                }[];
            };
            signer?: undefined;
            relations?: undefined;
            writable?: undefined;
            address?: undefined;
        } | {
            name: string;
            signer?: undefined;
            relations?: undefined;
            writable?: undefined;
            pda?: undefined;
            address?: undefined;
        })[];
        args: {
            name: string;
            type: string;
        }[];
    })[];
    accounts: {
        name: string;
        discriminator: number[];
        type: {
            kind: string;
            fields: {
                name: string;
                type: string;
            }[];
        };
    }[];
    events: {
        name: string;
        discriminator: number[];
    }[];
    errors: {
        code: number;
        name: string;
        msg: string;
    }[];
    types: {
        name: string;
        type: {
            kind: string;
            variants: {
                name: string;
            }[];
        };
    }[];
};
export declare const PUMP_FUN_PROGRAM_ID = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P";
export declare const INSTRUCTION_DISCRIMINATORS: {
    readonly ADMIN_SET_CREATOR: readonly [69, 25, 171, 142, 57, 239, 13, 4];
    readonly BUY: readonly [102, 6, 61, 18, 1, 218, 235, 234];
    readonly SELL: readonly [51, 230, 133, 164, 1, 127, 131, 173];
    readonly CREATE: readonly [24, 30, 200, 40, 5, 28, 7, 119];
    readonly INITIALIZE: readonly [175, 175, 109, 31, 13, 152, 155, 237];
    readonly SET_PARAMS: readonly [109, 96, 109, 76, 221, 42, 225, 236];
};
export declare const EVENT_DISCRIMINATORS: {
    readonly CREATE_EVENT: readonly [155, 234, 161, 175, 1, 185, 83, 56];
    readonly TRADE_EVENT: readonly [212, 6, 79, 23, 78, 193, 69, 25];
    readonly COMPLETE_EVENT: readonly [103, 169, 95, 18, 222, 129, 122, 5];
    readonly SET_PARAMS_EVENT: readonly [72, 215, 74, 151, 124, 132, 59, 9];
};
export declare const ACCOUNT_DISCRIMINATORS: {
    readonly BONDING_CURVE: readonly [63, 94, 172, 42, 177, 180, 118, 198];
    readonly GLOBAL: readonly [167, 232, 232, 177, 200, 108, 114, 127];
};
export interface BondingCurveAccount {
    virtual_token_reserves: bigint;
    virtual_sol_reserves: bigint;
    real_token_reserves: bigint;
    real_sol_reserves: bigint;
    token_total_supply: bigint;
    complete: boolean;
}
export interface GlobalAccount {
    initialized: boolean;
    authority: string;
    fee_recipient: string;
    initial_virtual_token_reserves: bigint;
    initial_virtual_sol_reserves: bigint;
    initial_real_token_reserves: bigint;
    token_total_supply: bigint;
    fee_basis_points: bigint;
}
export declare enum TradeDirection {
    Buy = 0,
    Sell = 1
}
