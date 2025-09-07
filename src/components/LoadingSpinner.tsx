import React from 'react';
import { View, ActivityIndicator, Text } from 'react-native';

interface LoadingSpinnerProps {
  message?: string;
  size?: 'small' | 'large';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  message = 'Loading...', 
  size = 'large' 
}) => {
  return (
    <View className="flex-1 justify-center items-center p-8">
      <ActivityIndicator 
        size={size} 
        color="#3B82F6" 
        className="mb-4"
      />
      <Text className="text-gray-600 dark:text-gray-300 text-center">
        {message}
      </Text>
    </View>
  );
};