import { useState, useCallback } from 'react';
import { watchlistManager } from '../store/watchlistStore';
import { Watchlist, WatchlistItem } from '../types/watchlist';

export const useWatchlist = () => {
  const [watchlists, setWatchlists] = useState<Watchlist[]>(() => 
    watchlistManager.getAllWatchlists()
  );

  const refreshWatchlists = useCallback(() => {
    setWatchlists(watchlistManager.getAllWatchlists());
  }, []);

  const createWatchlist = useCallback((name: string) => {
    const newWatchlist = watchlistManager.createWatchlist(name);
    refreshWatchlists();
    return newWatchlist;
  }, [refreshWatchlists]);

  const addToWatchlist = useCallback((
    watchlistId: string, 
    item: Omit<WatchlistItem, 'addedAt'>
  ) => {
    const success = watchlistManager.addToWatchlist(watchlistId, item);
    if (success) {
      refreshWatchlists();
    }
    return success;
  }, [refreshWatchlists]);

  const removeFromWatchlist = useCallback((watchlistId: string, symbol: string) => {
    const success = watchlistManager.removeFromWatchlist(watchlistId, symbol);
    if (success) {
      refreshWatchlists();
    }
    return success;
  }, [refreshWatchlists]);

  const deleteWatchlist = useCallback((id: string) => {
    const success = watchlistManager.deleteWatchlist(id);
    if (success) {
      refreshWatchlists();
    }
    return success;
  }, [refreshWatchlists]);

  const isInWatchlist = useCallback((symbol: string) => {
    return watchlistManager.isInWatchlist(symbol);
  }, []);

  const getWatchlistsContaining = useCallback((symbol: string) => {
    return watchlistManager.getWatchlistsContaining(symbol);
  }, []);

  const getDefaultWatchlist = useCallback(() => {
    return watchlistManager.getDefaultWatchlist();
  }, []);

  return {
    watchlists,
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