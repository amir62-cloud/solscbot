"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LockManager = void 0;
/**
 * LockManager - جلوگیری از خرید/فروش تکراری روی یک mint
 */
class LockManager {
    constructor() {
        this.locks = new Set();
    }
    tryLock(key) {
        if (this.locks.has(key))
            return false;
        this.locks.add(key);
        return true;
    }
    unlock(key) {
        this.locks.delete(key);
    }
    async withLock(key, fn) {
        if (!this.tryLock(key)) {
            throw new Error(`Resource locked: ${key}`);
        }
        try {
            return await fn();
        }
        finally {
            this.unlock(key);
        }
    }
    isLocked(key) {
        return this.locks.has(key);
    }
    clear() {
        this.locks.clear();
    }
}
exports.LockManager = LockManager;
//# sourceMappingURL=locks.js.map