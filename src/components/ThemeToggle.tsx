import React, { useState } from 'react';
import { TouchableOpacity, Text, View, Modal } from 'react-native';
import { useThemeContext } from '../context/ThemeContext';
import { FancyLoader } from './FancyLoader';

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useThemeContext();
  const [loading, setLoading] = useState(false);

  const handleToggle = async () => {
    setLoading(true);
    
    // Show loading for a moment, then toggle theme
    setTimeout(() => {
      toggleTheme();
      // Keep the loader visible briefly after theme change for smooth transition
      setTimeout(() => {
        setLoading(false);
      }, 400);
    }, 600);
  };

  return (
    <>
      <TouchableOpacity
        onPress={handleToggle}
        className="bg-gray-200 dark:bg-gray-700 rounded-full p-2 mr-4 flex-row items-center justify-center min-w-10 min-h-10"
        disabled={loading}
      >
        {loading ? (
          <View style={{ transform: [{ scale: 0.6 }] }}>
            <FancyLoader type="pulse" />
          </View>
        ) : (
          <Text className="text-lg">
            {theme === 'light' ? '🌙' : '☀️'}
          </Text>
        )}
      </TouchableOpacity>

      {/* Full Screen Loading Overlay */}
      <Modal
        visible={loading}
        transparent
        animationType="fade"
        statusBarTranslucent
      >
        <View className="flex-1 items-center justify-center">
          {/* Multiple layer blur effect */}
          <View className="absolute inset-0 bg-gray-900/40" />
          <View className="absolute inset-0 bg-white/20 dark:bg-black/40" />
          
          {/* Loading content with glassmorphism effect */}
          <View className="bg-white/95 dark:bg-gray-900/95 rounded-3xl p-8 items-center shadow-2xl border border-white/20 dark:border-gray-700/50 backdrop-blur">
            <View className="mb-2">
              <FancyLoader type="wave" />
            </View>
            <Text className="text-gray-800 dark:text-gray-200 font-semibold text-lg">
              {theme === 'light' ? 'Entering Dark Mode' : 'Entering Light Mode'}
            </Text>
            <Text className="text-gray-600 dark:text-gray-400 text-sm mt-1">
              Please wait...
            </Text>
          </View>
        </View>
      </Modal>
    </>
  );
};