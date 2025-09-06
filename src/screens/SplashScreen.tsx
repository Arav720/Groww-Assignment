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
      resetAndNavigate('HomeScreen');
    }, 3000);

    return () => clearTimeout(timer);
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <View className="flex-1 items-center justify-center bg-blue-500">
      <Animated.View style={animatedStyle}>
        <Text className="text-3xl font-bold text-white">Welcome to My App</Text>
      </Animated.View>
    </View>
  );
};

export default SplashScreen;
