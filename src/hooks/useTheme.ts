import { useState, useCallback } from 'react';
import { getTheme, setTheme as saveTheme } from '../store/mmkv';

export const useTheme = () => {
  const [theme, setThemeState] = useState<'light' | 'dark'>(() => getTheme());

  const toggleTheme = useCallback(() => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setThemeState(newTheme);
    saveTheme(newTheme);
  }, [theme]);

  const setTheme = useCallback((newTheme: 'light' | 'dark') => {
    setThemeState(newTheme);
    saveTheme(newTheme);
  }, []);

  return {
    theme,
    toggleTheme,
    setTheme,
    isDark: theme === 'dark',
  };
};