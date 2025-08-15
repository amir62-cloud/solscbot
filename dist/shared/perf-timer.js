"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PerfTimer = void 0;
const node_perf_hooks_1 = require("node:perf_hooks");
/**
 * PerfTimer - ابزار اندازه‌گیری کارایی (برچسب‌دار)
 */
class PerfTimer {
    constructor(label) {
        this.label = label;
    }
    start() {
        return node_perf_hooks_1.performance.now();
    }
    end(t0, extra) {
        const ms = node_perf_hooks_1.performance.now() - t0;
        // فقط موارد کند را گزارش کنید (sampling)
        if (ms > 50) {
            console.warn(`⚠️ Slow path ${this.label}: ${ms.toFixed(1)}ms`, extra ?? {});
        }
        return ms;
    }
    measure(fn, extra) {
        const t0 = this.start();
        try {
            const result = fn();
            this.end(t0, extra);
            return result;
        }
        catch (error) {
            this.end(t0, { ...extra, error: error instanceof Error ? error.message : String(error) });
            throw error;
        }
    }
    async measureAsync(fn, extra) {
        const t0 = this.start();
        try {
            const result = await fn();
            this.end(t0, extra);
            return result;
        }
        catch (error) {
            this.end(t0, { ...extra, error: error instanceof Error ? error.message : String(error) });
            throw error;
        }
    }
}
exports.PerfTimer = PerfTimer;
//# sourceMappingURL=perf-timer.js.map