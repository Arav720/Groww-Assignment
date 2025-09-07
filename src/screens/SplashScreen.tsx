import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { resetAndNavigate } from '../utils/NavigationUtils';

const SplashScreen = () => {
  const opacity = useSharedValue(0);

  useEffect(() => {
    // Fade in animation
    opacity.value = withTiming(1, { duration: 1000 });

    // Navigate to HomeScreen after 3 seconds
    const timer = setTimeout(() => {
      resetAndNavigate('TabNavigator');
    }, 3000);

    return () => clearTimeout(timer);
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <View className="flex-1 items-center justify-center bg-gradient-to-br from-blue-600 to-purple-700">
      <Animated.View style={animatedStyle}>
        <View className="items-center">
          <Text className="text-6xl mb-4">📈</Text>
          <Text className="text-4xl font-bold text-white mb-2">StockTracker</Text>
          <Text className="text-lg text-blue-100">Your Market Companion</Text>
        </View>
      </Animated.View>
    </View>
  );
};

export default SplashScreen;
