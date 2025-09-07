import React from 'react';
import { View, Text } from 'react-native';
import { FancyLoader } from './FancyLoader';

export const PrefetchIndicator: React.FC<{ isVisible: boolean }> = ({ isVisible }) => {
  if (!isVisible) return null;

  return (
    <View className="absolute top-4 right-4 bg-blue-500 rounded-full px-3 py-2 flex-row items-center shadow-lg">
      <View style={{ transform: [{ scale: 0.5 }] }}>
        <FancyLoader type="wave" />
      </View>
      <Text className="text-white text-xs ml-2 font-medium">
        Loading details...
      </Text>
    </View>
  );
};
