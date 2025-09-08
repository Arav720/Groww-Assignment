import { useState, useCallback, useEffect } from 'react';
import { getTheme, setTheme as saveTheme } from '../store/mmkv';

export const useTheme = () => {
  const [theme, setThemeState] = useState<'light' | 'dark'>('light');

  // Load theme on mount
  useEffect(() => {
    const loadTheme = async () => {
      const savedTheme = await getTheme();
      setThemeState(savedTheme);
    };
    loadTheme();
  }, []);

  const toggleTheme = useCallback(async () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setThemeState(newTheme);
    await saveTheme(newTheme);
  }, [theme]);

  const setTheme = useCallback(async (newTheme: 'light' | 'dark') => {
    setThemeState(newTheme);
    await saveTheme(newTheme);
  }, []);

  return {
    theme,
    toggleTheme,
    setTheme,
    isDark: theme === 'dark',
  };
};