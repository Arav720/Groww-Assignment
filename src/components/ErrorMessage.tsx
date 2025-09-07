import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
  isRateLimit?: boolean;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ 
  message, 
  onRetry, 
  isRateLimit 
}) => {
  return (
    <View className="flex-1 justify-center items-center p-8">
      <View className="bg-red-50 dark:bg-red-900/20 rounded-xl p-6 border border-red-200 dark:border-red-800">
        <Text className="text-red-600 dark:text-red-400 text-lg font-semibold text-center mb-2">
          {isRateLimit ? 'Rate Limit Exceeded' : 'Error'}
        </Text>
        
        <Text className="text-red-600 dark:text-red-400 text-center mb-4">
          {message}
        </Text>
        
        {isRateLimit && (
          <Text className="text-red-500 dark:text-red-400 text-sm text-center mb-4">
            Please wait before making more requests. Consider upgrading to a premium plan for higher limits.
          </Text>
        )}
        
        {onRetry && !isRateLimit && (
          <TouchableOpacity
            onPress={onRetry}
            className="bg-red-600 rounded-lg py-3 px-6 active:bg-red-700"
          >
            <Text className="text-white font-semibold text-center">
              Try Again
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};