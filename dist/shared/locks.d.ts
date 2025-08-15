/**
 * LockManager - جلوگیری از خرید/فروش تکراری روی یک mint
 */
export declare class LockManager {
    private locks;
    tryLock(key: string): boolean;
    unlock(key: string): void;
    withLock<T>(key: string, fn: () => Promise<T>): Promise<T>;
    isLocked(key: string): boolean;
    clear(): void;
}
