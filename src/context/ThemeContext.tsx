import React, { createContext, useContext, useEffect, useState } from 'react';
import { StatusBar } from 'react-native';
import { useColorScheme } from 'nativewind';
import { getTheme, setTheme as saveTheme } from '../store/mmkv';

interface ThemeContextType {
  theme: 'light' | 'dark';
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useThemeContext = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeContext must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<'light' | 'dark'>('light');
  const { setColorScheme } = useColorScheme();

  // Load theme on mount
  useEffect(() => {
    const loadTheme = async () => {
      const savedTheme = await getTheme();
      setThemeState(savedTheme);
      setColorScheme(savedTheme);
    };
    loadTheme();
  }, [setColorScheme]);

  const toggleTheme = async () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setThemeState(newTheme);
    await saveTheme(newTheme);
  };

  const setTheme = async (newTheme: 'light' | 'dark') => {
    setThemeState(newTheme);
    await saveTheme(newTheme);
    setColorScheme(newTheme);
  };

  const isDark = theme === 'dark';

  useEffect(() => {
    // Apply theme to NativeWind - this is crucial for dark mode to work
    setColorScheme(theme);
    
    // Set status bar style based on theme
    StatusBar.setBarStyle(
      isDark ? 'light-content' : 'dark-content',
      true
    );
    
    // Set status bar background for Android
    if (StatusBar.setBackgroundColor) {
      StatusBar.setBackgroundColor(
        isDark ? '#111827' : '#FFFFFF',
        true
      );
    }
  }, [isDark, theme, setColorScheme]);

  const contextValue: ThemeContextType = {
    theme,
    isDark,
    toggleTheme,
    setTheme,
  };

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};
