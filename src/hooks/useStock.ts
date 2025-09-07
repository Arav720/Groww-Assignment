import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { apiClient } from '../services/apiClient';
import { CACHE_KEYS } from '../constants/api';
import { StockItem } from '../types/api';

export const useTopGainersLosers = () => {
  return useQuery({
    queryKey: [CACHE_KEYS.TOP_GAINERS_LOSERS],
    queryFn: () => apiClient.getTopGainersLosers(),
    staleTime: 30 * 60 * 1000, // 30 minutes - much longer cache
    gcTime: 2 * 60 * 60 * 1000, // 2 hours - keep in memory longer
    retry: (failureCount, error: any) => {
      // Don't retry rate limit errors
      if (error?.isRateLimit) return false;
      return failureCount < 2; // Reduce retries
    },
    retryDelay: (attemptIndex) => Math.min(5000 * 2 ** attemptIndex, 60000), // Longer delays
    refetchOnWindowFocus: false, // Don't refetch on window focus
    refetchOnMount: false, // Don't refetch on component mount if data exists
  });
};

export const useCompanyOverview = (symbol: string) => {
  return useQuery({
    queryKey: [CACHE_KEYS.COMPANY_OVERVIEW, symbol],
    queryFn: () => apiClient.getCompanyOverview(symbol),
    enabled: !!symbol,
    staleTime: 4 * 60 * 60 * 1000, // 4 hours - company data changes rarely
    gcTime: 24 * 60 * 60 * 1000, // 24 hours
    retry: (failureCount, error: any) => {
      if (error?.isRateLimit) return false;
      return failureCount < 2;
    },
    retryDelay: (attemptIndex) => Math.min(5000 * 2 ** attemptIndex, 60000),
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });
};

export const useTimeSeriesDaily = (symbol: string) => {
  return useQuery({
    queryKey: [CACHE_KEYS.TIME_SERIES, symbol],
    queryFn: () => apiClient.getTimeSeriesDaily(symbol),
    enabled: !!symbol,
    staleTime: 60 * 60 * 1000, // 1 hour - stock data can be cached longer
    gcTime: 4 * 60 * 60 * 1000, // 4 hours
    retry: (failureCount, error: any) => {
      if (error?.isRateLimit) return false;
      return failureCount < 2;
    },
    retryDelay: (attemptIndex) => Math.min(5000 * 2 ** attemptIndex, 60000),
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });
};

export const useSymbolSearch = (keywords: string) => {
  return useQuery({
    queryKey: [CACHE_KEYS.SYMBOL_SEARCH, keywords],
    queryFn: () => apiClient.searchSymbol(keywords),
    enabled: !!keywords && keywords.length > 1,
    staleTime: 2 * 60 * 60 * 1000, // 2 hours - search results don't change often
    gcTime: 24 * 60 * 60 * 1000, // 24 hours
    retry: (failureCount, error: any) => {
      if (error?.isRateLimit) return false;
      return failureCount < 2;
    },
    retryDelay: (attemptIndex) => Math.min(5000 * 2 ** attemptIndex, 60000),
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });
};

// Infinite query for paginated stock lists
export const useInfiniteStocks = (type: 'gainers' | 'losers') => {
  return useInfiniteQuery<
    { data: StockItem[]; nextPage?: number; hasMore: boolean },
    Error
  >({
    queryKey: [CACHE_KEYS.TOP_GAINERS_LOSERS, 'infinite', type],
    initialPageParam: 0,
    queryFn: async (context) => {
      const pageParam = (context.pageParam ?? 0) as number;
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
    getNextPageParam: (lastPage) => lastPage.nextPage,
    staleTime: 30 * 60 * 1000, // 30 minutes
    gcTime: 2 * 60 * 60 * 1000, // 2 hours
    retry: (failureCount, error: any) => {
      if (error?.isRateLimit) return false;
      return failureCount < 2;
    },
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });
};