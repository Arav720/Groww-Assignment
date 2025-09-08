import AsyncStorage from '@react-native-async-storage/async-storage';

// Storage keys
export const STORAGE_KEYS = {
  THEME: 'theme',
  WATCHLISTS: 'watchlists',
  RATE_LIMIT_DATA: 'rate_limit_data',
  USER_PREFERENCES: 'user_preferences',
} as const;

// Theme management
export const getTheme = async (): Promise<'light' | 'dark'> => {
  try {
    const theme = await AsyncStorage.getItem(STORAGE_KEYS.THEME);
    return (theme as 'light' | 'dark') || 'light';
  } catch (error) {
    console.error('Failed to get theme:', error);
    return 'light';
  }
};

export const setTheme = async (theme: 'light' | 'dark'): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch (error) {
    console.error('Failed to set theme:', error);
  }
};

// Generic storage helpers
export const getStorageItem = async <T>(key: string): Promise<T | null> => {
  try {
    const item = await AsyncStorage.getItem(key);
    if (!item) return null;
    
    const parsed = JSON.parse(item);
    return parsed;
  } catch (error) {
    console.error(`Failed to read storage item for key ${key}:`, error);
    // Clear corrupted data
    await AsyncStorage.removeItem(key);
    return null;
  }
};

export const setStorageItem = async <T>(key: string, value: T): Promise<void> => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Failed to save to storage:', error);
  }
};

export const removeStorageItem = async (key: string): Promise<void> => {
  try {
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.error('Failed to remove storage item:', error);
  }
};

export const clearStorage = async (): Promise<void> => {
  try {
    await AsyncStorage.clear();
  } catch (error) {
    console.error('Failed to clear storage:', error);
  }
};