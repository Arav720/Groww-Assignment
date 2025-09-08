import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { useWatchlist } from '../context/WatchlistContext';
import { StockItem } from '../types/api';

interface WatchlistDropdownProps {
  visible: boolean;
  onClose: () => void;
  stock: StockItem;
}

export const WatchlistDropdown: React.FC<WatchlistDropdownProps> = ({
  visible,
  onClose,
  stock,
}) => {
  const { watchlists, addStockToWatchlist, isStockInAnyWatchlist } = useWatchlist();
  const [isAdding, setIsAdding] = useState(false);

  const handleAddToWatchlist = async (watchlistId: string, watchlistName: string) => {
    if (isAdding) return;
    
    setIsAdding(true);
    try {
      addStockToWatchlist(watchlistId, stock);
      Alert.alert('Added!', `${stock.ticker} added to ${watchlistName}`);
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to add to watchlist');
    } finally {
      setIsAdding(false);
    }
  };

  const isInWatchlist = isStockInAnyWatchlist(stock.ticker);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity 
        className="flex-1" 
        activeOpacity={1} 
        onPress={onClose}
      >
        <View className="flex-1 justify-start items-end pt-20 pr-4">
          {/* Dropdown Container */}
          <View className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl border border-gray-200 dark:border-gray-600 min-w-48">
            {/* Header */}
            <View className="p-3 border-b border-gray-100 dark:border-gray-700">
              <Text className="text-sm font-medium text-gray-900 dark:text-white">
                Save to watchlist
              </Text>
            </View>

            {/* Watchlist Options */}
            <View className="py-2">
              {watchlists.map((watchlist) => (
                <TouchableOpacity
                  key={watchlist.id}
                  className="flex-row items-center px-4 py-3"
                  onPress={() => handleAddToWatchlist(watchlist.id, watchlist.name)}
                  disabled={isAdding}
                >
                  <View className="flex-1">
                    <Text className="text-gray-900 dark:text-white font-medium">
                      {watchlist.name}
                    </Text>
                    <Text className="text-xs text-gray-500 dark:text-gray-400">
                      {watchlist.stocks.length} stocks
                    </Text>
                  </View>
                  
                  {/* Plus Icon */}
                  <View className="w-6 h-6 rounded-full bg-blue-600 items-center justify-center">
                    <Text className="text-white text-sm font-bold">+</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            {/* Status */}
            {isInWatchlist && (
              <View className="px-4 py-2 bg-green-50 dark:bg-green-900/30">
                <Text className="text-xs text-green-600 dark:text-green-400">
                  ✓ Already in a watchlist
                </Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};
