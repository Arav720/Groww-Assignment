import axios, { AxiosResponse } from 'axios';
import { API_CONFIG } from '../constants/api';
import { rateLimiter } from './rateLimiter';
import { 
  TopGainersLosersResponse, 
  CompanyOverview, 
  TimeSeriesDaily, 
  SymbolSearchResponse,
  StockItem,
  ApiError 
} from '../types/api';
import { logoService } from './logoService';

class ApiClient {
  private async checkNetworkConnection(): Promise<boolean> {
    try {
      // Simple network check by making a quick request
      const response = await axios.get('https://httpbin.org/status/200', { 
        timeout: 3000 
      });
      return response.status === 200;
    } catch (error) {
      return false;
    }
  }

  private async makeRequest<T>(params: Record<string, string>): Promise<T> {
    // Temporarily disable rate limiting for debugging
    // const rateLimitCheck = rateLimiter.canMakeRequest();
    // if (!rateLimitCheck.allowed) {
    //   const error: ApiError = {
    //     message: rateLimitCheck.reason || 'Rate limit exceeded',
    //     isRateLimit: true,
    //   };
    //   throw error;
    // }

    // Temporarily disable throttling
    // await rateLimiter.throttleRequest();

    try {
      // Only log in development mode and reduce verbosity
      if (__DEV__) {
        console.log('📡 Making API request:', params.function);
      }
      
      const response: AxiosResponse<T> = await axios.get(API_CONFIG.BASE_URL, {
        params: {
          ...params,
          apikey: API_CONFIG.API_KEY,
        },
        timeout: 15000, // Increased timeout
      });

      if (__DEV__) {
        console.log('✅ API Response status:', response.status);
      }

      // Record successful request (commented out for debugging)
      // rateLimiter.recordRequest();

      // Check for API error responses
      if (typeof response.data === 'object' && response.data !== null) {
        const data = response.data as any;
        
        // Check for rate limit INFORMATION message (this is what you're getting!)
        if (data.Information && data.Information.includes('rate limit')) {
          const error: ApiError = {
            message: 'Daily API rate limit exceeded (25 requests/day). Using mock data for development.',
            isRateLimit: true,
          };
          throw error;
        }
        
        if (data.Note && data.Note.includes('rate limit')) {
          const error: ApiError = {
            message: 'API rate limit exceeded',
            isRateLimit: true,
          };
          throw error;
        }
        if (data.Error || data['Error Message']) {
          const error: ApiError = {
            message: data.Error || data['Error Message'],
          };
          throw error;
        }
      }

      return response.data;
    } catch (error: any) {
      if (error.isRateLimit) {
        throw error;
      }

      const apiError: ApiError = {
        message: error.response?.data?.message || error.message || 'Network error',
        code: error.response?.status?.toString(),
      };
      throw apiError;
    }
  }

  async getTopGainersLosers(): Promise<TopGainersLosersResponse> {
    try {
      if (__DEV__) {
        console.log('📈 Fetching stock market data...');
      }
      
      const data = await this.makeRequest<any>({
        function: 'TOP_GAINERS_LOSERS',
      });

      // Check if we got rate limit response instead of real data
      if (data.Information && data.Information.includes('rate limit')) {
        if (__DEV__) {
          console.log('⚡ Rate limit detected, using mock data for development');
        }
        return this.getMockData();
      }

      // Transform the API response to match our interface (do NOT set logo for real data)
      const transformStock = (item: any): StockItem => ({
        ticker: item.ticker,
        price: item.price,
        change_amount: item.change_amount,
        change_percentage: item.change_percentage,
        volume: item.volume,
        name: item.name,
        // logo intentionally omitted for real data
      });

      return {
        top_gainers: (data.top_gainers || []).map(transformStock),
        top_losers: (data.top_losers || []).map(transformStock),
        most_actively_traded: (data.most_actively_traded || []).map(transformStock),
      };
    } catch (error) {
      console.error('Error fetching top gainers/losers:', error);
      
      // If it's a rate limit error, use mock data instead of throwing
      if ((error as ApiError).isRateLimit) {
        console.log('Using mock data due to rate limit');
        return this.getMockData();
      }
      
      throw error;
    }
  }

