import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ExploreScreen } from '../screens/ExploreScreen';
import { WatchlistScreen } from '../screens/WatchlistScreen_simple';
import { ThemeToggle } from '../components/ThemeToggle';
import { useThemeContext } from '../context/ThemeContext';
import { Text } from 'react-native';

const Tab = createBottomTabNavigator();

const ExploreIcon = ({ color, size }: { color: string; size: number }) => (
  <Text style={{ color, fontSize: size }}>🔍</Text>
);

const WatchlistIcon = ({ color, size }: { color: string; size: number }) => (
  <Text style={{ color, fontSize: size }}>📋</Text>
);

const HeaderRight = () => <ThemeToggle />;

export const TabNavigator: React.FC = () => {
  const { isDark } = useThemeContext();
  
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: {
          backgroundColor: isDark ? '#1F2937' : 'white',
          borderTopWidth: 1,
          borderTopColor: isDark ? '#374151' : '#E5E7EB',
          paddingBottom: 8,
          paddingTop: 8,
          height: 80,
        },
        tabBarActiveTintColor: '#3B82F6',
        tabBarInactiveTintColor: isDark ? '#9CA3AF' : '#6B7280',
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginTop: 4,
        },
        headerStyle: {
          backgroundColor: isDark ? '#1F2937' : 'white',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 5,
        },
        headerTitleStyle: {
          fontSize: 20,
          fontWeight: 'bold',
          color: isDark ? '#F9FAFB' : '#1F2937',
        },
        headerRight: HeaderRight,
      }}
    >
      <Tab.Screen
        name="Explore"
        component={ExploreScreen}
        options={{
          title: 'Explore',
          tabBarIcon: ExploreIcon,
        }}
      />
      <Tab.Screen
        name="Watchlist"
        component={WatchlistScreen}
        options={{
          title: 'Watchlist',
          tabBarIcon: WatchlistIcon,
        }}
      />
    </Tab.Navigator>
  );
};