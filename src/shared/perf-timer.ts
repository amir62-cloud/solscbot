import { performance } from 'node:perf_hooks';

/**
 * PerfTimer - ابزار اندازه‌گیری کارایی (برچسب‌دار)
 */
export class PerfTimer {
  constructor(private readonly label: string) {}

  start(): number {
    return performance.now();
  }

  end(t0: number, extra?: Record<string, unknown>): number {
    const ms = performance.now() - t0;
    
    // فقط موارد کند را گزارش کنید (sampling)
    if (ms > 50) {
      console.warn(`⚠️ Slow path ${this.label}: ${ms.toFixed(1)}ms`, extra ?? {});
    }
    
    return ms;
  }

  measure<T>(fn: () => T, extra?: Record<string, unknown>): T {
    const t0 = this.start();
    try {
      const result = fn();
      this.end(t0, extra);
      return result;
    } catch (error) {
      this.end(t0, { ...extra, error: error instanceof Error ? error.message : String(error) });
      throw error;
    }
  }

  async measureAsync<T>(fn: () => Promise<T>, extra?: Record<string, unknown>): Promise<T> {
    const t0 = this.start();
    try {
      const result = await fn();
      this.end(t0, extra);
      return result;
    } catch (error) {
      this.end(t0, { ...extra, error: error instanceof Error ? error.message : String(error) });
      throw error;
    }
  }
}