  private getMockData(): TopGainersLosersResponse {
    console.log('🎭 Using realistic mock data for development');
    
    const mockGainers: StockItem[] = [
      {
        ticker: "MSFT",
        name: "Microsoft Corporation",
        price: "429.33",
        change_amount: "19.93",
        change_percentage: "4.86%",
        volume: "31069162",
        logo: logoService.getLogoUrl("MSFT"),
      },
      {
        ticker: "GOOGL",
        name: "Alphabet Inc.",
        price: "173.90",
        change_amount: "8.89",
        change_percentage: "5.38%",
        volume: "26058994",
        logo: logoService.getLogoUrl("GOOGL"),
      },
      {
        ticker: "ADBE",
        name: "Adobe Inc.",
        price: "516.51",
        change_amount: "26.53",
        change_percentage: "5.41%",
        volume: "8008741",
        logo: logoService.getLogoUrl("ADBE"),
      },
      {
        ticker: "NFLX",
        name: "Netflix Inc.",
        price: "721.33",
        change_amount: "35.76",
        change_percentage: "5.21%",
        volume: "5348339",
        logo: logoService.getLogoUrl("NFLX"),
      },
      {
        ticker: "CRM",
        name: "Salesforce Inc.",
        price: "314.20",
        change_amount: "12.73",
        change_percentage: "4.22%",
        volume: "8509379",
        logo: logoService.getLogoUrl("CRM"),
      },
      {
        ticker: "PYPL",
        name: "PayPal Holdings Inc.",
        price: "78.45",
        change_amount: "3.60",
        change_percentage: "4.81%",
        volume: "21394155",
        logo: logoService.getLogoUrl("PYPL"),
      },
      {
        ticker: "PAPL",
        name: "Pineapple Energy Inc",
        price: "6.67",
        change_amount: "2.53",
        change_percentage: "61.11%",
        volume: "62736966",
        logo: logoService.getLogoUrl("PAPL"),
      },
      {
        ticker: "AAPL",
        name: "Apple Inc",
        price: "175.43",
        change_amount: "8.21",
        change_percentage: "4.91%",
        volume: "52345678",
        logo: logoService.getLogoUrl("AAPL"),
      },
      {
        ticker: "TSLA",
        name: "Tesla Inc",
        price: "350.84",
        change_amount: "12.31",
        change_percentage: "3.64%",
        volume: "108277649",
        logo: logoService.getLogoUrl("TSLA"),
      },
      {
        ticker: "NVDA",
        name: "NVIDIA Corporation",
        price: "167.02",
        change_amount: "5.64",
        change_percentage: "3.49%",
        volume: "221264496",
        logo: logoService.getLogoUrl("NVDA"),
      },
    ];

    const mockLosers: StockItem[] = [
      {
        ticker: "YAAS",
        name: "YAS Global Corp",
        price: "0.1025",
        change_amount: "-0.1821",
        change_percentage: "-63.98%",
        volume: "91442683",
        logo: logoService.getLogoUrl("YAAS"),
      },
      {
        ticker: "WLDSW",
        name: "Wearable Devices Ltd",
        price: "1.65",
        change_amount: "-1.27",
        change_percentage: "-43.49%",
        volume: "2491",
        logo: logoService.getLogoUrl("WLDSW"),
      },
      {
        ticker: "IBG",
        name: "Intelligent Bio Solutions",
        price: "0.3604",
        change_amount: "-0.1945",
        change_percentage: "-35.05%",
        volume: "2125506",
        logo: logoService.getLogoUrl("IBG"),
      },
      {
        ticker: "SUPX",
        name: "Supernova Corp",
        price: "49.51",
        change_amount: "-18.49",
        change_percentage: "-27.19%",
        volume: "345822",
        logo: logoService.getLogoUrl("SUPX"),
      },
      {
        ticker: "MGIH",
        name: "MGI Holdings Inc",
        price: "1.59",
        change_amount: "-0.54",
        change_percentage: "-25.35%",
        volume: "265749",
        logo: logoService.getLogoUrl("MGIH"),
      },
      {
        ticker: "CURV",
        name: "Torrid Holdings Inc",
        price: "1.785",
        change_amount: "-0.595",
        change_percentage: "-25.00%",
        volume: "6145321",
        logo: logoService.getLogoUrl("CURV"),
      },
      {
        ticker: "AIHS",
        price: "2.38",
        change_amount: "-0.77",
        change_percentage: "-24.44%",
        volume: "1374899",
        logo: logoService.getLogoUrl("AIHS"),
      },
      {
        ticker: "TRON",
        price: "2.7",
        change_amount: "-0.8",
        change_percentage: "-22.86%",
        volume: "5126839",
        logo: logoService.getLogoUrl("TRON"),
      },
      {
        ticker: "META",
        price: "298.45",
        change_amount: "-12.34",
        change_percentage: "-3.97%",
        volume: "23456789",
        logo: logoService.getLogoUrl("META"),
      },
      {
        ticker: "AMZN",
        price: "142.87",
        change_amount: "-7.23",
        change_percentage: "-4.82%",
        volume: "31234567",
        logo: logoService.getLogoUrl("AMZN"),
      },
    ];

    const mockActive: StockItem[] = [
      {
        ticker: "INTC",
        name: "Intel Corporation",
        price: "24.65",
        change_amount: "0.69",
        change_percentage: "2.88%",
        volume: "562628623",
        logo: logoService.getLogoUrl("INTC"),
      },
      {
        ticker: "AMD",
        name: "Advanced Micro Devices",
        price: "143.68",
        change_amount: "2.38",
        change_percentage: "1.68%",
        volume: "248478280",
        logo: logoService.getLogoUrl("AMD"),
      },
      {
        ticker: "NVDA",
        price: "167.02",
        change_amount: "-4.64",
        change_percentage: "-2.70%",
        volume: "221264496",
        logo: logoService.getLogoUrl("NVDA"),
      },
      {
        ticker: "ORCL",
        name: "Oracle Corporation",
        price: "185.43",
        change_amount: "3.76",
        change_percentage: "2.07%",
        volume: "206058994",
        logo: logoService.getLogoUrl("ORCL"),
      },
      {
        ticker: "UBER",
        name: "Uber Technologies Inc.",
        price: "68.30",
        change_amount: "1.215",
        change_percentage: "1.81%",
        volume: "101896908",
        logo: logoService.getLogoUrl("UBER"),
      },
    ];

    return {
      top_gainers: mockGainers,
      top_losers: mockLosers,
      most_actively_traded: mockActive,
    };
  }

