import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { getCompanyOverview } from '../services/apiClient';
import { StockItem } from '../types/api';

export const useStockPreloader = (stocks: StockItem[]) => {
  const queryClient = useQueryClient();
  const prefetchedCountRef = useRef(0);
  const maxPrefetchRef = useRef(2); // Only prefetch top 2 stocks to conserve API calls

  useEffect(() => {
    if (stocks.length === 0) return;

    const prefetchCompanyDetails = async () => {
      // Get only top 2 stocks to minimize API usage
      const topStocks = stocks.slice(0, maxPrefetchRef.current);
      
      console.log(`🚀 Starting smart preload for ${topStocks.length} top stocks`);
      
      for (let i = 0; i < topStocks.length; i++) {
        const stock = topStocks[i];
        const symbol = stock.ticker;
        
        // Only prefetch if not already cached
        const existingData = queryClient.getQueryData(['company', symbol]);
        if (existingData) {
          console.log(`✅ ${symbol} already cached, skipping`);
          continue;
        }

        try {
          console.log(`📡 Prefetching ${symbol} (${i + 1}/${topStocks.length})`);
          
          // Prefetch with aggressive caching
          await queryClient.prefetchQuery({
            queryKey: ['company', symbol],
            queryFn: () => getCompanyOverview(symbol),
            staleTime: 48 * 60 * 60 * 1000, // 48 hours - keep data fresh longer
            gcTime: 7 * 24 * 60 * 60 * 1000, // 7 days in cache
          });

          prefetchedCountRef.current++;
          console.log(`✅ Successfully prefetched ${symbol}`);

          // Conservative delay between requests (35 seconds to be safe with 2/minute limit)
          if (i < topStocks.length - 1) {
            console.log(`⏳ Waiting 35s before next prefetch...`);
            await new Promise(resolve => setTimeout(resolve, 35000));
          }
        } catch (error) {
          console.log(`❌ Failed to prefetch ${symbol}:`, error);
          // If we hit rate limit, stop trying to prefetch more
          if ((error as any)?.isRateLimit) {
            console.log(`🛑 Rate limit hit, stopping prefetch after ${prefetchedCountRef.current} stocks`);
            break;
          }
          // Continue with next symbol on other errors
        }
      }
      
      console.log(`🏁 Preload completed. Successfully prefetched ${prefetchedCountRef.current} companies`);
    };

    // Reset counter when stocks change
    prefetchedCountRef.current = 0;
    
    // Delay initial prefetch to not interfere with main data loading
    const timer = setTimeout(prefetchCompanyDetails, 5000); // Increased delay
    
    return () => {
      clearTimeout(timer);
    };
  }, [stocks, queryClient]);

  return {
    prefetchedCount: prefetchedCountRef.current,
    maxPrefetch: maxPrefetchRef.current,
  };
};
