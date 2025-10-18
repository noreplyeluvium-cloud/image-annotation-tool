import { Injectable } from '@angular/core';

/**
 * Centralized localStorage service with error handling
 * Prevents app crashes from corrupted or quota-exceeded storage
 */
@Injectable({
  providedIn: 'root'
})
export class StorageService {

  constructor() { }

  /**
   * Safely get an item from localStorage
   * @param key Storage key
   * @returns The stored value or null if not found/error
   */
  getItem(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.error(`Failed to get item '${key}' from localStorage`, error);
      return null;
    }
  }

  /**
   * Safely set an item in localStorage
   * @param key Storage key
   * @param value Value to store
   * @returns true if successful, false otherwise
   */
  setItem(key: string, value: string): boolean {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (error) {
      console.error(`Failed to set item '${key}' in localStorage`, error);

      if (error instanceof DOMException && error.name === 'QuotaExceededError') {
        console.warn('localStorage quota exceeded. Consider clearing old data.');
      }

      return false;
    }
  }

  /**
   * Safely remove an item from localStorage
   * @param key Storage key
   */
  removeItem(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Failed to remove item '${key}' from localStorage`, error);
    }
  }

  /**
   * Safely clear all localStorage
   */
  clear(): void {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Failed to clear localStorage', error);
    }
  }

  /**
   * Safely get and parse JSON from localStorage
   * @param key Storage key
   * @param fallback Fallback value if parsing fails
   * @returns Parsed object or fallback
   */
  getObject<T>(key: string, fallback: T): T {
    const item = this.getItem(key);

    if (!item) {
      return fallback;
    }

    try {
      return JSON.parse(item) as T;
    } catch (error) {
      console.error(`Failed to parse JSON for key '${key}'. Clearing corrupted data.`, error);
      this.removeItem(key);
      return fallback;
    }
  }

  /**
   * Safely set an object as JSON in localStorage
   * @param key Storage key
   * @param value Object to store
   * @returns true if successful, false otherwise
   */
  setObject<T>(key: string, value: T): boolean {
    try {
      const jsonString = JSON.stringify(value);
      return this.setItem(key, jsonString);
    } catch (error) {
      console.error(`Failed to stringify object for key '${key}'`, error);
      return false;
    }
  }

  /**
   * Check if localStorage is available
   * @returns true if available, false otherwise
   */
  isAvailable(): boolean {
    try {
      const testKey = '__localStorage_test__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch (error) {
      console.warn('localStorage is not available', error);
      return false;
    }
  }

  /**
   * Get the current storage size (approximate)
   * @returns Size in bytes (approximate)
   */
  getStorageSize(): number {
    let total = 0;

    try {
      for (const key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          const item = localStorage.getItem(key);
          total += key.length + (item?.length || 0);
        }
      }
    } catch (error) {
      console.error('Failed to calculate storage size', error);
    }

    return total;
  }

  /**
   * Get storage size in human-readable format
   * @returns Size string (e.g., "1.2 KB")
   */
  getStorageSizeFormatted(): string {
    const bytes = this.getStorageSize();

    if (bytes < 1024) {
      return `${bytes} B`;
    } else if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(2)} KB`;
    } else {
      return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }
  }
}
