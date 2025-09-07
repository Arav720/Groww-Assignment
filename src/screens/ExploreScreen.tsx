import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { StockCard } from '../components/StockCard';
import { getTopGainersLosers } from '../services/apiClient';
import { StockItem } from '../types/api';
import { navigate } from '../utils/NavigationUtils';

type TabType = 'gainers' | 'losers';

export const ExploreScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('gainers');

  const {
    data: stockData,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['stocks'],
    queryFn: getTopGainersLosers,
    staleTime: 30 * 60 * 1000, // 30 minutes
    gcTime: 4 * 60 * 60 * 1000, // 4 hours (changed from cacheTime)
    retry: 3,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
  }) as { data: any | undefined; isLoading: boolean; isError: boolean; error: any; refetch: () => void; isRefetching: boolean };

  const handleRefresh = () => {
    refetch();
  };

  const renderHeader = () => (
    <View className="px-4 pt-4 pb-2">
      <Text className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
        Market Overview
      </Text>
      
      {/* Tab Switcher */}
      <View className="flex-row bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
        <TouchableOpacity
          className={`flex-1 py-2 px-4 rounded-md ${
            activeTab === 'gainers'
              ? 'bg-blue-500'
              : 'bg-transparent'
          }`}
          onPress={() => setActiveTab('gainers')}
        >
          <Text
            className={`text-center font-medium ${
              activeTab === 'gainers'
                ? 'text-white'
                : 'text-gray-600 dark:text-gray-300'
            }`}
          >
            Top Gainers
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          className={`flex-1 py-2 px-4 rounded-md ${
            activeTab === 'losers'
              ? 'bg-red-500'
              : 'bg-transparent'
          }`}
          onPress={() => setActiveTab('losers')}
        >
          <Text
            className={`text-center font-medium ${
              activeTab === 'losers'
                ? 'text-white'
                : 'text-gray-600 dark:text-gray-300'
            }`}
          >
            Top Losers
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderContent = () => {
    if (isLoading) {
      return (
        <View className="flex-1 justify-center items-center py-8">
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text className="text-gray-600 dark:text-gray-400 mt-2">
            Loading market data...
          </Text>
        </View>
      );
    }

    if (isError) {
      return (
        <View className="flex-1 justify-center items-center py-8 px-4">
          <Text className="text-red-500 text-center mb-4">
            {error instanceof Error ? error.message : 'Failed to load market data'}
          </Text>
          <TouchableOpacity
            className="bg-blue-500 px-6 py-2 rounded-lg"
            onPress={handleRefresh}
          >
            <Text className="text-white font-medium">Try Again</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (!stockData || (!stockData.top_gainers?.length && !stockData.top_losers?.length)) {
      return (
        <View className="flex-1 justify-center items-center py-8 px-4">
          <Text className="text-gray-600 dark:text-gray-400 text-center">
            No market data available at the moment
          </Text>
        </View>
      );
    }

    const currentData = activeTab === 'gainers' ? stockData.top_gainers : stockData.top_losers;
    const displayData = currentData?.slice(0, 10) || [];

    return (
      <View className="px-4 pb-4">
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-lg font-semibold text-gray-900 dark:text-white">
            {activeTab === 'gainers' ? 'Top Gainers' : 'Top Losers'}
          </Text>
          {displayData.length > 0 && (
            <TouchableOpacity
              onPress={() => navigate('ViewAllScreen', { 
                type: activeTab, 
                title: activeTab === 'gainers' ? 'Top Gainers' : 'Top Losers' 
              })}
            >
              <Text className="text-blue-500 font-medium">View All</Text>
            </TouchableOpacity>
          )}
        </View>

        <View className="space-y-3">
          {displayData.map((stock: StockItem, index: number) => (
            <StockCard key={`${stock.ticker}-${index}`} stock={stock} />
          ))}
        </View>

        {displayData.length === 0 && (
          <View className="py-8">
            <Text className="text-center text-gray-600 dark:text-gray-400">
              No {activeTab} data available
            </Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <ScrollView
      className="flex-1 bg-white dark:bg-gray-900"
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={handleRefresh}
          colors={['#3B82F6']}
          tintColor="#3B82F6"
        />
      }
    >
      {renderHeader()}
      {renderContent()}
    </ScrollView>
  );
};
