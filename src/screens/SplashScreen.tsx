import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  withSequence,
  withDelay,
  interpolate,
  runOnJS,
  Easing
} from 'react-native-reanimated';
import { resetAndNavigate } from '../utils/NavigationUtils';
import { useThemeContext } from '../context/ThemeContext';

const SplashScreen = () => {
  const { isDark } = useThemeContext();
  
  // Main opacity for overall fade in
  const opacity = useSharedValue(0);
  
  // Animation values for each dot
  const dot1Jump = useSharedValue(0);
  const dot2Jump = useSharedValue(0);
  const dot3Jump = useSharedValue(0);
  const dot4Jump = useSharedValue(0);
  
  // Graph transformation values
  const dot1Height = useSharedValue(1);
  const dot2Height = useSharedValue(1);
  const dot3Height = useSharedValue(1);
  const dot4Height = useSharedValue(1);

  useEffect(() => {
    // Initial fade in
    opacity.value = withTiming(1, { duration: 800 });

    // Phase 1: Jumping dots animation (staggered)
    setTimeout(() => {
      // Dot 1 jumps higher
      dot1Jump.value = withSequence(
        withTiming(-35, { duration: 300, easing: Easing.out(Easing.cubic) }),
        withTiming(0, { duration: 300, easing: Easing.in(Easing.cubic) })
      );
    }, 500);

    setTimeout(() => {
      // Dot 2 jumps higher
      dot2Jump.value = withSequence(
        withTiming(-40, { duration: 300, easing: Easing.out(Easing.cubic) }),
        withTiming(0, { duration: 300, easing: Easing.in(Easing.cubic) })
      );
    }, 700);

    setTimeout(() => {
      // Dot 3 jumps higher
      dot3Jump.value = withSequence(
        withTiming(-45, { duration: 300, easing: Easing.out(Easing.cubic) }),
        withTiming(0, { duration: 300, easing: Easing.in(Easing.cubic) })
      );
    }, 900);

    setTimeout(() => {
      // Dot 4 jumps highest
      dot4Jump.value = withSequence(
        withTiming(-50, { duration: 300, easing: Easing.out(Easing.cubic) }),
        withTiming(0, { duration: 300, easing: Easing.in(Easing.cubic) })
      );
    }, 1100);

    // Phase 2: Transform to graph (after jumping is done)
    setTimeout(() => {
      // Transform dots into increasing bar heights with more stretch
      dot1Height.value = withTiming(1.2, { duration: 800, easing: Easing.out(Easing.cubic) });
      dot2Height.value = withTiming(2, { duration: 800, easing: Easing.out(Easing.cubic) });
      dot3Height.value = withTiming(3, { duration: 800, easing: Easing.out(Easing.cubic) });
      dot4Height.value = withTiming(4.2, { duration: 800, easing: Easing.out(Easing.cubic) });
    }, 1600);

    // Navigate after all animations
    const timer = setTimeout(() => {
      runOnJS(resetAndNavigate)('TabNavigator');
    }, 4000);

    return () => clearTimeout(timer);
  }, [opacity, dot1Jump, dot2Jump, dot3Jump, dot4Jump, dot1Height, dot2Height, dot3Height, dot4Height]);

  // Animated styles
  const mainStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  // Animated styles for dots
  const dot1Style = useAnimatedStyle(() => ({
    transform: [
      { translateY: dot1Jump.value },
      { scaleY: dot1Height.value },
      { scaleX: interpolate(dot1Height.value, [1, 4.2], [1, 1.4]) }
    ],
    transformOrigin: 'bottom',
  }));

  const dot2Style = useAnimatedStyle(() => ({
    transform: [
      { translateY: dot2Jump.value },
      { scaleY: dot2Height.value },
      { scaleX: interpolate(dot2Height.value, [1, 4.2], [1, 1.4]) }
    ],
    transformOrigin: 'bottom',
  }));

  const dot3Style = useAnimatedStyle(() => ({
    transform: [
      { translateY: dot3Jump.value },
      { scaleY: dot3Height.value },
      { scaleX: interpolate(dot3Height.value, [1, 4.2], [1, 1.4]) }
    ],
    transformOrigin: 'bottom',
  }));

  const dot4Style = useAnimatedStyle(() => ({
    transform: [
      { translateY: dot4Jump.value },
      { scaleY: dot4Height.value },
      { scaleX: interpolate(dot4Height.value, [1, 4.2], [1, 1.4]) }
    ],
    transformOrigin: 'bottom',
  }));

  return (
    <View className={`flex-1 items-center justify-center ${isDark ? 'bg-gray-900' : 'bg-white'}`}>
      {/* Subtle background gradient */}
      <View className="absolute inset-0 bg-gradient-to-br from-blue-50/30 to-purple-50/30 dark:from-blue-900/10 dark:to-purple-900/10" />
      
      <Animated.View style={mainStyle} className="items-center">
        {/* Logo */}
        <View className="items-center mb-12">
          <View className={`w-16 h-16 rounded-2xl ${isDark ? 'bg-blue-600' : 'bg-blue-500'} items-center justify-center mb-4 shadow-lg`}>
            <Text className="text-2xl">📈</Text>
          </View>
          <Text className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'} mb-1`}>
            StockTracker
          </Text>
          <Text className={`text-base ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
            Your Market Companion
          </Text>
        </View>

        {/* Animated Dots/Bars Container */}
        <View className="flex-row items-end justify-center space-x-8 h-24 mb-8">
          {/* Dot 1 - Blue */}
          <Animated.View 
            style={dot1Style}
            className={`w-6 h-6 rounded-full ${isDark ? 'bg-blue-500' : 'bg-blue-600'} shadow-lg`}
          />
          
          {/* Dot 2 - Purple */}
          <Animated.View 
            style={dot2Style}
            className={`w-6 h-6 rounded-full ${isDark ? 'bg-purple-500' : 'bg-purple-600'} shadow-lg`}
          />
          
          {/* Dot 3 - Green */}
          <Animated.View 
            style={dot3Style}
            className={`w-6 h-6 rounded-full ${isDark ? 'bg-green-500' : 'bg-green-600'} shadow-lg`}
          />
          
          {/* Dot 4 - Pink */}
          <Animated.View 
            style={dot4Style}
            className={`w-6 h-6 rounded-full ${isDark ? 'bg-pink-500' : 'bg-pink-600'} shadow-lg`}
          />
        </View>

        {/* Loading text */}
        <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'} animate-pulse`}>
          Loading market data...
        </Text>
      </Animated.View>
    </View>
  );
};

export default SplashScreen;