  async getCompanyOverview(symbol: string): Promise<CompanyOverview> {
    return this.makeRequest<CompanyOverview>({
      function: API_CONFIG.ENDPOINTS.OVERVIEW,
      symbol: symbol.toUpperCase(),
    });
  }

  async getTimeSeriesDaily(symbol: string): Promise<TimeSeriesDaily> {
    return this.makeRequest<TimeSeriesDaily>({
      function: API_CONFIG.ENDPOINTS.TIME_SERIES_DAILY,
      symbol: symbol.toUpperCase(),
    });
  }

  async searchSymbol(keywords: string): Promise<SymbolSearchResponse> {
    return this.makeRequest<SymbolSearchResponse>({
      function: API_CONFIG.ENDPOINTS.SYMBOL_SEARCH,
      keywords,
    });
  }

  getRemainingRequests() {
    return rateLimiter.getRemainingRequests();
  }

  getNextResetTime() {
    return rateLimiter.getNextResetTime();
  }
}

export const apiClient = new ApiClient();

// Export individual methods for easier usage
export const getTopGainersLosers = () => apiClient.getTopGainersLosers();
export const getCompanyOverview = (symbol: string) => apiClient.getCompanyOverview(symbol);
export const getTimeSeriesDaily = (symbol: string) => apiClient.getTimeSeriesDaily(symbol);
export const searchSymbol = (keywords: string) => apiClient.searchSymbol(keywords);