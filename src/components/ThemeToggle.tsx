import React from 'react';
import { TouchableOpacity, Text } from 'react-native';
import { useTheme } from '../hooks/useTheme';

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <TouchableOpacity
      onPress={toggleTheme}
      className="bg-gray-200 dark:bg-gray-700 rounded-full p-2 mr-4"
    >
      <Text className="text-lg">
        {theme === 'light' ? '🌙' : '☀️'}
      </Text>
    </TouchableOpacity>
  );
};