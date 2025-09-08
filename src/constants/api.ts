export const API_CONFIG = {
  BASE_URL: 'https://www.alphavantage.co/query',
  API_KEY: '0CW498ZCE26J6K4S',
  RATE_LIMITS: {
    FREE_TIER: {
      REQUESTS_PER_MINUTE: 2, // Even more conservative - only 2 per minute
      REQUESTS_PER_DAY: 25,   // Reduced daily limit to be very safe
    },
  },
  ENDPOINTS: {
    OVERVIEW: 'OVERVIEW',
    TIME_SERIES_DAILY: 'TIME_SERIES_DAILY',
    TIME_SERIES_INTRADAY: 'TIME_SERIES_INTRADAY',
    SYMBOL_SEARCH: 'SYMBOL_SEARCH',
    QUOTE: 'GLOBAL_QUOTE',
  },
  // Popular stocks to track for gainers/losers
  POPULAR_STOCKS: [
    'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA',
    'META', 'NVDA', 'NFLX', 'ADBE', 'CRM',
    'PYPL', 'INTC', 'AMD', 'ORCL', 'IBM',
    'UBER', 'LYFT', 'ZOOM', 'SPOT', 'SQ'
  ],
} as const;

// Logo API configuration
export const LOGO_API = {
  BASE_URL: 'https://logo.clearbit.com',
  SYMBOL_TO_DOMAIN: {
    'AAPL': 'apple.com',
    'MSFT': 'microsoft.com',
    'GOOGL': 'google.com',
    'AMZN': 'amazon.com',
    'TSLA': 'tesla.com',
    'META': 'meta.com',
    'NVDA': 'nvidia.com',
    'NFLX': 'netflix.com',
    'ADBE': 'adobe.com',
    'CRM': 'salesforce.com',
    'PYPL': 'paypal.com',
    'INTC': 'intel.com',
    'AMD': 'amd.com',
    'ORCL': 'oracle.com',
    'IBM': 'ibm.com',
    'UBER': 'uber.com',
    'LYFT': 'lyft.com',
    'ZOOM': 'zoom.us',
    'SPOT': 'spotify.com',
    'SQ': 'squareup.com',
  } as const,
} as const;

export const CACHE_KEYS = {
  TOP_GAINERS_LOSERS: 'top_gainers_losers',
  COMPANY_OVERVIEW: 'company_overview',
  TIME_SERIES: 'time_series',
  SYMBOL_SEARCH: 'symbol_search',
  RATE_LIMIT_COUNT: 'rate_limit_count',
  RATE_LIMIT_RESET: 'rate_limit_reset',
} as const;