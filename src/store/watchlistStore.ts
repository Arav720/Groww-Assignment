import { WatchlistStore, Watchlist, WatchlistItem } from '../types/watchlist';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from './mmkv';

class WatchlistManager {
  private getWatchlistStore(): WatchlistStore {
    return getStorageItem<WatchlistStore>(STORAGE_KEYS.WATCHLISTS) || {
      watchlists: [],
    };
  }

  private saveWatchlistStore(store: WatchlistStore): void {
    setStorageItem(STORAGE_KEYS.WATCHLISTS, store);
  }

  getAllWatchlists(): Watchlist[] {
    return this.getWatchlistStore().watchlists;
  }

  getWatchlist(id: string): Watchlist | null {
    const store = this.getWatchlistStore();
    return store.watchlists.find(w => w.id === id) || null;
  }

  createWatchlist(name: string): Watchlist {
    const store = this.getWatchlistStore();
    const newWatchlist: Watchlist = {
      id: Date.now().toString(),
      name,
      items: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    store.watchlists.push(newWatchlist);
    
    // Set as default if it's the first watchlist
    if (store.watchlists.length === 1) {
      store.defaultWatchlistId = newWatchlist.id;
    }

    this.saveWatchlistStore(store);
    return newWatchlist;
  }

  addToWatchlist(watchlistId: string, item: Omit<WatchlistItem, 'addedAt'>): boolean {
    const store = this.getWatchlistStore();
    const watchlist = store.watchlists.find(w => w.id === watchlistId);
    
    if (!watchlist) return false;

    // Check if item already exists
    const exists = watchlist.items.some(i => i.symbol === item.symbol);
    if (exists) return false;

    watchlist.items.push({
      ...item,
      addedAt: Date.now(),
    });
    watchlist.updatedAt = Date.now();

    this.saveWatchlistStore(store);
    return true;
  }

  removeFromWatchlist(watchlistId: string, symbol: string): boolean {
    const store = this.getWatchlistStore();
    const watchlist = store.watchlists.find(w => w.id === watchlistId);
    
    if (!watchlist) return false;

    const initialLength = watchlist.items.length;
    watchlist.items = watchlist.items.filter(item => item.symbol !== symbol);
    
    if (watchlist.items.length !== initialLength) {
      watchlist.updatedAt = Date.now();
      this.saveWatchlistStore(store);
      return true;
    }

    return false;
  }

  deleteWatchlist(id: string): boolean {
    const store = this.getWatchlistStore();
    const initialLength = store.watchlists.length;
    store.watchlists = store.watchlists.filter(w => w.id !== id);
    
    if (store.watchlists.length !== initialLength) {
      // Update default if deleted watchlist was default
      if (store.defaultWatchlistId === id) {
        store.defaultWatchlistId = store.watchlists[0]?.id;
      }
      this.saveWatchlistStore(store);
      return true;
    }

    return false;
  }

  isInWatchlist(symbol: string): boolean {
    const store = this.getWatchlistStore();
    return store.watchlists.some(watchlist => 
      watchlist.items.some(item => item.symbol === symbol)
    );
  }

  getWatchlistsContaining(symbol: string): Watchlist[] {
    const store = this.getWatchlistStore();
    return store.watchlists.filter(watchlist =>
      watchlist.items.some(item => item.symbol === symbol)
    );
  }

  getDefaultWatchlist(): Watchlist | null {
    const store = this.getWatchlistStore();
    if (!store.defaultWatchlistId) return null;
    return this.getWatchlist(store.defaultWatchlistId);
  }

  setDefaultWatchlist(id: string): boolean {
    const store = this.getWatchlistStore();
    const watchlist = store.watchlists.find(w => w.id === id);
    
    if (!watchlist) return false;

    store.defaultWatchlistId = id;
    this.saveWatchlistStore(store);
    return true;
  }
}

export const watchlistManager = new WatchlistManager();