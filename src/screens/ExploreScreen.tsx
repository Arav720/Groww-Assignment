import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Alert,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { StockCard } from '../components/StockCard';
import { FancyLoader } from '../components/FancyLoader';
import { WatchlistDropdown } from '../components/WatchlistDropdown';
import { getTopGainersLosers } from '../services/apiClient';
import { CACHE_KEYS } from '../constants/api';
import { StockItem } from '../types/api';
import { navigate } from '../utils/NavigationUtils';
import { useStockPreloader } from '../hooks/useStockPreloader';
import { testApiDirect } from '../utils/apiTestDirect';

// Utility function to sanitize stock data
const sanitizeStockData = (stock: StockItem): StockItem => ({
  ...stock,
  change_percentage: sanitizeNumericValue(stock.change_percentage),
  price: sanitizeNumericValue(stock.price),
  change_amount: sanitizeNumericValue(stock.change_amount),
  volume: stock.volume || '0',
});

const sanitizeNumericValue = (value: string | number | undefined): string => {
  if (!value) return '0';
  if (typeof value === 'number') return value.toString();
  // Remove any non-numeric characters except minus and decimal point
  const sanitized = value.toString().replace(/[^\d.-]/g, '');
  if (sanitized === '' || isNaN(parseFloat(sanitized))) return '0';
  return sanitized;
};

