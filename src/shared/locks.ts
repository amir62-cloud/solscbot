/**
 * LockManager - جلوگیری از خرید/فروش تکراری روی یک mint
 */
export class LockManager {
  private locks = new Set<string>();

  tryLock(key: string): boolean {
    if (this.locks.has(key)) return false;
    this.locks.add(key);
    return true;
  }

  unlock(key: string): void {
    this.locks.delete(key);
  }

  async withLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
    if (!this.tryLock(key)) {
      throw new Error(`Resource locked: ${key}`);
    }
    try {
      return await fn();
    } finally {
      this.unlock(key);
    }
  }

  isLocked(key: string): boolean {
    return this.locks.has(key);
  }

  clear(): void {
    this.locks.clear();
  }
}
