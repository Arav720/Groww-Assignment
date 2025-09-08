import React from 'react';
import { View, Text, Pressable, Image, StyleSheet } from 'react-native';
import { StockItem } from '../types/api';
import { navigate } from '../utils/NavigationUtils';
import { CandlestickChart } from './CandlestickChart';

interface StockCardProps {
  stock: StockItem;
  onPress?: () => void;
  onAddToWatchlist?: (stock: StockItem) => void;
  showWatchlistButton?: boolean;
}

const styles = StyleSheet.create({
  logoContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
});

export const StockCard: React.FC<StockCardProps> = ({ stock, onPress, onAddToWatchlist, showWatchlistButton = true }) => {
  // Safely parse change amount with fallback
  const changeAmount = stock.change_amount ? parseFloat(stock.change_amount) : 0;
  const isPositive = changeAmount >= 0;
  const changeColor = isPositive ? 'text-green-500' : 'text-red-500';

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      navigate('ProductScreen', { symbol: stock.ticker });
    }
  };

  const formatPrice = (price: string) => {
    if (!price || price === '' || isNaN(parseFloat(price))) {
      return '0.00';
    }
    const num = parseFloat(price);
    return num.toFixed(2);
  };

  const formatVolume = (volume: string) => {
    if (!volume || volume === '' || isNaN(parseInt(volume, 10))) {
      return '0';
    }
    const num = parseInt(volume, 10);
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  // Sanitize percentage value
  const formatPercentage = (percentage: string) => {
    if (!percentage) return '0%';
    // Remove any non-numeric characters except minus and decimal point
    const sanitized = percentage.replace(/[^\d.-]/g, '');
    if (sanitized === '' || isNaN(parseFloat(sanitized))) return '0%';
    const num = parseFloat(sanitized);
    return `${num.toFixed(2)}%`;
  };

  // Always show a colored circle with the first letter if logo is missing (or for real data)
  const showLetterLogo = !stock.logo;
  const letter = (stock.name ? stock.name.charAt(0) : stock.ticker.charAt(0)).toUpperCase();

  return (
    <Pressable
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden mx-2 mb-4"
      onPress={handlePress}
      android_ripple={{ color: '#E5E7EB' }}
    >
      <View className="relative">{/* Additional container for proper constraints */}
        {/* Header with Logo and Ticker */}
        <View className="flex-row justify-between items-center p-3 pb-2">
          <View className="flex-row items-center flex-1 mr-2">
            <View className="mr-3">
              {showLetterLogo ? (
                <View className={`w-8 h-8 rounded-full items-center justify-center ${isPositive ? 'bg-green-500' : 'bg-red-500'}`}>
                  <Text className="text-white text-sm font-bold">
                    {letter}
                  </Text>
                </View>
              ) : (
                <Image
                  source={{ uri: stock.logo }}
                  style={styles.logoImage}
                  resizeMode="contain"
                  onError={() => console.log('Logo failed to load for', stock.ticker)}
                />
              )}
            </View>
            <View className="flex-1">
              <Text className="text-base font-bold text-gray-900 dark:text-white" numberOfLines={1}>
                {stock.name || stock.ticker}
              </Text>
              {stock.name && (
                <Text className="text-xs text-gray-500 dark:text-gray-400" numberOfLines={1}>
                  {stock.ticker}
                </Text>
              )}
              <Text className="text-xs text-gray-500 dark:text-gray-400" numberOfLines={1}>
                Vol: {formatVolume(stock.volume)}
              </Text>
            </View>
          </View>
          {/* Performance Badge - Fixed width to prevent overflow */}
          <View className={`px-2 py-1 rounded-full w-16 ${isPositive ? 'bg-green-100 dark:bg-green-900' : 'bg-red-100 dark:bg-red-900'}`}>
            <Text className={`text-xs font-bold ${changeColor} text-center`} numberOfLines={1} adjustsFontSizeToFit={true} minimumFontScale={0.7}>
              {formatPercentage(stock.change_percentage)}
            </Text>
          </View>
        </View>

        {/* Beautiful Candlestick Chart */}
        <CandlestickChart
          ticker={stock.ticker}
          currentPrice={parseFloat(stock.price)}
          changePercentage={stock.change_percentage}
        />
        
        {/* Price Information */}
        <View className="px-3 pb-3">
          <View className="flex-row justify-between items-center">
            <View className="flex-1 mr-2">
              <Text className="text-xl font-bold text-gray-900 dark:text-white" numberOfLines={1}>
                ${formatPrice(stock.price)}
              </Text>
              <Text className={`text-sm font-semibold ${changeColor}`} numberOfLines={1}>
                {isPositive ? '+' : ''}{stock.change_amount}
              </Text>
            </View>
            
            {/* Action Buttons */}
            <View className="flex-row items-center space-x-2">
              {/* Add to Watchlist Button */}
              {showWatchlistButton && onAddToWatchlist && (
                <Pressable
                  onPress={() => onAddToWatchlist(stock)}
                  className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 items-center justify-center"
                  android_ripple={{ color: '#3B82F6' }}
                >
                  <Text className="text-blue-600 dark:text-blue-400 text-xs">+</Text>
                </Pressable>
              )}
              
              {/* Trend Indicator */}
              <View className={`w-10 h-10 rounded-full items-center justify-center ${isPositive ? 'bg-green-50 dark:bg-green-900' : 'bg-red-50 dark:bg-red-900'}`}>
                <Text className={`text-sm font-bold ${changeColor}`}>
                  {isPositive ? '+' : '-'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Subtle Gradient Overlay */}
        <View className={`absolute top-0 left-0 right-0 h-1 ${isPositive ? 'bg-gradient-to-r from-green-400 to-emerald-500' : 'bg-gradient-to-r from-red-400 to-rose-500'}`} />
      </View>
    </Pressable>
  );
};