/**
 * Coalescer - ادغام رویدادهای پرتکرار (به‌خصوص قیمت)
 */
export declare class Coalescer<T> {
    private readonly delayMs;
    private readonly onEmit;
    private timers;
    private last;
    constructor(delayMs: number, onEmit: (key: string, payload: T) => void);
    push(key: string, payload: T): void;
    clear(key?: string): void;
    hasPending(key: string): boolean;
    getPendingCount(): number;
}
