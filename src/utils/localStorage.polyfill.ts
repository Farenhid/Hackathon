/**
 * localStorage Polyfill for Node.js
 * 
 * The game engine uses localStorage for persistence, but Node.js doesn't have it.
 * This polyfill provides a compatible in-memory implementation for testing.
 */

class LocalStoragePolyfill {
  private storage: Map<string, string>;

  constructor() {
    this.storage = new Map();
  }

  getItem(key: string): string | null {
    return this.storage.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.storage.set(key, value);
  }

  removeItem(key: string): void {
    this.storage.delete(key);
  }

  clear(): void {
    this.storage.clear();
  }

  get length(): number {
    return this.storage.size;
  }

  key(index: number): string | null {
    const keys = Array.from(this.storage.keys());
    return keys[index] ?? null;
  }
}

/**
 * Initialize the polyfill if we're in Node.js (not browser)
 */
export function initLocalStoragePolyfill(): void {
  // Check if we're in Node.js environment
  if (typeof window === 'undefined') {
    // Create a simple check without triggering localStorage access
    const globalObj = global as any;
    
    // Check if localStorage is already defined and working
    try {
      if (typeof localStorage !== 'undefined') {
        // localStorage exists (maybe from --localstorage-file flag)
        return;
      }
    } catch {
      // localStorage access throws error in Node.js - we need polyfill
    }
    
    // Install the polyfill
    globalObj.localStorage = new LocalStoragePolyfill();
  }
}

