import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  StyleSheet,
} from 'react-native';
import { useWatchlist } from '../context/WatchlistContext';
import { StockCard } from '../components/StockCard';
import { FancyLoader } from '../components/FancyLoader';
import { StockItem } from '../types/api';

export const WatchlistScreen: React.FC = () => {
  const { watchlists, createWatchlist, deleteWatchlist, removeStockFromWatchlist, loading } = useWatchlist();
  const [selectedWatchlistId, setSelectedWatchlistId] = useState<string>(
    watchlists.length > 0 ? watchlists[0].id : ''
  );
  const [newWatchlistName, setNewWatchlistName] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const selectedWatchlist = watchlists.find(w => w.id === selectedWatchlistId);

  const handleCreateWatchlist = () => {
    if (!newWatchlistName.trim()) {
      Alert.alert('Error', 'Please enter a watchlist name');
      return;
    }

    createWatchlist(newWatchlistName.trim());
    setNewWatchlistName('');
    setShowCreateForm(false);
    Alert.alert('Success', 'Watchlist created successfully!');
  };

  const handleDeleteWatchlist = (watchlistId: string) => {
    if (watchlists.length <= 1) {
      Alert.alert('Error', 'You must have at least one watchlist');
      return;
    }

    Alert.alert(
      'Delete Watchlist',
      'Are you sure you want to delete this watchlist?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteWatchlist(watchlistId);
            if (selectedWatchlistId === watchlistId) {
              setSelectedWatchlistId(watchlists[0]?.id || '');
            }
          },
        },
      ]
    );
  };

  const handleRemoveStock = (ticker: string) => {
    Alert.alert(
      'Remove Stock',
      'Are you sure you want to remove this stock from your watchlist?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            removeStockFromWatchlist(selectedWatchlistId, ticker);
          },
        },
      ]
    );
  };

  const renderWatchlistTab = ({ item }: { item: any }) => (
    <TouchableOpacity
      className={`px-4 py-2 rounded-full mr-3 ${
        selectedWatchlistId === item.id
          ? 'bg-blue-600'
          : 'bg-gray-200 dark:bg-gray-700'
      }`}
      onPress={() => setSelectedWatchlistId(item.id)}
    >
      <Text
        className={`font-medium ${
          selectedWatchlistId === item.id
            ? 'text-white'
            : 'text-gray-700 dark:text-gray-300'
        }`}
      >
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  const renderStockItem = ({ item }: { item: StockItem }) => (
    <View className="mx-4 mb-2">
      <StockCard
        stock={item}
        onPress={() => {
          // Add long press option to remove
          Alert.alert(
            item.ticker,
            'What would you like to do?',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'View Details', onPress: () => {} },
              {
                text: 'Remove from Watchlist',
                style: 'destructive',
                onPress: () => handleRemoveStock(item.ticker),
              },
            ]
          );
        }}
      />
    </View>
  );

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-white dark:bg-gray-900 p-6">
        <FancyLoader type="pulse" />
        <Text className="text-gray-600 dark:text-gray-400 text-center mt-4">
          Setting up your watchlists...
        </Text>
      </View>
    );
  }

  if (watchlists.length === 0) {
    return (
      <View className="flex-1 justify-center items-center bg-white dark:bg-gray-900 p-6">
        <Text className="text-gray-600 dark:text-gray-400 text-center mt-4">
          No watchlists found.
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white dark:bg-gray-900">
      {/* Header with Watchlist Tabs */}
      <View className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <FlatList
          data={watchlists}
          renderItem={renderWatchlistTab}
          keyExtractor={item => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContainer}
        />
        
        {/* Add/Delete Buttons */}
        <View className="flex-row justify-between items-center px-4 pb-4">
          <TouchableOpacity
            onPress={() => setShowCreateForm(!showCreateForm)}
            className="bg-green-600 rounded-lg px-4 py-2"
          >
            <Text className="text-white font-medium">+ New Watchlist</Text>
          </TouchableOpacity>
          
          {watchlists.length > 1 && (
            <TouchableOpacity
              onPress={() => handleDeleteWatchlist(selectedWatchlistId)}
              className="bg-red-600 rounded-lg px-4 py-2"
            >
              <Text className="text-white font-medium">Delete</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Create Form */}
        {showCreateForm && (
          <View className="px-4 pb-4">
            <View className="flex-row space-x-2">
              <TextInput
                value={newWatchlistName}
                onChangeText={setNewWatchlistName}
                placeholder="Watchlist name"
                placeholderTextColor="#9CA3AF"
                className="flex-1 bg-gray-100 dark:bg-gray-700 rounded-lg px-3 py-2 text-gray-900 dark:text-white"
              />
              <TouchableOpacity
                onPress={handleCreateWatchlist}
                className="bg-blue-600 rounded-lg px-4 py-2"
              >
                <Text className="text-white font-medium">Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      {/* Watchlist Content */}
      {selectedWatchlist ? (
        <View className="flex-1">
          {selectedWatchlist.stocks.length === 0 ? (
            <View className="flex-1 justify-center items-center p-6">
              <Text className="text-6xl mb-4">📋</Text>
              <Text className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                No Stocks Yet
              </Text>
              <Text className="text-gray-600 dark:text-gray-400 text-center">
                Add stocks to your watchlist from the Explore tab to track them here
              </Text>
            </View>
          ) : (
            <FlatList
              data={selectedWatchlist.stocks}
              renderItem={renderStockItem}
              keyExtractor={item => item.ticker}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
            />
          )}
        </View>
      ) : (
        <View className="flex-1 justify-center items-center">
          <Text className="text-gray-600 dark:text-gray-400">
            No watchlist selected
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  tabsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  listContent: {
    paddingTop: 16,
    paddingBottom: 100,
  },
});
