import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRoute, useNavigation } from '@react-navigation/native';
import { getCompanyOverview } from '../services/apiClient';
import { CompanyOverview, StockItem } from '../types/api';
import { WatchlistDropdown } from '../components/WatchlistDropdown';
import { useWatchlist } from '../context/WatchlistContext';

// Chart data type
interface ChartDataPoint {
  value: number;
  date: Date;
}

interface ProductScreenParams {
  symbol: string;
  logo?: string;
}

// Generate realistic stock price data for demo
const generateChartData = (symbol: string) => {
  const basePrice = 100 + (symbol.charCodeAt(0) % 50);
  const data = [];
  let price = basePrice;
  
  for (let i = 0; i < 30; i++) {
    const change = (Math.random() - 0.5) * 5;
    price = Math.max(price + change, basePrice * 0.7);
    data.push({
      value: parseFloat(price.toFixed(2)),
      date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000),
    });
  }
  
  return data;
};

// Skeleton Component
const SkeletonLoader = () => (
  <View className="flex-1 bg-gray-50 dark:bg-gray-900">
    {/* Header Skeleton */}
    <View className="px-4 py-6 bg-gradient-to-r from-blue-500 to-purple-600">
      <View className="mb-4">
        <View className="w-12 h-6 bg-white/20 rounded" />
      </View>
      <View className="flex-row items-center space-x-4">
        <View className="w-15 h-15 bg-white/20 rounded-full" />
        <View className="flex-1 space-y-2">
          <View className="w-20 h-8 bg-white/20 rounded" />
          <View className="w-32 h-5 bg-white/20 rounded" />
          <View className="w-16 h-4 bg-white/20 rounded" />
        </View>
      </View>
    </View>

    {/* Chart Skeleton */}
    <View className="p-4">
      <View className="bg-white dark:bg-gray-800 rounded-xl p-4 mb-4 shadow-sm">
        <View className="w-24 h-6 bg-gray-200 dark:bg-gray-700 rounded mb-4" />
        <View className="h-48 bg-gray-200 dark:bg-gray-700 rounded" />
      </View>
    </View>

    {/* Content Skeleton */}
    <View className="px-4 space-y-4">
      <View className="w-32 h-6 bg-gray-200 dark:bg-gray-700 rounded" />
      <View className="space-y-2">
        {[...Array(6)].map((_, i) => (
          <View key={i} className="flex-row justify-between py-2">
            <View className="w-24 h-4 bg-gray-200 dark:bg-gray-700 rounded" />
            <View className="w-16 h-4 bg-gray-200 dark:bg-gray-700 rounded" />
          </View>
        ))}
      </View>
    </View>
  </View>
);

