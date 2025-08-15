/**
 * PerfTimer - ابزار اندازه‌گیری کارایی (برچسب‌دار)
 */
export declare class PerfTimer {
    private readonly label;
    constructor(label: string);
    start(): number;
    end(t0: number, extra?: Record<string, unknown>): number;
    measure<T>(fn: () => T, extra?: Record<string, unknown>): T;
    measureAsync<T>(fn: () => Promise<T>, extra?: Record<string, unknown>): Promise<T>;
}
