import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { WatchlistModal } from '../components/WatchlistModal';
import { StockItem } from '../types/api';

export const WatchlistTestScreen: React.FC = () => {
  const [showModal, setShowModal] = useState(false);

  // Sample stock data that matches the StockItem interface
  const sampleStock: StockItem = {
    ticker: 'AAPL',
    name: 'Apple Inc.',
    price: '150.00',
    change_amount: '2.50',
    change_percentage: '1.69%',
    volume: '50000000',
    logo: 'https://logo.clearbit.com/apple.com',
  };

  return (
    <View className="flex-1 bg-white dark:bg-gray-900 p-4 justify-center">
      <Text className="text-2xl font-bold text-center mb-8 text-gray-900 dark:text-white">
        Watchlist Test
      </Text>
      
      <TouchableOpacity
        onPress={() => setShowModal(true)}
        className="bg-blue-600 rounded-lg p-4 mx-4"
      >
        <Text className="text-white text-center font-semibold">
          Test Add to Watchlist
        </Text>
      </TouchableOpacity>

      <WatchlistModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        stock={sampleStock}
      />
    </View>
  );
};
