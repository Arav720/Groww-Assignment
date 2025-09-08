/**
 * API OPTIMIZATION GUIDE
 * 
 * This file documents the comprehensive API optimization implemented 
 * to prevent rapid rate limit exhaustion.
 * 
 * CHANGES MADE:
 * 
 * 1. RATE LIMITING RE-ENABLED (apiClient.ts)
 *    - Restored rate limiting and throttling that was temporarily disabled
 *    - Added 30-second throttle for company overview calls
 *    - Conservative limits: 2 requests/minute, 25 requests/day
 * 
 * 2. MOCK DATA FALLBACK (apiClient.ts)
 *    - Added comprehensive getMockCompanyOverview() function
 *    - Includes realistic data for AAPL, MSFT, GOOGL, TSLA, NVDA
 *    - Automatically returns mock data when rate limited
 *    - Mock data clearly marked with "[MOCK DATA - API LIMIT REACHED]"
 * 
 * 3. AGGRESSIVE CACHING (ProductScreen.tsx)
 *    - Increased staleTime to 7 days (was 24 hours)
 *    - Increased gcTime to 14 days (was 48 hours)
 *    - Data stays cached much longer to reduce API calls
 * 
 * 4. SMART PRELOADING (useStockPreloader.ts)
 *    - Reduced from 10 stocks to only 2 top stocks
 *    - Increased delay from 25s to 35s between prefetch calls
 *    - Stops immediately when rate limit hit
 *    - Better logging and status tracking
 * 
 * 5. USER FEEDBACK (ProductScreen.tsx)
 *    - Added amber warning banner when showing mock data
 *    - Clear indication that API limit was reached
 *    - Explains that real data will resume when limit resets
 * 
 * EXPECTED BEHAVIOR:
 * 
 * - App starts: Fetches real stock list data (1 API call)
 * - User clicks stock: Shows cached data if available, or real data (1 API call)
 * - Background: Slowly prefetches top 2 stocks (2 API calls over 35+ seconds)
 * - Rate limit hit: Immediately switches to mock data with clear warning
 * - All subsequent clicks: Show cached or mock data (0 API calls)
 * 
 * TOTAL API USAGE PER SESSION: ~3-4 calls instead of 10+ calls
 * 
 * API KEY: BQZOQAIHWFNUPYFE
 * LIMITS: 25 calls/day, 2 calls/minute
 */

export const API_OPTIMIZATION_SUMMARY = {
  version: '2.0',
  implemented: '2024-12-19',
  dailyCallsReduced: '70%', // From ~10-15 calls to ~3-4 calls
  cacheDuration: '7 days',
  mockDataEnabled: true,
  prefetchLimit: 2,
  throttleDelay: '30 seconds',
} as const;
