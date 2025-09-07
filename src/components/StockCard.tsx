import React from 'react';
import { View, Text, Pressable, Image } from 'react-native';
import { StockItem } from '../types/api';
import { navigate } from '../utils/NavigationUtils';

interface StockCardProps {
  stock: StockItem;
  onPress?: () => void;
}

export const StockCard: React.FC<StockCardProps> = ({ stock, onPress }) => {
  const isPositive = parseFloat(stock.change_amount) >= 0;
  const changeColor = isPositive ? 'text-green-500' : 'text-red-500';
  const bgColor = isPositive ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20';

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      navigate('ProductScreen', { symbol: stock.ticker });
    }
  };

  const formatPrice = (price: string) => {
    const num = parseFloat(price);
    return num.toFixed(2);
  };

  const formatVolume = (volume: string) => {
    const num = parseInt(volume, 10);
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  return (
    <Pressable
      onPress={handlePress}
      className={`${bgColor} rounded-xl p-4 m-2 shadow-sm border border-gray-100 dark:border-gray-700 active:scale-95 transition-transform min-w-40 max-w-45`}
    >
      <View className="space-y-2">
        <View className="flex-row items-center space-x-2">
          <Image
            source={{ uri: stock.logo || `https://via.placeholder.com/32x32/3B82F6/FFFFFF?text=${stock.ticker}` }}
            className="w-8 h-8 rounded-full"
          />
          <Text className="text-lg font-bold text-gray-900 dark:text-white">
            {stock.ticker}
          </Text>
        </View>
        
        <Text className="text-2xl font-bold text-gray-900 dark:text-white">
          ${formatPrice(stock.price)}
        </Text>
        
        <View className="flex-row items-center space-x-1">
          <Text className={`text-sm font-semibold ${changeColor}`}>
            {isPositive ? '+' : ''}${parseFloat(stock.change_amount).toFixed(2)}
          </Text>
          <Text className={`text-sm font-semibold ${changeColor}`}>
            ({stock.change_percentage})
          </Text>
        </View>
        
        <Text className="text-xs text-gray-500 dark:text-gray-400">
          Vol: {formatVolume(stock.volume)}
        </Text>
      </View>
    </Pressable>
  );
};