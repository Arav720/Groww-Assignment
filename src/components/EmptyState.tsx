import React from 'react';
import { View, Text } from 'react-native';

interface EmptyStateProps {
  title: string;
  message: string;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, message, icon }) => {
  return (
    <View className="flex-1 justify-center items-center p-8">
      {icon && (
        <View className="mb-4">
          {icon}
        </View>
      )}
      
      <Text className="text-xl font-bold text-gray-900 dark:text-white text-center mb-2">
        {title}
      </Text>
      
      <Text className="text-gray-600 dark:text-gray-300 text-center">
        {message}
      </Text>
    </View>
  );
};