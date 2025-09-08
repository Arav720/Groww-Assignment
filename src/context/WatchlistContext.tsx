import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StockItem } from '../types/api';

// Utility function to sanitize numeric values
const sanitizeNumericValue = (value: string | number | undefined): string => {
  if (!value) return '0';
  if (typeof value === 'number') {
    if (isNaN(value) || !isFinite(value)) return '0';
    return value.toString();
  }
  // Remove any non-numeric characters except minus and decimal point
  const sanitized = value.toString().replace(/[^\d.-]/g, '');
  if (sanitized === '' || isNaN(parseFloat(sanitized)) || !isFinite(parseFloat(sanitized))) return '0';
  return sanitized;
};

export interface Watchlist {
  id: string;
  name: string;
  stocks: StockItem[];
}

interface WatchlistContextType {
  watchlists: Watchlist[];
  loading: boolean;
  createWatchlist: (name: string) => void;
  deleteWatchlist: (id: string) => void;
  addStockToWatchlist: (watchlistId: string, stock: StockItem) => void;
  removeStockFromWatchlist: (watchlistId: string, ticker: string) => void;
  getWatchlist: (id: string) => Watchlist | undefined;
  isStockInAnyWatchlist: (ticker: string) => boolean;
  clearAllWatchlists: () => Promise<void>;
}

const WatchlistContext = createContext<WatchlistContextType | undefined>(undefined);

const STORAGE_KEY = 'watchlists';

export const WatchlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [watchlists, setWatchlists] = useState<Watchlist[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Load watchlists from storage on mount
  useEffect(() => {
    // Temporarily clear corrupted data on first load
    const clearAndLoadFresh = async () => {
      try {
        await AsyncStorage.removeItem(STORAGE_KEY);
        console.log('Cleared potentially corrupted watchlist data');
      } catch (error) {
        console.error('Failed to clear storage:', error);
      }
      loadWatchlists();
    };
    clearAndLoadFresh();
  }, []);

  // Save watchlists to storage whenever they change
  useEffect(() => {
    saveWatchlists(watchlists);
  }, [watchlists]);

  const loadWatchlists = async () => {
    try {
      const storedWatchlists = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedWatchlists) {
        const parsed = JSON.parse(storedWatchlists);
        const sanitizedWatchlists = parsed.map((watchlist: Watchlist) => ({
          ...watchlist,
          stocks: watchlist.stocks.map((stock: StockItem) => ({
            ...stock,
            change_percentage: sanitizeNumericValue(stock.change_percentage),
            price: sanitizeNumericValue(stock.price),
            change_amount: sanitizeNumericValue(stock.change_amount),
            volume: stock.volume || '0',
            // Ensure all required fields exist
            ticker: stock.ticker || 'N/A',
            name: stock.name || stock.ticker || 'Unknown',
            logo: stock.logo || '',
          })),
        }));
        setWatchlists(sanitizedWatchlists);
      } else {
        setWatchlists([
          {
            id: 'watchlist-1',
            name: 'Watchlist 1',
            stocks: [],
          },
        ]);
      }
    } catch (error) {
      console.error('Failed to load watchlists:', error);
      // Clear corrupted data and start fresh
      await AsyncStorage.removeItem(STORAGE_KEY);
      setWatchlists([
        {
          id: 'watchlist-1',
          name: 'Watchlist 1',
          stocks: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const saveWatchlists = async (newWatchlists: Watchlist[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newWatchlists));
    } catch (error) {
      console.error('Failed to save watchlists:', error);
    }
  };

  const createWatchlist = (name: string) => {
    const newWatchlist: Watchlist = {
      id: `watchlist-${Date.now()}`,
      name,
      stocks: [],
    };
    setWatchlists(prev => [...prev, newWatchlist]);
  };

  const deleteWatchlist = (id: string) => {
    setWatchlists(prev => prev.filter(w => w.id !== id));
  };

  const addStockToWatchlist = (watchlistId: string, stock: StockItem) => {
    // Sanitize stock data before saving
    const sanitizedStock = {
      ...stock,
      change_percentage: sanitizeNumericValue(stock.change_percentage),
      price: sanitizeNumericValue(stock.price),
      change_amount: sanitizeNumericValue(stock.change_amount),
      volume: stock.volume || '0',
      // Ensure all required fields exist
      ticker: stock.ticker || 'N/A',
      name: stock.name || stock.ticker || 'Unknown',
      logo: stock.logo || '',
    };

    setWatchlists(prev => prev.map(watchlist => {
      if (watchlist.id === watchlistId) {
        // Check if stock already exists
        const exists = watchlist.stocks.some(s => s.ticker === stock.ticker);
        if (!exists) {
          return {
            ...watchlist,
            stocks: [...watchlist.stocks, sanitizedStock],
          };
        }
      }
      return watchlist;
    }));
  };

  const removeStockFromWatchlist = (watchlistId: string, ticker: string) => {
    setWatchlists(prev => prev.map(watchlist => {
      if (watchlist.id === watchlistId) {
        return {
          ...watchlist,
          stocks: watchlist.stocks.filter(s => s.ticker !== ticker),
        };
      }
      return watchlist;
    }));
  };

  const getWatchlist = (id: string) => {
    return watchlists.find(w => w.id === id);
  };

  const isStockInAnyWatchlist = (ticker: string) => {
    return watchlists.some(watchlist => 
      watchlist.stocks.some(stock => stock.ticker === ticker)
    );
  };

  const clearAllWatchlists = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      // Create default watchlist
      const defaultWatchlist: Watchlist = {
        id: 'watchlist-1',
        name: 'Watchlist 1',
        stocks: [],
      };
      setWatchlists([defaultWatchlist]);
    } catch (error) {
      console.error('Failed to clear watchlists:', error);
    }
  };

  const value: WatchlistContextType = {
    watchlists,
    loading,
    createWatchlist,
    deleteWatchlist,
    addStockToWatchlist,
    removeStockFromWatchlist,
    getWatchlist,
    isStockInAnyWatchlist,
    clearAllWatchlists,
  };

  return (
    <WatchlistContext.Provider value={value}>
      {children}
    </WatchlistContext.Provider>
  );
};

export const useWatchlist = () => {
  const context = useContext(WatchlistContext);
  if (context === undefined) {
    throw new Error('useWatchlist must be used within a WatchlistProvider');
  }
  return context;
};
