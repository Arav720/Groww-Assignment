import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRoute, useNavigation } from '@react-navigation/native';
import { StockCard } from '../components/StockCard';
import { FancyLoader } from '../components/FancyLoader';
import { getTopGainersLosers } from '../services/apiClient';
import { StockItem } from '../types/api';
import { useStockPreloader } from '../hooks/useStockPreloader';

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

const styles = StyleSheet.create({
  columnWrapper: {
    justifyContent: 'space-between',
  },
});

interface ViewAllScreenParams {
  type: 'gainers' | 'losers';
  title: string;
}

export const ViewAllScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { type, title } = (route.params as ViewAllScreenParams) || { type: 'gainers', title: 'Stocks' };
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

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
    staleTime: 10 * 60 * 1000, // 10 minutes cache
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
    retry: (failureCount, err: any) => {
      // Don't retry network errors, but retry other errors up to 2 times
      if (err?.isNetworkError) return false;
      return failureCount < 2;
    },
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  const currentData = type === 'gainers' ? stockData?.top_gainers : stockData?.top_losers;
  const allItems = useMemo(() => 
    (currentData || []).map(sanitizeStockData), 
    [currentData]
  );
  
  // Prepare data for prefetching - prioritize visible items
  const prefetchData = useMemo(() => {
    if (!allItems.length) return [];
    
    // Get current page items plus next page for prefetching
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + (itemsPerPage * 2); // Current + next page
    return allItems.slice(0, endIndex);
  }, [allItems, currentPage, itemsPerPage]);

  // Prefetch company details for current and next page items
  useStockPreloader(prefetchData);

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-white dark:bg-gray-900">
        <FancyLoader type="bounce" />
        <Text className="text-gray-600 dark:text-gray-400 mt-4">
          Loading {title.toLowerCase()}...
        </Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View className="flex-1 justify-center items-center bg-white dark:bg-gray-900 px-4">
        <FancyLoader size={48} />
        <Text className="text-6xl mb-4">⚠️</Text>
        <Text className="text-xl font-bold text-gray-900 dark:text-white mb-2 text-center">
          Something Went Wrong
        </Text>
        <Text className="text-gray-600 dark:text-gray-400 text-center mb-6">
          {error instanceof Error ? error.message : `Failed to load ${title.toLowerCase()}`}
        </Text>
        <TouchableOpacity
          className="bg-blue-500 px-6 py-2 rounded-lg"
          onPress={() => refetch()}
        >
          <Text className="text-white font-medium">Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Pagination logic
  const totalPages = Math.ceil(allItems.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const displayItems = allItems.slice(startIndex, endIndex);

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const renderHeader = () => (
    <View className="px-4 py-6 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        className="mb-4"
      >
        <Text className="text-blue-500 text-lg">← Back</Text>
      </TouchableOpacity>
      
      <Text className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
        {title}
      </Text>
      <Text className="text-gray-600 dark:text-gray-400">
        {type === 'gainers' ? 'Top Gainers' : 'Top Losers'} • {displayItems.length} of {allItems.length} stocks
      </Text>
    </View>
  );

  const renderItem = ({ item }: { item: StockItem }) => (
    <View className="flex-1 px-2 py-2">
      <StockCard stock={item} />
    </View>
  );

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    return (
      <View className="px-4 py-6 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
        <View className="flex-row justify-between items-center">
          <TouchableOpacity
            onPress={handlePrevPage}
            disabled={currentPage === 1}
            className={`px-4 py-2 rounded-lg ${
              currentPage === 1
                ? 'bg-gray-200 dark:bg-gray-700'
                : 'bg-blue-500'
            }`}
          >
            <Text
              className={`font-medium ${
                currentPage === 1
                  ? 'text-gray-400 dark:text-gray-500'
                  : 'text-white'
              }`}
            >
              Previous
            </Text>
          </TouchableOpacity>

          <View className="flex-row items-center space-x-2">
            <Text className="text-gray-600 dark:text-gray-400">
              Page {currentPage} of {totalPages}
            </Text>
          </View>

          <TouchableOpacity
            onPress={handleNextPage}
            disabled={currentPage === totalPages}
            className={`px-4 py-2 rounded-lg ${
              currentPage === totalPages
                ? 'bg-gray-200 dark:bg-gray-700'
                : 'bg-blue-500'
            }`}
          >
            <Text
              className={`font-medium ${
                currentPage === totalPages
                  ? 'text-gray-400 dark:text-gray-500'
                  : 'text-white'
              }`}
            >
              Next
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (!allItems.length) {
    return (
      <View className="flex-1 bg-white dark:bg-gray-900">
        {renderHeader()}
        <View className="flex-1 justify-center items-center px-4">
          <Text className="text-gray-600 dark:text-gray-400 text-center">
            No {title.toLowerCase()} data available at the moment
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50 dark:bg-gray-900">
      <FlatList
        data={displayItems}
        renderItem={renderItem}
        keyExtractor={(item) => item.ticker}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderPagination}
        showsVerticalScrollIndicator={false}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            colors={['#3B82F6']}
            tintColor="#3B82F6"
          />
        }
      />
    </View>
  );
};