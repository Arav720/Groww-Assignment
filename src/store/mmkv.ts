import { MMKV } from 'react-native-mmkv';

export const storage = new MMKV();

// Storage keys
export const STORAGE_KEYS = {
  THEME: 'theme',
  WATCHLISTS: 'watchlists',
  RATE_LIMIT_DATA: 'rate_limit_data',
  USER_PREFERENCES: 'user_preferences',
} as const;

// Theme management
export const getTheme = (): 'light' | 'dark' => {
  return storage.getString(STORAGE_KEYS.THEME) as 'light' | 'dark' || 'light';
};

export const setTheme = (theme: 'light' | 'dark') => {
  storage.set(STORAGE_KEYS.THEME, theme);
};

// Generic storage helpers
export const getStorageItem = <T>(key: string): T | null => {
  try {
    const item = storage.getString(key);
    if (!item) return null;
    
    const parsed = JSON.parse(item);
    return parsed;
  } catch (error) {
    console.error(`Failed to read storage item for key ${key}:`, error);
    // Clear corrupted data
    storage.delete(key);
    return null;
  }
};

export const setStorageItem = <T>(key: string, value: T): void => {
  try {
    storage.set(key, JSON.stringify(value));
  } catch (error) {
    console.error('Failed to save to storage:', error);
  }
};

export const removeStorageItem = (key: string): void => {
  storage.delete(key);
};

export const clearStorage = (): void => {
  storage.clearAll();
};