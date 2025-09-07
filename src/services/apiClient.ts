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
  private async makeRequest<T>(params: Record<string, string>): Promise<T> {
    // Check rate limits
    const rateLimitCheck = rateLimiter.canMakeRequest();
    if (!rateLimitCheck.allowed) {
      const error: ApiError = {
        message: rateLimitCheck.reason || 'Rate limit exceeded',
        isRateLimit: true,
      };
      throw error;
    }

    // Add throttling delay
    await rateLimiter.throttleRequest();

    try {
      const response: AxiosResponse<T> = await axios.get(API_CONFIG.BASE_URL, {
        params: {
          ...params,
          apikey: API_CONFIG.API_KEY,
        },
        timeout: 10000,
      });

      // Record successful request
      rateLimiter.recordRequest();

      // Check for API error responses
      if (typeof response.data === 'object' && response.data !== null) {
        const data = response.data as any;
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
    // Fetch intraday data for popular stocks and calculate gainers/losers
    const symbols = API_CONFIG.POPULAR_STOCKS.slice(0, 20);
    const stockItems: StockItem[] = [];
    for (const symbol of symbols) {
      try {
        const data = await this.makeRequest<any>({
          function: API_CONFIG.ENDPOINTS.TIME_SERIES_INTRADAY,
          symbol: symbol.toUpperCase(),
          interval: '5min',
          outputsize: 'compact',
        });
        const series = data['Time Series (5min)'];
        if (!series) continue;
        const times = Object.keys(series).sort().reverse();
        const latest = series[times[0]];
        const prev = series[times[1]];
        if (!latest || !prev) continue;
        const price = latest['4. close'];
        const prevPrice = prev['4. close'];
        const change = (parseFloat(price) - parseFloat(prevPrice)).toFixed(2);
        const changePct = ((parseFloat(change) / parseFloat(prevPrice)) * 100).toFixed(2) + '%';
        stockItems.push({
          ticker: symbol,
          price,
          change_amount: change,
          change_percentage: changePct,
          volume: latest['5. volume'],
          logo: logoService.getLogoUrl(symbol),
        });
      } catch (error) {
        // Continue with other symbols even if one fails
        console.warn(`Failed to fetch intraday for ${symbol}:`, error);
      }
    }
    // Sort by change percentage to get gainers and losers
    const sortedByChange = [...stockItems].sort((a, b) => {
      const aChange = parseFloat(a.change_percentage.replace('%', ''));
      const bChange = parseFloat(b.change_percentage.replace('%', ''));
      return bChange - aChange; // Descending order
    });
    const gainers = sortedByChange.filter(stock => parseFloat(stock.change_percentage.replace('%', '')) > 0);
    const losers = sortedByChange.filter(stock => parseFloat(stock.change_percentage.replace('%', '')) < 0);
    losers.sort((a, b) => {
      const aChange = parseFloat(a.change_percentage.replace('%', ''));
      const bChange = parseFloat(b.change_percentage.replace('%', ''));
      return aChange - bChange;
    });
    return {
      top_gainers: gainers.slice(0, 10),
      top_losers: losers.slice(0, 10),
      most_actively_traded: [...stockItems].sort((a, b) => parseInt(b.volume, 10) - parseInt(a.volume, 10)).slice(0, 10),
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