import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Alert,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRoute, useNavigation } from '@react-navigation/native';
import { getCompanyOverview } from '../services/apiClient';
import { CompanyOverview } from '../types/api';
import { addToWatchlist } from './WatchlistScreen';

interface ProductScreenParams {
  symbol: string;
  logo?: string;
}

export const ProductScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { symbol, logo } = (route.params as ProductScreenParams) || {};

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
    staleTime: 30 * 60 * 1000, // 30 minutes
    gcTime: 4 * 60 * 60 * 1000, // 4 hours (changed from cacheTime)
    retry: 3,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
  }) as { data: CompanyOverview | undefined; isLoading: boolean; isError: boolean; error: any; refetch: () => void };

  if (!symbol) {
    return (
      <View className="flex-1 justify-center items-center bg-white dark:bg-gray-900">
        <Text className="text-red-500 text-center">Invalid stock symbol</Text>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-white dark:bg-gray-900">
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text className="text-gray-600 dark:text-gray-400 mt-2">
          Loading company details...
        </Text>
      </View>
    );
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

  const handleAddToWatchlist = () => {
    if (!companyData) return;
    
    const stockItem = {
      ticker: companyData.Symbol,
      price: '0.00', // Price would need to be fetched from real-time data
      change_amount: '0.00',
      change_percentage: '0.00%',
      volume: '0',
      logo: logo,
    };
    
    const added = addToWatchlist(stockItem);
    if (added) {
      Alert.alert('Success', `${companyData.Symbol} added to watchlist`);
    } else {
      Alert.alert('Info', `${companyData.Symbol} is already in your watchlist`);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white dark:bg-gray-900">
      {/* Header */}
      <View className="px-4 py-6 bg-gradient-to-r from-blue-500 to-purple-600">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="mb-4"
        >
          <Text className="text-white text-lg">← Back</Text>
        </TouchableOpacity>
        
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

      {/* Company Overview */}
      <View className="p-4">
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

        {/* Add to Watchlist Button */}
        <TouchableOpacity 
          className="mt-6 bg-blue-500 py-4 rounded-lg"
          onPress={handleAddToWatchlist}
        >
          <Text className="text-white text-center font-semibold text-lg">
            Add to Watchlist
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};