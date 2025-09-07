import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import SplashScreen from '../screens/SplashScreen';
import { TabNavigator } from './TabNavigator';
import { ProductScreen } from '../screens/ProductScreen';
import { ViewAllScreen } from '../screens/ViewAllScreen';
import { navigationRef } from '../utils/NavigationUtils';
import { useThemeContext } from '../context/ThemeContext';
import { ThemeProvider } from '../context/ThemeContext';
import { WatchlistProvider } from '../context/WatchlistContext';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
  },
});

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const { theme } = useThemeContext();
  
  return (
    <NavigationContainer 
      ref={navigationRef}
      theme={{
        dark: theme === 'dark',
        colors: {
          primary: '#3B82F6',
          background: theme === 'dark' ? '#111827' : '#F9FAFB',
          card: theme === 'dark' ? '#1F2937' : '#FFFFFF',
          text: theme === 'dark' ? '#F9FAFB' : '#1F2937',
          border: theme === 'dark' ? '#374151' : '#E5E7EB',
          notification: '#EF4444',
        },
        fonts: {
          regular: {
            fontFamily: 'System',
            fontWeight: '400',
          },
          medium: {
            fontFamily: 'System',
            fontWeight: '500',
          },
          bold: {
            fontFamily: 'System',
            fontWeight: '700',
          },
          heavy: {
            fontFamily: 'System',
            fontWeight: '800',
          },
        },
      }}
    >
      <Stack.Navigator 
        initialRouteName="SplashScreen" 
        screenOptions={{ 
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="SplashScreen" component={SplashScreen} />
        <Stack.Screen name="TabNavigator" component={TabNavigator} />
        <Stack.Screen 
          name="ProductScreen" 
          component={ProductScreen}
          options={{
            headerShown: true,
            title: 'Stock Details',
            headerStyle: {
              backgroundColor: theme === 'dark' ? '#1F2937' : '#FFFFFF',
            },
            headerTitleStyle: {
              color: theme === 'dark' ? '#F9FAFB' : '#1F2937',
            },
            headerTintColor: theme === 'dark' ? '#F9FAFB' : '#1F2937',
          }}
        />
        <Stack.Screen 
          name="ViewAllScreen" 
          component={ViewAllScreen}
          options={{
            headerShown: true,
            title: 'Stocks',
            headerStyle: {
              backgroundColor: theme === 'dark' ? '#1F2937' : '#FFFFFF',
            },
            headerTitleStyle: {
              color: theme === 'dark' ? '#F9FAFB' : '#1F2937',
            },
            headerTintColor: theme === 'dark' ? '#F9FAFB' : '#1F2937',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const Navigation = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <WatchlistProvider>
        <AppNavigator />
      </WatchlistProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default Navigation;
