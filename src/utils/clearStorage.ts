import AsyncStorage from '@react-native-async-storage/async-storage';

export const clearWatchlistStorage = async () => {
  try {
    await AsyncStorage.removeItem('watchlists');
    console.log('Watchlist storage cleared successfully');
  } catch (error) {
    console.error('Failed to clear watchlist storage:', error);
  }
};
