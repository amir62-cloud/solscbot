/**
 * Coalescer - ادغام رویدادهای پرتکرار (به‌خصوص قیمت)
 */
export class Coalescer<T> {
  private timers = new Map<string, NodeJS.Timeout>();
  private last = new Map<string, T>();

  constructor(
    private readonly delayMs: number, 
    private readonly onEmit: (key: string, payload: T) => void
  ) {}

  push(key: string, payload: T): void {
    this.last.set(key, payload);
    
    const existingTimer = this.timers.get(key);
    if (existingTimer) {
      clearTimeout(existingTimer);
    }

    const timer = setTimeout(() => {
      const p = this.last.get(key)!;
      this.last.delete(key);
      this.timers.delete(key);
      this.onEmit(key, p);
    }, this.delayMs);

    this.timers.set(key, timer);
  }

  clear(key?: string): void {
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

  hasPending(key: string): boolean {
    return this.timers.has(key);
  }

  getPendingCount(): number {
    return this.timers.size;
  }
}
