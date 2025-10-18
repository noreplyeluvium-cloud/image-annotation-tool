import { TestBed } from '@angular/core/testing';
import { StorageService } from './storage.service';

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [StorageService]
    });
    service = TestBed.inject(StorageService);
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getItem', () => {
    it('should get an item from localStorage', () => {
      localStorage.setItem('testKey', 'testValue');
      const result = service.getItem('testKey');
      expect(result).toBe('testValue');
    });

    it('should return null for non-existent key', () => {
      const result = service.getItem('nonExistent');
      expect(result).toBeNull();
    });
  });

  describe('setItem', () => {
    it('should set an item in localStorage', () => {
      const success = service.setItem('testKey', 'testValue');
      expect(success).toBeTrue();
      expect(localStorage.getItem('testKey')).toBe('testValue');
    });
  });

  describe('removeItem', () => {
    it('should remove an item from localStorage', () => {
      localStorage.setItem('testKey', 'testValue');
      service.removeItem('testKey');
      expect(localStorage.getItem('testKey')).toBeNull();
    });
  });

  describe('getObject', () => {
    it('should get and parse JSON object', () => {
      const testObj = { name: 'test', value: 123 };
      localStorage.setItem('testKey', JSON.stringify(testObj));

      const result = service.getObject('testKey', {});
      expect(result).toEqual(testObj);
    });

    it('should return fallback for non-existent key', () => {
      const fallback = { default: true };
      const result = service.getObject('nonExistent', fallback);
      expect(result).toEqual(fallback);
    });

    it('should return fallback and clear corrupted data', () => {
      localStorage.setItem('testKey', 'invalid json {');
      const fallback = { default: true };

      const result = service.getObject('testKey', fallback);
      expect(result).toEqual(fallback);
      expect(localStorage.getItem('testKey')).toBeNull();
    });
  });

  describe('setObject', () => {
    it('should set JSON object in localStorage', () => {
      const testObj = { name: 'test', value: 123 };
      const success = service.setObject('testKey', testObj);

      expect(success).toBeTrue();
      expect(JSON.parse(localStorage.getItem('testKey')!)).toEqual(testObj);
    });
  });

  describe('clear', () => {
    it('should clear all localStorage', () => {
      localStorage.setItem('key1', 'value1');
      localStorage.setItem('key2', 'value2');

      service.clear();

      expect(localStorage.length).toBe(0);
    });
  });

  describe('isAvailable', () => {
    it('should return true when localStorage is available', () => {
      expect(service.isAvailable()).toBeTrue();
    });
  });

  describe('getStorageSize', () => {
    it('should calculate storage size', () => {
      localStorage.setItem('key1', 'value1');
      localStorage.setItem('key2', 'value2');

      const size = service.getStorageSize();
      expect(size).toBeGreaterThan(0);
    });
  });

  describe('getStorageSizeFormatted', () => {
    it('should return formatted storage size', () => {
      localStorage.setItem('test', 'data');
      const formatted = service.getStorageSizeFormatted();

      expect(formatted).toMatch(/\d+(\.\d+)?\s(B|KB|MB)/);
    });
  });
});
