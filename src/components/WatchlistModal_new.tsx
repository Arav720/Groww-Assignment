import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  FlatList,
  TextInput,
  Alert,
} from 'react-native';
import { StockItem } from '../types/api';
import { useWatchlist } from '../context/WatchlistContext';
import { FancyLoader } from './FancyLoader';

interface WatchlistModalProps {
  visible: boolean;
  onClose: () => void;
  stock: StockItem | null;
}

export const WatchlistModal: React.FC<WatchlistModalProps> = ({
  visible,
  onClose,
  stock,
}) => {
  const { watchlists, createWatchlist, addStockToWatchlist } = useWatchlist();
  const [newWatchlistName, setNewWatchlistName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateWatchlist = async () => {
    if (!newWatchlistName.trim()) {
      Alert.alert('Error', 'Please enter a watchlist name');
      return;
    }

    setIsCreating(true);
    try {
      createWatchlist(newWatchlistName.trim());
      setNewWatchlistName('');
      Alert.alert('Success', 'Watchlist created successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to create watchlist');
    } finally {
      setIsCreating(false);
    }
  };

  const handleAddToWatchlist = (watchlistId: string) => {
    if (!stock) return;

    try {
      addStockToWatchlist(watchlistId, stock);
      Alert.alert('Success', `${stock.ticker} added to watchlist!`);
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to add stock to watchlist');
    }
  };

  const renderWatchlistItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-3 flex-row justify-between items-center"
      onPress={() => handleAddToWatchlist(item.id)}
    >
      <View className="flex-1">
        <Text className="text-base font-semibold text-gray-900 dark:text-white">
          {item.name}
        </Text>
        <Text className="text-sm text-gray-500 dark:text-gray-400">
          {item.stocks.length} stocks
        </Text>
      </View>
      <View className="bg-blue-600 rounded-full px-4 py-2">
        <Text className="text-white text-sm font-medium">Add</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white dark:bg-gray-800 rounded-t-3xl p-6 max-h-3/4">
          {/* Header */}
          <View className="flex-row justify-between items-center mb-6">
            <Text className="text-xl font-bold text-gray-900 dark:text-white">
              Add to Watchlist
            </Text>
            <TouchableOpacity
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-600 items-center justify-center"
            >
              <Text className="text-gray-600 dark:text-gray-300 text-lg">×</Text>
            </TouchableOpacity>
          </View>

          {/* Stock Info */}
          {stock && (
            <View className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4 mb-6">
              <Text className="text-lg font-semibold text-gray-900 dark:text-white">
                {stock.name || stock.ticker}
              </Text>
              <Text className="text-sm text-gray-600 dark:text-gray-400">
                {stock.ticker} • ${stock.price}
              </Text>
            </View>
          )}

          {/* Watchlists List */}
          <Text className="text-base font-semibold text-gray-900 dark:text-white mb-4">
            Select Watchlist
          </Text>
          
          <FlatList
            data={watchlists}
            renderItem={renderWatchlistItem}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
            style={{ maxHeight: 200 }}
          />

          {/* Create New Watchlist */}
          <View className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-600">
            <Text className="text-base font-semibold text-gray-900 dark:text-white mb-3">
              Create New Watchlist
            </Text>
            
            <View className="flex-row space-x-3">
              <TextInput
                value={newWatchlistName}
                onChangeText={setNewWatchlistName}
                placeholder="Enter watchlist name"
                placeholderTextColor="#9CA3AF"
                className="flex-1 bg-gray-100 dark:bg-gray-700 rounded-lg px-4 py-3 text-gray-900 dark:text-white"
              />
              
              <TouchableOpacity
                onPress={handleCreateWatchlist}
                disabled={isCreating || !newWatchlistName.trim()}
                className={`px-6 py-3 rounded-lg items-center justify-center ${
                  isCreating || !newWatchlistName.trim()
                    ? 'bg-gray-300 dark:bg-gray-600'
                    : 'bg-green-600'
                }`}
              >
                {isCreating ? (
                  <View style={{ transform: [{ scale: 0.5 }] }}>
                    <FancyLoader type="wave" />
                  </View>
                ) : (
                  <Text className="text-white font-medium">Create</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};
