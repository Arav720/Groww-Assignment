import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { StockCard } from '../components/StockCard';
import { StockItem } from '../types/api';
import { watchlistManager } from '../store/watchlistStore';
import { Watchlist } from '../types/watchlist';

const ItemSeparator = () => (
  <View className="h-px bg-gray-200 dark:bg-gray-700 mx-4" />
);

export const WatchlistScreen: React.FC = () => {
  const [watchlists, setWatchlists] = useState<Watchlist[]>([]);
  const [activeWatchlistId, setActiveWatchlistId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newWatchlistName, setNewWatchlistName] = useState('');

  const loadWatchlists = React.useCallback(() => {
    try {
      const allWatchlists = watchlistManager.getAllWatchlists();
      // Validate watchlist data to prevent rendering errors
      const validWatchlists = allWatchlists.map(watchlist => ({
        ...watchlist,
        items: watchlist.items.filter(item => {
          // Ensure all required fields exist
          return item.ticker && 
                 item.price !== undefined && 
                 item.change_amount !== undefined && 
                 item.change_percentage !== undefined && 
                 item.volume !== undefined;
        })
      }));
      
      setWatchlists(validWatchlists);
      
      if (validWatchlists.length > 0 && !activeWatchlistId) {
        setActiveWatchlistId(validWatchlists[0].id);
      }
    } catch (error) {
      console.error('Error loading watchlists:', error);
      // Reset to empty state if there's an error
      setWatchlists([]);
      setActiveWatchlistId('');
    }
  }, [activeWatchlistId]);

  useEffect(() => {
    loadWatchlists();
  }, [loadWatchlists]);

  const activeWatchlist = watchlists.find(w => w.id === activeWatchlistId);
  const watchlistItems = activeWatchlist?.items || [];

  const filteredWatchlist = watchlistItems.filter(item =>
    item.ticker.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateWatchlist = () => {
    if (newWatchlistName.trim()) {
      const newWatchlist = watchlistManager.createWatchlist(newWatchlistName.trim());
      setActiveWatchlistId(newWatchlist.id);
      setNewWatchlistName('');
      setShowCreateModal(false);
      loadWatchlists();
    }
  };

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
            if (activeWatchlistId) {
              watchlistManager.removeFromWatchlist(activeWatchlistId, ticker);
              loadWatchlists();
            }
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

  const renderCreateModal = () => (
    <Modal
      visible={showCreateModal}
      transparent
      animationType="slide"
    >
      <View className="flex-1 justify-center items-center bg-black/50">
        <View className="bg-white dark:bg-gray-800 mx-6 rounded-xl p-6">
          <Text className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Create New Watchlist
          </Text>
          <TextInput
            className="bg-gray-100 dark:bg-gray-700 px-4 py-3 rounded-lg text-gray-900 dark:text-white mb-4"
            placeholder="Watchlist name..."
            placeholderTextColor="#9CA3AF"
            value={newWatchlistName}
            onChangeText={setNewWatchlistName}
            autoFocus
          />
          <View className="flex-row justify-end space-x-3">
            <TouchableOpacity
              onPress={() => {
                setShowCreateModal(false);
                setNewWatchlistName('');
              }}
              className="px-4 py-2 rounded-lg"
            >
              <Text className="text-gray-600 dark:text-gray-400">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleCreateWatchlist}
              className="bg-blue-500 px-4 py-2 rounded-lg"
              disabled={!newWatchlistName.trim()}
            >
              <Text className="text-white font-medium">Create</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderHeader = () => (
    <View className="px-4 py-6 bg-white dark:bg-gray-900">
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-2xl font-bold text-gray-900 dark:text-white">
          My Watchlist
        </Text>
        <TouchableOpacity
          onPress={() => setShowCreateModal(true)}
          className="bg-blue-500 px-4 py-2 rounded-lg"
        >
          <Text className="text-white font-medium">+ New</Text>
        </TouchableOpacity>
      </View>

      {/* Watchlist Tabs */}
      {watchlists.length > 0 && (
        <View className="mb-4">
          <FlatList
            horizontal
            data={watchlists}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => setActiveWatchlistId(item.id)}
                className={`mr-3 px-4 py-2 rounded-lg ${
                  item.id === activeWatchlistId
                    ? 'bg-blue-500'
                    : 'bg-gray-200 dark:bg-gray-700'
                }`}
              >
                <Text
                  className={`font-medium ${
                    item.id === activeWatchlistId
                      ? 'text-white'
                      : 'text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {item.name}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}
      
      {watchlistItems.length > 0 && (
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
        {watchlistItems.length === 0 
          ? 'Your watchlist is empty'
          : `${filteredWatchlist.length} of ${watchlistItems.length} stocks`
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

  if (watchlistItems.length === 0) {
    return (
      <View className="flex-1 bg-white dark:bg-gray-900">
        {renderHeader()}
        {renderCreateModal()}
        {renderEmptyState()}
      </View>
    );
  }

  if (filteredWatchlist.length === 0 && searchQuery) {
    return (
      <View className="flex-1 bg-white dark:bg-gray-900">
        {renderHeader()}
        {renderCreateModal()}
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
      {renderCreateModal()}
    </View>
  );
};

// Export function to add stocks to watchlist (to be used by other screens)
export const addToWatchlist = (stock: StockItem, watchlistId?: string) => {
  const allWatchlists = watchlistManager.getAllWatchlists();
  const targetWatchlistId = watchlistId || allWatchlists[0]?.id;
  
  if (!targetWatchlistId) {
    // Create default watchlist if none exists
    const defaultWatchlist = watchlistManager.createWatchlist('My Stocks');
    return watchlistManager.addToWatchlist(defaultWatchlist.id, stock);
  }
  
  return watchlistManager.addToWatchlist(targetWatchlistId, stock);
};
