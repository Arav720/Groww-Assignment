import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';

interface FancyLoaderProps {
  size?: number;
  type?: 'default' | 'pulse' | 'bounce' | 'wave';
}

// A beautiful animated loader with multiple styles
export const FancyLoader: React.FC<FancyLoaderProps> = ({ size = 48, type = 'default' }) => {
  const rotate = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (type === 'default') {
      // Spinning gradient ring
      Animated.loop(
        Animated.timing(rotate, {
          toValue: 1,
          duration: 1200,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
    } else if (type === 'pulse') {
      // Pulsing circle
      Animated.loop(
        Animated.sequence([
          Animated.timing(scale, {
            toValue: 1.3,
            duration: 600,
            easing: Easing.bezier(0.25, 0.46, 0.45, 0.94),
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1,
            duration: 600,
            easing: Easing.bezier(0.25, 0.46, 0.45, 0.94),
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else if (type === 'bounce') {
      // Bouncing dots
      Animated.loop(
        Animated.sequence([
          Animated.timing(scale, {
            toValue: 1.5,
            duration: 400,
            easing: Easing.out(Easing.back(2)),
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1,
            duration: 400,
            easing: Easing.in(Easing.back(2)),
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else if (type === 'wave') {
      // Fading wave
      Animated.loop(
        Animated.sequence([
          Animated.timing(opacity, {
            toValue: 0.3,
            duration: 800,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 1,
            duration: 800,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [rotate, scale, opacity, type]);

  const spin = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  if (type === 'pulse') {
    return (
      <View style={{ alignItems: 'center', justifyContent: 'center', height: size, width: size }}>
        <Animated.View
          className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"
          style={{
            width: size * 0.8,
            height: size * 0.8,
            transform: [{ scale }],
            backgroundColor: '#3B82F6',
          }}
        />
        <Animated.View
          className="absolute bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full"
          style={{
            width: size * 0.4,
            height: size * 0.4,
            transform: [{ scale: scale.interpolate({ inputRange: [1, 1.3], outputRange: [1.5, 1] }) }],
            backgroundColor: '#06B6D4',
          }}
        />
      </View>
    );
  }

  if (type === 'bounce') {
    return (
      <View style={{ alignItems: 'center', justifyContent: 'center', height: size, width: size * 1.5 }} className="flex-row">
        {[0, 1, 2].map((i) => (
          <Animated.View
            key={i}
            className="rounded-full mx-1"
            style={{
              width: size * 0.25,
              height: size * 0.25,
              backgroundColor: ['#3B82F6', '#6366F1', '#06B6D4'][i],
              transform: [
                {
                  scale: scale.interpolate({
                    inputRange: [1, 1.5],
                    outputRange: [1, 1.5],
                  }),
                },
              ],
            }}
          />
        ))}
      </View>
    );
  }

  if (type === 'wave') {
    return (
      <View style={{ alignItems: 'center', justifyContent: 'center', height: size, width: size }}>
        {[0, 1, 2].map((i) => (
          <Animated.View
            key={i}
            className="absolute rounded-full border-4"
            style={{
              width: size * (0.3 + i * 0.3),
              height: size * (0.3 + i * 0.3),
              borderColor: ['#3B82F6', '#6366F1', '#06B6D4'][i],
              borderWidth: 2,
              opacity: opacity.interpolate({
                inputRange: [0.3, 1],
                outputRange: [i === 0 ? 0.8 : i === 1 ? 0.6 : 0.4, i === 0 ? 0.2 : i === 1 ? 0.15 : 0.1],
              }),
            }}
          />
        ))}
      </View>
    );
  }

  // Default spinning gradient ring
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', height: size, width: size }}>
      <Animated.View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: size * 0.08,
          borderColor: 'transparent',
          borderTopColor: '#3B82F6',
          borderRightColor: '#6366F1',
          borderBottomColor: '#06B6D4',
          borderLeftColor: '#8B5CF6',
          transform: [{ rotate: spin }],
        }}
      />
      <View
        className="absolute bg-white dark:bg-gray-900 rounded-full"
        style={{
          width: size * 0.6,
          height: size * 0.6,
        }}
      />
    </View>
  );
};
