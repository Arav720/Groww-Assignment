import React, { useState } from 'react';
import { TouchableOpacity, Text } from 'react-native';
import { useThemeContext } from '../context/ThemeContext';
import { FancyLoader } from './FancyLoader';

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useThemeContext();
  const [loading, setLoading] = useState(false);

  const handleToggle = async () => {
    setLoading(true);
    // Simulate a smooth transition
    setTimeout(() => {
      toggleTheme();
      setLoading(false);
    }, 700);
  };

  return (
    <TouchableOpacity
      onPress={handleToggle}
      className="bg-gray-200 dark:bg-gray-700 rounded-full p-2 mr-4 flex-row items-center justify-center"
      disabled={loading}
    >
      {loading ? (
        <FancyLoader size={24} />
      ) : (
        <Text className="text-lg">
          {theme === 'light' ? '🌙' : '☀️'}
        </Text>
      )}
    </TouchableOpacity>
  );
};