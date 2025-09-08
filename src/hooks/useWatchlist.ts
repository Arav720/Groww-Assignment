import { useState, useCallback, useEffect } from 'react';
import { watchlistManager } from '../store/watchlistStore';
import { Watchlist, WatchlistItem } from '../types/watchlist';

export const useWatchlist = () => {
  const [watchlists, setWatchlists] = useState<Watchlist[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshWatchlists = useCallback(async () => {
    try {
      const allWatchlists = await watchlistManager.getAllWatchlists();
      setWatchlists(allWatchlists);
    } catch (error) {
      console.error('Failed to refresh watchlists:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load watchlists on mount
  useEffect(() => {
    refreshWatchlists();
  }, [refreshWatchlists]);

  const createWatchlist = useCallback(async (name: string) => {
    try {
      const newWatchlist = await watchlistManager.createWatchlist(name);
      await refreshWatchlists();
      return newWatchlist;
    } catch (error) {
      console.error('Failed to create watchlist:', error);
      throw error;
    }
  }, [refreshWatchlists]);

  const addToWatchlist = useCallback(async (
    watchlistId: string, 
    item: Omit<WatchlistItem, 'addedAt'>
  ) => {
    try {
      const success = await watchlistManager.addToWatchlist(watchlistId, item);
      if (success) {
        await refreshWatchlists();
      }
      return success;
    } catch (error) {
      console.error('Failed to add to watchlist:', error);
      return false;
    }
  }, [refreshWatchlists]);

  const removeFromWatchlist = useCallback(async (watchlistId: string, symbol: string) => {
    try {
      const success = await watchlistManager.removeFromWatchlist(watchlistId, symbol);
      if (success) {
        await refreshWatchlists();
      }
      return success;
    } catch (error) {
      console.error('Failed to remove from watchlist:', error);
      return false;
    }
  }, [refreshWatchlists]);

  const deleteWatchlist = useCallback(async (id: string) => {
    try {
      const success = await watchlistManager.deleteWatchlist(id);
      if (success) {
        await refreshWatchlists();
      }
      return success;
    } catch (error) {
      console.error('Failed to delete watchlist:', error);
      return false;
    }
  }, [refreshWatchlists]);

  const isInWatchlist = useCallback(async (symbol: string) => {
    try {
      return await watchlistManager.isInWatchlist(symbol);
    } catch (error) {
      console.error('Failed to check watchlist:', error);
      return false;
    }
  }, []);

  const getWatchlistsContaining = useCallback(async (symbol: string) => {
    try {
      return await watchlistManager.getWatchlistsContaining(symbol);
    } catch (error) {
      console.error('Failed to get watchlists containing symbol:', error);
      return [];
    }
  }, []);

  const getDefaultWatchlist = useCallback(async () => {
    try {
      return await watchlistManager.getDefaultWatchlist();
    } catch (error) {
      console.error('Failed to get default watchlist:', error);
      return null;
    }
  }, []);

  return {
    watchlists,
    loading,
    createWatchlist,
    addToWatchlist,
    removeFromWatchlist,
    deleteWatchlist,
    isInWatchlist,
    getWatchlistsContaining,
    getDefaultWatchlist,
    refreshWatchlists,
  };
};