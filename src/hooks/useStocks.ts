import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { apiClient } from '../services/apiClient';
import { CACHE_KEYS } from '../constants/api';

export const useTopGainersLosers = () => {
  return useQuery({
    queryKey: [CACHE_KEYS.TOP_GAINERS_LOSERS],
    queryFn: () => apiClient.getTopGainersLosers(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  gcTime: 30 * 60 * 1000, // 30 minutes
    retry: (failureCount, error: any) => {
      // Don't retry rate limit errors
      if (error?.isRateLimit) return false;
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};

export const useCompanyOverview = (symbol: string) => {
  return useQuery({
    queryKey: [CACHE_KEYS.COMPANY_OVERVIEW, symbol],
    queryFn: () => apiClient.getCompanyOverview(symbol),
    enabled: !!symbol,
    staleTime: 60 * 60 * 1000, // 1 hour
  gcTime: 24 * 60 * 60 * 1000, // 24 hours
    retry: (failureCount, error: any) => {
      if (error?.isRateLimit) return false;
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};

export const useTimeSeriesDaily = (symbol: string) => {
  return useQuery({
    queryKey: [CACHE_KEYS.TIME_SERIES, symbol],
    queryFn: () => apiClient.getTimeSeriesDaily(symbol),
    enabled: !!symbol,
    staleTime: 15 * 60 * 1000, // 15 minutes
  gcTime: 2 * 60 * 60 * 1000, // 2 hours
    retry: (failureCount, error: any) => {
      if (error?.isRateLimit) return false;
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};

export const useSymbolSearch = (keywords: string) => {
  return useQuery({
    queryKey: [CACHE_KEYS.SYMBOL_SEARCH, keywords],
    queryFn: () => apiClient.searchSymbol(keywords),
    enabled: !!keywords && keywords.length > 1,
    staleTime: 60 * 60 * 1000, // 1 hour
  gcTime: 24 * 60 * 60 * 1000, // 24 hours
    retry: (failureCount, error: any) => {
      if (error?.isRateLimit) return false;
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};

// Infinite query for paginated stock lists
export const useInfiniteStocks = (type: 'gainers' | 'losers') => {
  return useInfiniteQuery({
    queryKey: [CACHE_KEYS.TOP_GAINERS_LOSERS, 'infinite', type],
    initialPageParam: 0,
    queryFn: async ({ pageParam = 0 }: { pageParam?: number }) => {
      const data = await apiClient.getTopGainersLosers();
      const stocks = type === 'gainers' ? data.top_gainers : data.top_losers;
      
      // Ensure stocks is an array before slicing
      if (!Array.isArray(stocks)) {
        return {
          data: [],
          nextPage: undefined,
          hasMore: false,
        };
      }
      
      // Simulate pagination (API doesn't support it, so we slice the data)
      const pageSize = 20;
      const start = pageParam * pageSize;
      const end = start + pageSize;
      const pageData = stocks.slice(start, end);
      
      return {
        data: pageData,
        nextPage: end < stocks.length ? pageParam + 1 : undefined,
        hasMore: end < stocks.length,
      };
    },
  getNextPageParam: (lastPage: { nextPage?: number }) => lastPage.nextPage,
    staleTime: 5 * 60 * 1000,
  gcTime: 30 * 60 * 1000,
    retry: (failureCount, error: any) => {
      if (error?.isRateLimit) return false;
      return failureCount < 3;
    },
  });
};