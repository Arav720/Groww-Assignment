import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { getCompanyOverview } from '../services/apiClient';
import { StockItem } from '../types/api';

export const useStockPreloader = (stocks: StockItem[]) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (stocks.length === 0) return;

    const prefetchCompanyDetails = async () => {
      // Get top 10 stocks to prefetch (most likely to be viewed)
      const topStocks = stocks.slice(0, 10);
      
      for (const stock of topStocks) {
        const symbol = stock.ticker;
        
        // Only prefetch if not already cached
        const existingData = queryClient.getQueryData(['company', symbol]);
        if (existingData) continue;

        try {
          // Prefetch with longer cache time
          await queryClient.prefetchQuery({
            queryKey: ['company', symbol],
            queryFn: () => getCompanyOverview(symbol),
            staleTime: 24 * 60 * 60 * 1000, // 24 hours for prefetched data
            gcTime: 48 * 60 * 60 * 1000, // Keep in cache for 48 hours
          });

          // Add delay to respect rate limits (Alpha Vantage: 25 calls/min)
          await new Promise(resolve => setTimeout(resolve, 2500)); // 2.5 seconds between calls
        } catch (error) {
          console.log(`Failed to prefetch ${symbol}:`, error);
          // Continue with next symbol on error
        }
      }
    };

    // Delay initial prefetch to not interfere with main data loading
    const timer = setTimeout(prefetchCompanyDetails, 3000);
    
    return () => clearTimeout(timer);
  }, [stocks, queryClient]);

  return null;
};
