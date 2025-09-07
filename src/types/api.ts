export interface StockItem {
  ticker: string;
  price: string;
  change_amount: string;
  change_percentage: string;
  volume: string;
  logo?: string; // Add logo field
  name?: string; // Add company name field
}

export interface TopGainersLosersResponse {
  top_gainers: StockItem[];
  top_losers: StockItem[];
  most_actively_traded: StockItem[];
}

export interface CompanyOverview {
  Symbol: string;
  AssetType: string;
  Name: string;
  Description: string;
  Exchange?: string;
  Currency?: string;
  Country?: string;
  Sector?: string;
  Industry?: string;
  Address?: string;
  FullTimeEmployees?: string;
  FiscalYearEnd?: string;
  LatestQuarter?: string;
  MarketCapitalization: string;
  EBITDA?: string;
  PERatio?: string;
  PEGRatio?: string;
  BookValue?: string;
  DividendPerShare?: string;
  DividendYield?: string;
  EPS?: string;
  RevenuePerShareTTM?: string;
  ProfitMargin?: string;
  OperatingMarginTTM?: string;
  ReturnOnAssetsTTM?: string;
  ReturnOnEquityTTM?: string;
  RevenueTTM?: string;
  GrossProfitTTM?: string;
  DilutedEPSTTM?: string;
  QuarterlyEarningsGrowthYOY?: string;
  QuarterlyRevenueGrowthYOY?: string;
  AnalystTargetPrice?: string;
  TrailingPE?: string;
  ForwardPE?: string;
  PriceToSalesRatioTTM?: string;
  PriceToBookRatio?: string;
  EVToRevenue?: string;
  EVToEBITDA?: string;
  Beta?: string;
  '52WeekHigh'?: string;
  '52WeekLow'?: string;
  '50DayMovingAverage'?: string;
  '200DayMovingAverage'?: string;
  SharesOutstanding?: string;
  SharesFloat?: string;
  SharesShort?: string;
  SharesShortPriorMonth?: string;
  ShortRatio?: string;
  ShortPercentOutstanding?: string;
  ShortPercentFloat?: string;
  PercentInsiders?: string;
  PercentInstitutions?: string;
  ForwardAnnualDividendRate?: string;
  ForwardAnnualDividendYield?: string;
  PayoutRatio?: string;
  DividendDate?: string;
  ExDividendDate?: string;
  LastSplitFactor?: string;
  LastSplitDate?: string;
}

export interface TimeSeriesDaily {
  'Time Series (Daily)': {
    [date: string]: {
      '1. open': string;
      '2. high': string;
      '3. low': string;
      '4. close': string;
      '5. volume': string;
    };
  };
}

export interface SymbolSearchMatch {
  '1. symbol': string;
  '2. name': string;
  '3. type': string;
  '4. region': string;
  '5. marketOpen': string;
  '6. marketClose': string;
  '7. timezone': string;
  '8. currency': string;
  '9. matchScore': string;
}

export interface SymbolSearchResponse {
  bestMatches: SymbolSearchMatch[];
}

export interface GlobalQuoteResponse {
  'Global Quote': {
    '01. symbol': string;
    '02. open': string;
    '03. high': string;
    '04. low': string;
    '05. price': string;
    '06. volume': string;
    '07. latest trading day': string;
    '08. previous close': string;
    '09. change': string;
    '10. change percent': string;
  };
}

export interface RateLimitInfo {
  count: number;
  resetTime: number;
  dailyCount: number;
  dailyResetTime: number;
}

export interface ApiError {
  message: string;
  code?: string;
  isRateLimit?: boolean;
  isNetworkError?: boolean;
}