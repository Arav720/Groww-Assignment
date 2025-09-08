import { WatchlistStore, Watchlist, WatchlistItem } from '../types/watchlist';
import { getStorageItem, setStorageItem, removeStorageItem, STORAGE_KEYS } from './mmkv';

class WatchlistManager {
  private async getWatchlistStore(): Promise<WatchlistStore> {
    try {
      const store = await getStorageItem<WatchlistStore>(STORAGE_KEYS.WATCHLISTS);
      if (!store) {
        return { watchlists: [] };
      }
      
      // Validate the store structure
      if (!Array.isArray(store.watchlists)) {
        console.warn('Invalid watchlist store format, resetting...');
        return { watchlists: [] };
      }
      
      return store;
    } catch (error) {
      console.error('Error reading watchlist store:', error);
      return { watchlists: [] };
    }
  }

  private async saveWatchlistStore(store: WatchlistStore): Promise<void> {
    await setStorageItem(STORAGE_KEYS.WATCHLISTS, store);
  }

  async getAllWatchlists(): Promise<Watchlist[]> {
    const store = await this.getWatchlistStore();
    return store.watchlists;
  }

  async getWatchlist(id: string): Promise<Watchlist | null> {
    const store = await this.getWatchlistStore();
    return store.watchlists.find(w => w.id === id) || null;
  }

  async createWatchlist(name: string): Promise<Watchlist> {
    const store = await this.getWatchlistStore();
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

    await this.saveWatchlistStore(store);
    return newWatchlist;
  }

  async addToWatchlist(watchlistId: string, item: Omit<WatchlistItem, 'addedAt'>): Promise<boolean> {
    try {
      const store = await this.getWatchlistStore();
      const watchlist = store.watchlists.find(w => w.id === watchlistId);
      
      if (!watchlist) return false;

      // Validate the item has all required fields
      if (!item.ticker || 
          item.price === undefined || 
          item.change_amount === undefined || 
          item.change_percentage === undefined || 
          item.volume === undefined) {
        console.error('Invalid stock item data:', item);
        return false;
      }

      // Check if item already exists
      const exists = watchlist.items.some(i => i.ticker === item.ticker);
      if (exists) return false;

      watchlist.items.push({
        ...item,
        addedAt: Date.now(),
      });
      watchlist.updatedAt = Date.now();

      await this.saveWatchlistStore(store);
      return true;
    } catch (error) {
      console.error('Error adding to watchlist:', error);
      return false;
    }
  }

  async removeFromWatchlist(watchlistId: string, ticker: string): Promise<boolean> {
    const store = await this.getWatchlistStore();
    const watchlist = store.watchlists.find(w => w.id === watchlistId);
    
    if (!watchlist) return false;

    const initialLength = watchlist.items.length;
    watchlist.items = watchlist.items.filter(item => item.ticker !== ticker);
    
    if (watchlist.items.length !== initialLength) {
      watchlist.updatedAt = Date.now();
      await this.saveWatchlistStore(store);
      return true;
    }

    return false;
  }

  async deleteWatchlist(id: string): Promise<boolean> {
    const store = await this.getWatchlistStore();
    const initialLength = store.watchlists.length;
    store.watchlists = store.watchlists.filter(w => w.id !== id);
    
    if (store.watchlists.length !== initialLength) {
      // Update default if deleted watchlist was default
      if (store.defaultWatchlistId === id) {
        store.defaultWatchlistId = store.watchlists[0]?.id;
      }
      await this.saveWatchlistStore(store);
      return true;
    }

    return false;
  }

  async isInWatchlist(ticker: string): Promise<boolean> {
    const store = await this.getWatchlistStore();
    return store.watchlists.some(watchlist => 
      watchlist.items.some(item => item.ticker === ticker)
    );
  }

  async getWatchlistsContaining(ticker: string): Promise<Watchlist[]> {
    const store = await this.getWatchlistStore();
    return store.watchlists.filter(watchlist =>
      watchlist.items.some(item => item.ticker === ticker)
    );
  }

  async getDefaultWatchlist(): Promise<Watchlist | null> {
    const store = await this.getWatchlistStore();
    if (!store.defaultWatchlistId) return null;
    return await this.getWatchlist(store.defaultWatchlistId);
  }

  async setDefaultWatchlist(id: string): Promise<boolean> {
    const store = await this.getWatchlistStore();
    const watchlist = store.watchlists.find(w => w.id === id);
    
    if (!watchlist) return false;

    store.defaultWatchlistId = id;
    await this.saveWatchlistStore(store);
    return true;
  }

  // Utility function to reset corrupted data
  async resetWatchlistData(): Promise<void> {
    try {
      await removeStorageItem(STORAGE_KEYS.WATCHLISTS);
      console.log('Watchlist data reset successfully');
    } catch (error) {
      console.error('Error resetting watchlist data:', error);
    }
  }
}

export const watchlistManager = new WatchlistManager();