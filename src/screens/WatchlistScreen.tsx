import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { StockCard } from '../components/StockCard';
import { StockItem } from '../types/api';

// Simple local storage simulation - in a real app, you'd use MMKV or AsyncStorage
let watchlistData: StockItem[] = [];

const ItemSeparator = () => (
  <View className="h-px bg-gray-200 dark:bg-gray-700 mx-4" />
);

export const WatchlistScreen: React.FC = () => {
  const [watchlist, setWatchlist] = useState<StockItem[]>(watchlistData);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredWatchlist = watchlist.filter(stock =>
    stock.ticker.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleRemoveFromWatchlist = (ticker: string) => {
    Alert.alert(
      'Remove Stock',
      `Are you sure you want to remove ${ticker} from your watchlist?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            const updatedWatchlist = watchlist.filter(stock => stock.ticker !== ticker);
            setWatchlist(updatedWatchlist);
            watchlistData = updatedWatchlist;
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: StockItem }) => (
    <View className="px-4 py-2">
      <View className="flex-row items-center">
        <View className="flex-1">
          <StockCard stock={item} />
        </View>
        <TouchableOpacity
          onPress={() => handleRemoveFromWatchlist(item.ticker)}
          className="ml-3 bg-red-500 px-3 py-2 rounded-lg"
        >
          <Text className="text-white font-medium text-xs">Remove</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderHeader = () => (
    <View className="px-4 py-6 bg-white dark:bg-gray-900">
      <Text className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
        My Watchlist
      </Text>
      
      {watchlist.length > 0 && (
        <View className="mb-4">
          <TextInput
            className="bg-gray-100 dark:bg-gray-800 px-4 py-3 rounded-lg text-gray-900 dark:text-white"
            placeholder="Search watchlist..."
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      )}
      
      <Text className="text-gray-600 dark:text-gray-400 mb-4">
        {watchlist.length === 0 
          ? 'Your watchlist is empty'
          : `${filteredWatchlist.length} of ${watchlist.length} stocks`
        }
      </Text>
    </View>
  );

  const renderEmptyState = () => (
    <View className="flex-1 justify-center items-center px-4">
      <View className="bg-gray-100 dark:bg-gray-800 w-24 h-24 rounded-full items-center justify-center mb-4">
        <Text className="text-4xl">📊</Text>
      </View>
      
      <Text className="text-xl font-bold text-gray-900 dark:text-white mb-2 text-center">
        No Stocks in Watchlist
      </Text>
      
      <Text className="text-gray-600 dark:text-gray-400 text-center mb-6 leading-relaxed">
        Start building your watchlist by exploring stocks and adding your favorites.
      </Text>
      
      <TouchableOpacity className="bg-blue-500 px-6 py-3 rounded-lg">
        <Text className="text-white font-semibold">Explore Stocks</Text>
      </TouchableOpacity>
    </View>
  );

  const renderNoSearchResults = () => (
    <View className="flex-1 justify-center items-center px-4">
      <Text className="text-lg font-medium text-gray-900 dark:text-white mb-2">
        No results found
      </Text>
      <Text className="text-gray-600 dark:text-gray-400 text-center">
        Try searching with a different stock symbol
      </Text>
    </View>
  );

  if (watchlist.length === 0) {
    return (
      <View className="flex-1 bg-white dark:bg-gray-900">
        {renderHeader()}
        {renderEmptyState()}
      </View>
    );
  }

  if (filteredWatchlist.length === 0 && searchQuery) {
    return (
      <View className="flex-1 bg-white dark:bg-gray-900">
        {renderHeader()}
        {renderNoSearchResults()}
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white dark:bg-gray-900">
      <FlatList
        data={filteredWatchlist}
        renderItem={renderItem}
        keyExtractor={(item) => item.ticker}
        ListHeaderComponent={renderHeader}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={ItemSeparator}
      />
    </View>
  );
};

// Export function to add stocks to watchlist (to be used by other screens)
export const addToWatchlist = (stock: StockItem) => {
  const exists = watchlistData.find(item => item.ticker === stock.ticker);
  if (!exists) {
    watchlistData.push(stock);
    return true;
  }
  return false;
};