export const ExploreScreen: React.FC = () => {
  const [watchlistModalVisible, setWatchlistModalVisible] = useState(false);
  const [selectedStock, setSelectedStock] = useState<StockItem | null>(null);
  const [search, setSearch] = useState('');

  const {
    data: stockData,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: [CACHE_KEYS.TOP_GAINERS_LOSERS], // Use consistent cache key
    queryFn: getTopGainersLosers,
    // Optimized caching - longer cache to reduce API calls
    staleTime: 10 * 60 * 1000, // 10 minutes cache - reduce API calls
    gcTime: 30 * 60 * 1000, // Keep in cache for 30 minutes
    retry: (failureCount, err: any) => {
      // Don't retry rate limit errors
      if (err?.isRateLimit) return false;
      return failureCount < 2; // Reduced retry attempts
    },
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
  }) as { data: any | undefined; isLoading: boolean; isError: boolean; error: any; refetch: () => void; isRefetching: boolean };

  // Prepare combined stock list for prefetching (prioritize top gainers first)
  const allStocks = useMemo(() => {
    if (!stockData) return [];
    const gainers = (stockData.top_gainers || []).map(sanitizeStockData);
    const losers = (stockData.top_losers || []).map(sanitizeStockData);
    return [...gainers, ...losers];
  }, [stockData]);

  // Get top 4 gainers and losers for display
  const topGainers = useMemo(() => 
    (stockData?.top_gainers?.slice(0, 4) || []).map(sanitizeStockData), 
    [stockData]
  );
  const topLosers = useMemo(() => 
    (stockData?.top_losers?.slice(0, 4) || []).map(sanitizeStockData), 
    [stockData]
  );

  // Filtered stocks by search (for search functionality)
  const filteredStocks = useMemo(() => {
    if (!search.trim()) return [];
    return allStocks.filter(stock =>
      stock.ticker.toLowerCase().includes(search.trim().toLowerCase()) ||
      (stock.name && stock.name.toLowerCase().includes(search.trim().toLowerCase()))
    );
  }, [allStocks, search]);

  // Start prefetching company details in background after main data loads
  useStockPreloader(allStocks);

  const handleRefresh = () => {
    refetch();
  };

  const testApiDirectly = async () => {
    try {
      console.log('=== TESTING WITH CUSTOM CLIENT ===');
      const result = await getTopGainersLosers();
      console.log('Custom client result:', result);
      Alert.alert('Custom Client Success', `Got ${result.top_gainers?.length || 0} gainers and ${result.top_losers?.length || 0} losers`);
    } catch (err) {
      console.error('Custom client error:', err);
    }

    try {
      console.log('=== TESTING WITH DIRECT AXIOS ===');
      const directResult = await testApiDirect();
      console.log('Direct axios result:', directResult);
      Alert.alert('Direct Axios Success', `Got ${directResult.top_gainers?.length || 0} gainers and ${directResult.top_losers?.length || 0} losers`);
    } catch (err) {
      console.error('Direct axios error:', err);
      Alert.alert('API Test Failed', JSON.stringify(err));
    }
  };

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-white dark:bg-gray-900">
        <FancyLoader size={56} type="pulse" />
        <Text className="text-gray-600 dark:text-gray-400 mt-4">
          Loading market data...
        </Text>
      </View>
    );
  }

  if (isError) {
    const isNetworkError = error?.isNetworkError;
    console.error('ExploreScreen error details:', error);
    return (
      <View className="flex-1 justify-center items-center bg-white dark:bg-gray-900 px-4">
        <View className="items-center mb-6">
          <Text className="text-6xl mb-4">
            {isNetworkError ? '📡' : '⚠️'}
          </Text>
          <Text className="text-xl font-bold text-gray-900 dark:text-white mb-2 text-center">
            {isNetworkError ? 'No Internet Connection' : 'Something Went Wrong'}
          </Text>
          <Text className="text-gray-600 dark:text-gray-400 text-center mb-6">
            {isNetworkError 
              ? 'Please check your internet connection and try again. Cached data may be available below.'
              : (error instanceof Error ? error.message : 'Failed to load market data')
            }
          </Text>
          <Text className="text-xs text-gray-500 text-center mb-4">
            Debug Info: {JSON.stringify(error, null, 2)}
          </Text>
        </View>
        <TouchableOpacity
          className="bg-blue-500 px-6 py-3 rounded-lg mb-4"
          onPress={handleRefresh}
        >
          <Text className="text-white font-medium text-lg">
            {isNetworkError ? 'Retry Connection' : 'Try Again'}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          className="bg-orange-500 px-6 py-3 rounded-lg"
          onPress={testApiDirectly}
        >
          <Text className="text-white font-medium text-lg">
            Test API Directly
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!stockData || (!stockData.top_gainers?.length && !stockData.top_losers?.length)) {
    return (
      <View className="flex-1 justify-center items-center bg-white dark:bg-gray-900 px-4">
        <Text className="text-gray-600 dark:text-gray-400 text-center">
          No market data available at the moment
        </Text>
      </View>
    );
  }

  const renderSection = (title: string, data: StockItem[], type: 'gainers' | 'losers', emoji: string) => (
    <View className="mb-8">
      <View className="flex-row justify-between items-center mb-4 px-4">
        <Text className="text-xl font-bold text-gray-900 dark:text-white">
          {emoji} {title}
        </Text>
        {stockData[type === 'gainers' ? 'top_gainers' : 'top_losers']?.length > 4 && (
          <TouchableOpacity
            onPress={() => navigate('ViewAllScreen', {
              type,
              title,
            })}
            className={`px-4 py-2 rounded-lg ${
              type === 'gainers' 
                ? 'bg-green-100 dark:bg-green-900/30' 
                : 'bg-red-100 dark:bg-red-900/30'
            }`}
          >
            <Text className={`font-semibold ${
              type === 'gainers'
                ? 'text-green-600 dark:text-green-400'
                : 'text-red-600 dark:text-red-400'
            }`}>
              View All
            </Text>
          </TouchableOpacity>
        )}
      </View>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        className="px-2"
      >
        {data.map((stock: StockItem, index: number) => (
          <View key={`${stock.ticker}-${index}`} className="mr-3">
            <StockCard 
              stock={stock} 
              onAddToWatchlist={(stockItem) => {
                setSelectedStock(stockItem);
                setWatchlistModalVisible(true);
              }}
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <ScrollView
      className="flex-1 bg-gray-50 dark:bg-gray-900"
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={handleRefresh}
          colors={['#3B82F6']}
          tintColor="#3B82F6"
        />
      }
    >
      <View className="pt-6 pb-4">
        {/* Search Bar */}
        <View className="mx-4 mb-4">
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search by ticker..."
            placeholderTextColor="#9CA3AF"
            className="bg-gray-100 dark:bg-gray-700 px-4 py-3 rounded-lg text-gray-900 dark:text-white"
            autoCapitalize="characters"
            autoCorrect={false}
            clearButtonMode="while-editing"
          />
        </View>
        <Text className="text-3xl font-bold text-gray-900 dark:text-white mb-2 px-4">
          Stock Market
        </Text>
        <Text className="text-gray-600 dark:text-gray-400 px-4 mb-2">
          Real-time market data and analysis
        </Text>

        {/* Data Source Indicator */}
        {stockData?.isMockData && (
          <View className="mx-4 mb-6 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
            <View className="flex-row items-center">
              <Text className="text-amber-600 dark:text-amber-400 text-lg mr-2">⚡</Text>
              <Text className="text-amber-800 dark:text-amber-200 font-medium flex-1">
                Demo Mode Active
              </Text>
            </View>
            <Text className="text-amber-600 dark:text-amber-400 text-sm mt-1">
              Using cached data - API rate limit reached. Real data will refresh automatically when available.
            </Text>
          </View>
        )}

        {/* API Status Indicator */}
        {isRefetching && (
          <View className="mx-4 mb-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
            <View className="flex-row items-center">
              <FancyLoader size={24} type="wave" />
              <Text className="text-blue-800 dark:text-blue-200 font-medium ml-2">
                Fetching latest market data...
              </Text>
            </View>
          </View>
        )}

        {/* Search Results or Regular Sections */}
        {search.trim() ? (
          <View className="mb-8">
            <View className="flex-row items-center mb-4 px-4">
              <Text className="text-xl font-bold text-gray-900 dark:text-white">
                🔍 Search Results for "{search}"
              </Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-2">
              {filteredStocks.map((stock: StockItem, index: number) => (
                <View key={`${stock.ticker}-${index}`} className="mr-3">
                  <StockCard 
                    stock={stock} 
                    onAddToWatchlist={(stockItem) => {
                      setSelectedStock(stockItem);
                      setWatchlistModalVisible(true);
                    }}
                  />
                </View>
              ))}
              {filteredStocks.length === 0 && (
                <View className="items-center justify-center h-24 px-4">
                  <Text className="text-gray-500 dark:text-gray-400">No stocks found.</Text>
                </View>
              )}
            </ScrollView>
          </View>
        ) : (
          <>
            {/* Top Gainers Section */}
            {renderSection('Top Gainers', topGainers, 'gainers', '📈')}

            {/* Top Losers Section */}
            {renderSection('Top Losers', topLosers, 'losers', '📉')}
          </>
        )}
      </View>

      {/* Watchlist Modal */}
      {selectedStock && (
        <WatchlistDropdown
          visible={watchlistModalVisible}
          onClose={() => {
            setWatchlistModalVisible(false);
            setSelectedStock(null);
          }}
          stock={selectedStock}
        />
      )}
    </ScrollView>
  );
};