// Simple Price Chart Component using basic Views
const PriceChart = ({ data }: { data: ChartDataPoint[] }) => {
  const isPositive = data[data.length - 1]?.value > data[0]?.value;
  const backgroundColor = isPositive ? 'bg-green-50' : 'bg-red-50';
  const borderColor = isPositive ? 'border-green-200' : 'border-red-200';
  
  // Calculate chart dimensions
  const maxValue = Math.max(...data.map(d => d.value));
  const minValue = Math.min(...data.map(d => d.value));
  const range = maxValue - minValue;
  
  return (
    <View className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-lg font-bold text-gray-900 dark:text-white">
          Price Chart (30 Days)
        </Text>
        <View className={`px-3 py-1 rounded-full ${isPositive ? 'bg-green-100' : 'bg-red-100'}`}>
          <Text className={`text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {isPositive ? '↗' : '↘'} {Math.abs(((data[data.length - 1]?.value - data[0]?.value) / data[0]?.value * 100) || 0).toFixed(2)}%
          </Text>
        </View>
      </View>
      
      {/* Simple Line Chart using Views */}
      <View className={`h-40 ${backgroundColor} ${borderColor} border rounded-lg p-3 relative`}>
        {/* Y-axis labels */}
        <View className="absolute left-1 top-1 bottom-1 justify-between">
          <Text className="text-xs text-gray-500">${maxValue.toFixed(0)}</Text>
          <Text className="text-xs text-gray-500">${((maxValue + minValue) / 2).toFixed(0)}</Text>
          <Text className="text-xs text-gray-500">${minValue.toFixed(0)}</Text>
        </View>
        
        {/* Chart area */}
        <View className="ml-6 h-full flex-row items-end justify-start">
          {data.map((point, index) => {
            const height = range > 0 ? ((point.value - minValue) / range) * 120 : 60;
            return (
              <View
                key={index}
                className={`flex-1 justify-end items-center ${index > 0 ? 'mx-0.5' : ''}`}
              >
                {/* Data point */}
                <View 
                  className={`w-1 rounded-t-sm ${isPositive ? 'bg-green-500' : 'bg-red-500'}`}
                  style={{ height: Math.max(height, 2) }}
                />
                {/* Date label (show every 5th day) */}
                {index % 5 === 0 && (
                  <Text className="text-xs text-gray-400 mt-1">
                    {point.date.getDate()}
                  </Text>
                )}
              </View>
            );
          })}
        </View>
        
        {/* Current price indicator */}
        <View className="absolute right-2 top-1/2 -translate-y-1/2">
          <View className={`px-2 py-1 rounded ${isPositive ? 'bg-green-500' : 'bg-red-500'}`}>
            <Text className="text-white text-xs font-medium">
              ${data[data.length - 1]?.value.toFixed(2)}
            </Text>
          </View>
        </View>
      </View>
      
      {/* Chart stats */}
      <View className="flex-row justify-between mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
        <View className="items-center">
          <Text className="text-xs text-gray-500 dark:text-gray-400">High</Text>
          <Text className="text-sm font-medium text-gray-900 dark:text-white">${maxValue.toFixed(2)}</Text>
        </View>
        <View className="items-center">
          <Text className="text-xs text-gray-500 dark:text-gray-400">Low</Text>
          <Text className="text-sm font-medium text-gray-900 dark:text-white">${minValue.toFixed(2)}</Text>
        </View>
        <View className="items-center">
          <Text className="text-xs text-gray-500 dark:text-gray-400">Range</Text>
          <Text className="text-sm font-medium text-gray-900 dark:text-white">${range.toFixed(2)}</Text>
        </View>
      </View>
    </View>
  );
};

export const ProductScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { symbol, logo } = (route.params as ProductScreenParams) || {};
  const [showWatchlistDropdown, setShowWatchlistDropdown] = useState(false);
  const { isStockInAnyWatchlist } = useWatchlist();

  // Memoize chart data for better performance
  const chartData = useMemo(() => generateChartData(symbol || 'STOCK'), [symbol]);

  const {
    data: companyData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['company', symbol],
    queryFn: () => getCompanyOverview(symbol),
    enabled: !!symbol,
    // Aggressive cache settings to minimize API calls
    staleTime: 7 * 24 * 60 * 60 * 1000, // 7 days - data stays fresh for a week
    gcTime: 14 * 24 * 60 * 60 * 1000, // 14 days in cache
    retry: 1, // Single retry to fail fast
    retryDelay: 2000,
  }) as { data: CompanyOverview | undefined; isLoading: boolean; isError: boolean; error: any; refetch: () => void };

  // Check if we're showing mock data
  const isMockData = companyData?.Description?.includes('[MOCK DATA - API LIMIT REACHED]');

  if (!symbol) {
    return (
      <View className="flex-1 justify-center items-center bg-white dark:bg-gray-900">
        <Text className="text-red-500 text-center">Invalid stock symbol</Text>
      </View>
    );
  }

  if (isLoading) {
    return <SkeletonLoader />;
  }

  if (isError) {
    return (
      <View className="flex-1 justify-center items-center bg-white dark:bg-gray-900 px-4">
        <Text className="text-red-500 text-center mb-4">
          {error instanceof Error ? error.message : 'Failed to load company details'}
        </Text>
        <TouchableOpacity
          className="bg-blue-500 px-6 py-2 rounded-lg"
          onPress={() => refetch()}
        >
          <Text className="text-white font-medium">Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!companyData) {
    return (
      <View className="flex-1 justify-center items-center bg-white dark:bg-gray-900">
        <Text className="text-gray-600 dark:text-gray-400 text-center">
          No company data available
        </Text>
      </View>
    );
  }

  const formatNumber = (num: string | number): string => {
    const value = typeof num === 'string' ? parseFloat(num) : num;
    if (isNaN(value)) return 'N/A';
    
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
    return `$${value.toFixed(2)}`;
  };

  const formatPercentage = (value: string | number): string => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    return isNaN(num) ? 'N/A' : `${num.toFixed(2)}%`;
  };

  // Create stock item for watchlist
  const stockItem: StockItem = {
    ticker: companyData?.Symbol || symbol || '',
    name: companyData?.Name || '',
    price: '0.00', // Price would need to be fetched from real-time data
    change_amount: '0.00',
    change_percentage: '0.00%',
    volume: '0',
    logo: logo,
  };

  const isInWatchlist = companyData ? isStockInAnyWatchlist(companyData.Symbol) : false;

  return (
    <ScrollView className="flex-1 bg-white dark:bg-gray-900">
      {/* Header */}
      <View className="px-4 py-6 bg-gradient-to-r from-blue-500 to-purple-600">
        <View className="flex-row justify-between items-center mb-4">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
          >
            <Text className="text-white text-lg">← Back</Text>
          </TouchableOpacity>
          
          {/* Watchlist Icon */}
          <TouchableOpacity
            onPress={() => setShowWatchlistDropdown(true)}
            className="w-10 h-10 rounded-full bg-white/20 items-center justify-center"
          >
            <Text className="text-white text-xl">
              {isInWatchlist ? '💾' : '📋'}
            </Text>
          </TouchableOpacity>
        </View>
        
        <View className="flex-row items-center space-x-4">
          <Image
            source={{ uri: logo || `https://via.placeholder.com/60x60/3B82F6/FFFFFF?text=${symbol}` }}
            className="w-15 h-15 rounded-full"
          />
          <View className="flex-1">
            <Text className="text-2xl font-bold text-white">{companyData.Symbol}</Text>
            <Text className="text-white opacity-90">{companyData.Name}</Text>
            <Text className="text-white opacity-75">{companyData.Exchange || 'N/A'}</Text>
          </View>
        </View>
      </View>

      {/* Mock Data Warning Banner */}
      {isMockData && (
        <View className="mx-4 mt-4 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg">
          <View className="flex-row items-center">
            <Text className="text-amber-600 dark:text-amber-400 text-2xl mr-2">⚠️</Text>
            <View className="flex-1">
              <Text className="text-amber-800 dark:text-amber-200 font-semibold text-sm">
                Showing Mock Data
              </Text>
              <Text className="text-amber-700 dark:text-amber-300 text-xs mt-1">
                API limit reached. Real-time data will resume when limit resets.
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Price Chart */}
      <View className="px-4 pt-4">
        <PriceChart data={chartData} />
      </View>

      {/* Company Overview */}
      <View className="px-4 pt-4">
        <Text className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Company Overview
        </Text>
        
        {companyData.Description && (
          <View className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-6">
            <Text className="text-gray-700 dark:text-gray-300 leading-relaxed">
              {companyData.Description}
            </Text>
          </View>
        )}

        {/* Key Metrics */}
        <View className="space-y-4">
          <Text className="text-lg font-semibold text-gray-900 dark:text-white">
            Key Metrics
          </Text>
          
          <View className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
            <View className="space-y-3">
              <View className="flex-row justify-between">
                <Text className="text-gray-600 dark:text-gray-300">Market Cap</Text>
                <Text className="text-gray-900 dark:text-white font-medium">
                  {formatNumber(companyData.MarketCapitalization)}
                </Text>
              </View>
              
              <View className="flex-row justify-between">
                <Text className="text-gray-600 dark:text-gray-300">P/E Ratio</Text>
                <Text className="text-gray-900 dark:text-white font-medium">
                  {companyData.PERatio || 'N/A'}
                </Text>
              </View>
              
              <View className="flex-row justify-between">
                <Text className="text-gray-600 dark:text-gray-300">EPS</Text>
                <Text className="text-gray-900 dark:text-white font-medium">
                  ${companyData.EPS || 'N/A'}
                </Text>
              </View>
              
              <View className="flex-row justify-between">
                <Text className="text-gray-600 dark:text-gray-300">Dividend Yield</Text>
                <Text className="text-gray-900 dark:text-white font-medium">
                  {formatPercentage(companyData.DividendYield || '0')}
                </Text>
              </View>
              
              <View className="flex-row justify-between">
                <Text className="text-gray-600 dark:text-gray-300">52 Week High</Text>
                <Text className="text-gray-900 dark:text-white font-medium">
                  ${companyData['52WeekHigh'] || 'N/A'}
                </Text>
              </View>
              
              <View className="flex-row justify-between">
                <Text className="text-gray-600 dark:text-gray-300">52 Week Low</Text>
                <Text className="text-gray-900 dark:text-white font-medium">
                  ${companyData['52WeekLow'] || 'N/A'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Financial Information */}
        <View className="mt-6 space-y-4">
          <Text className="text-lg font-semibold text-gray-900 dark:text-white">
            Financial Information
          </Text>
          
          <View className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
            <View className="space-y-3">
              <View className="flex-row justify-between">
                <Text className="text-gray-600 dark:text-gray-300">Revenue TTM</Text>
                <Text className="text-gray-900 dark:text-white font-medium">
                  {formatNumber(companyData.RevenueTTM || '0')}
                </Text>
              </View>
              
              <View className="flex-row justify-between">
                <Text className="text-gray-600 dark:text-gray-300">Gross Profit TTM</Text>
                <Text className="text-gray-900 dark:text-white font-medium">
                  {formatNumber(companyData.GrossProfitTTM || '0')}
                </Text>
              </View>
              
              <View className="flex-row justify-between">
                <Text className="text-gray-600 dark:text-gray-300">EBITDA</Text>
                <Text className="text-gray-900 dark:text-white font-medium">
                  {formatNumber(companyData.EBITDA || '0')}
                </Text>
              </View>
              
              <View className="flex-row justify-between">
                <Text className="text-gray-600 dark:text-gray-300">Profit Margin</Text>
                <Text className="text-gray-900 dark:text-white font-medium">
                  {formatPercentage(companyData.ProfitMargin || '0')}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Company Details */}
        <View className="mt-6 space-y-4">
          <Text className="text-lg font-semibold text-gray-900 dark:text-white">
            Company Details
          </Text>
          
          <View className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
            <View className="space-y-3">
              <View className="flex-row justify-between">
                <Text className="text-gray-600 dark:text-gray-300">Sector</Text>
                <Text className="text-gray-900 dark:text-white font-medium">
                  {companyData.Sector || 'N/A'}
                </Text>
              </View>
              
              <View className="flex-row justify-between">
                <Text className="text-gray-600 dark:text-gray-300">Industry</Text>
                <Text className="text-gray-900 dark:text-white font-medium">
                  {companyData.Industry || 'N/A'}
                </Text>
              </View>
              
              <View className="flex-row justify-between">
                <Text className="text-gray-600 dark:text-gray-300">Country</Text>
                <Text className="text-gray-900 dark:text-white font-medium">
                  {companyData.Country || 'N/A'}
                </Text>
              </View>
              
              <View className="flex-row justify-between">
                <Text className="text-gray-600 dark:text-gray-300">Employees</Text>
                <Text className="text-gray-900 dark:text-white font-medium">
                  {companyData.FullTimeEmployees ? parseInt(companyData.FullTimeEmployees, 10).toLocaleString() : 'N/A'}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>
      
      {/* Watchlist Dropdown */}
      {companyData && (
        <WatchlistDropdown
          visible={showWatchlistDropdown}
          onClose={() => setShowWatchlistDropdown(false)}
          stock={stockItem}
        />
      )}
    </ScrollView>
  );
};