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
  const [newWatchlistName, setNewWatchlistName] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const { watchlists, addToWatchlist, createWatchlist } = useWatchlist();

  const handleAddToExisting = (watchlistId: string) => {
    const success = addToWatchlist(watchlistId, stock);
    if (success) {
      Alert.alert('Success', 'Stock added to watchlist');
      onClose();
    } else {
      Alert.alert('Error', 'Stock is already in this watchlist');
    }
  };

  const handleCreateNew = () => {
    if (!newWatchlistName.trim()) {
      Alert.alert('Error', 'Please enter a watchlist name');
      return;
    }

    const newWatchlist = createWatchlist(newWatchlistName.trim());
    const success = addToWatchlist(newWatchlist.id, stock);
    
    if (success) {
      Alert.alert('Success', 'New watchlist created and stock added');
      setNewWatchlistName('');
      setShowCreateForm(false);
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white dark:bg-gray-800 rounded-t-3xl p-6 max-h-96">
          <View className="flex-row justify-between items-center mb-6">
            <Text className="text-xl font-bold text-gray-900 dark:text-white">
              Add {stock.ticker} to Watchlist
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Text className="text-blue-600 dark:text-blue-400 text-lg">Done</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {watchlists.length > 0 && (
              <View className="mb-6">
                <Text className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                  Existing Watchlists
                </Text>
                {watchlists.map((watchlist) => (
                  <TouchableOpacity
                    key={watchlist.id}
                    onPress={() => handleAddToExisting(watchlist.id)}
                    className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-2 active:bg-gray-100 dark:active:bg-gray-600"
                  >
                    <Text className="text-gray-900 dark:text-white font-medium">
                      {watchlist.name}
                    </Text>
                    <Text className="text-gray-500 dark:text-gray-400 text-sm">
                      {watchlist.items.length} stocks
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <View>
              <Text className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                Create New Watchlist
              </Text>
              
              {!showCreateForm ? (
                <TouchableOpacity
                  onPress={() => setShowCreateForm(true)}
                  className="bg-blue-600 rounded-lg p-4 active:bg-blue-700"
                >
                  <Text className="text-white font-semibold text-center">
                    + Create New Watchlist
                  </Text>
                </TouchableOpacity>
              ) : (
                <View className="space-y-3">
                  <TextInput
                    value={newWatchlistName}
                    onChangeText={setNewWatchlistName}
                    placeholder="Enter watchlist name"
                    placeholderTextColor="#9CA3AF"
                    className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 text-gray-900 dark:text-white"
                    autoFocus
                  />
                  <View className="flex-row space-x-3">
                    <TouchableOpacity
                      onPress={handleCreateNew}
                      className="flex-1 bg-blue-600 rounded-lg p-4 active:bg-blue-700"
                    >
                      <Text className="text-white font-semibold text-center">
                        Create & Add
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        setShowCreateForm(false);
                        setNewWatchlistName('');
                      }}
                      className="flex-1 bg-gray-300 dark:bg-gray-600 rounded-lg p-4 active:bg-gray-400 dark:active:bg-gray-500"
                    >
                      <Text className="text-gray-700 dark:text-gray-200 font-semibold text-center">
                        Cancel
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};