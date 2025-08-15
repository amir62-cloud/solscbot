"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Coalescer = void 0;
/**
 * Coalescer - ادغام رویدادهای پرتکرار (به‌خصوص قیمت)
 */
class Coalescer {
    constructor(delayMs, onEmit) {
        this.delayMs = delayMs;
        this.onEmit = onEmit;
        this.timers = new Map();
        this.last = new Map();
    }
    push(key, payload) {
        this.last.set(key, payload);
        const existingTimer = this.timers.get(key);
        if (existingTimer) {
            clearTimeout(existingTimer);
        }
        const timer = setTimeout(() => {
            const p = this.last.get(key);
            this.last.delete(key);
            this.timers.delete(key);
            this.onEmit(key, p);
        }, this.delayMs);
        this.timers.set(key, timer);
    }
    clear(key) {
        if (!key) {
            // Clear all
            for (const timer of this.timers.values()) {
                clearTimeout(timer);
            }
            this.timers.clear();
            this.last.clear();
            return;
        }
        // Clear specific key
        const timer = this.timers.get(key);
        if (timer) {
            clearTimeout(timer);
        }
        this.timers.delete(key);
        this.last.delete(key);
    }
    hasPending(key) {
        return this.timers.has(key);
    }
    getPendingCount() {
        return this.timers.size;
    }
}
exports.Coalescer = Coalescer;
//# sourceMappingURL=coalescer.js.map