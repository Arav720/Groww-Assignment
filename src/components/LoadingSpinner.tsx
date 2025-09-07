import React from 'react';
import { View, Text } from 'react-native';
import { FancyLoader } from './FancyLoader';

interface LoadingSpinnerProps {
  message?: string;
  type?: 'default' | 'pulse' | 'bounce' | 'wave';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  message = 'Loading...', 
  type = 'default' 
}) => {
  return (
    <View className="flex-1 justify-center items-center p-8">
      <FancyLoader type={type} />
      <Text className="text-gray-600 dark:text-gray-300 text-center mt-4">
        {message}
      </Text>
    </View>
  );
};