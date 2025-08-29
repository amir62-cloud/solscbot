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
export declare const PUMP_FUN_PROGRAM_ADDRESS: string;
export type PumpFunIdl = typeof PUMP_FUN_IDL;
//# sourceMappingURL=idl.d.ts.map