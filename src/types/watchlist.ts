import { StockItem } from './api';

export interface WatchlistItem extends StockItem {
  addedAt: number;
}

export interface Watchlist {
  id: string;
  name: string;
  items: WatchlistItem[];
  createdAt: number;
  updatedAt: number;
}

export interface WatchlistStore {
  watchlists: Watchlist[];
  defaultWatchlistId?: string;
}