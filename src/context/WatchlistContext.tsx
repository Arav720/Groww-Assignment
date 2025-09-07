import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StockItem } from '../types/api';

export interface Watchlist {
  id: string;
  name: string;
  stocks: StockItem[];
}

interface WatchlistContextType {
  watchlists: Watchlist[];
  createWatchlist: (name: string) => void;
  deleteWatchlist: (id: string) => void;
  addStockToWatchlist: (watchlistId: string, stock: StockItem) => void;
  removeStockFromWatchlist: (watchlistId: string, ticker: string) => void;
  getWatchlist: (id: string) => Watchlist | undefined;
  isStockInAnyWatchlist: (ticker: string) => boolean;
}

const WatchlistContext = createContext<WatchlistContextType | undefined>(undefined);

const STORAGE_KEY = 'watchlists';

export const WatchlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [watchlists, setWatchlists] = useState<Watchlist[]>([]);

  // Load watchlists from storage on mount
  useEffect(() => {
    loadWatchlists();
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
        setWatchlists(parsed);
      } else {
        // Create default watchlist if none exist
        const defaultWatchlist: Watchlist = {
          id: 'watchlist-1',
          name: 'Watchlist 1',
          stocks: [],
        };
        setWatchlists([defaultWatchlist]);
      }
    } catch (error) {
      console.error('Failed to load watchlists:', error);
      // Create default watchlist on error
      const defaultWatchlist: Watchlist = {
        id: 'watchlist-1',
        name: 'Watchlist 1',
        stocks: [],
      };
      setWatchlists([defaultWatchlist]);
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
    setWatchlists(prev => prev.map(watchlist => {
      if (watchlist.id === watchlistId) {
        // Check if stock already exists
        const exists = watchlist.stocks.some(s => s.ticker === stock.ticker);
        if (!exists) {
          return {
            ...watchlist,
            stocks: [...watchlist.stocks, stock],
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

  const value: WatchlistContextType = {
    watchlists,
    createWatchlist,
    deleteWatchlist,
    addStockToWatchlist,
    removeStockFromWatchlist,
    getWatchlist,
    isStockInAnyWatchlist,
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
