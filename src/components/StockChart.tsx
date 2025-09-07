import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
import { LineChart } from 'react-native-svg-charts';
import { TimeSeriesDaily } from '../types/api';

interface StockChartProps {
  data: TimeSeriesDaily;
  symbol: string;
}

export const StockChart: React.FC<StockChartProps> = ({ data, symbol }) => {
  
  const chartData = useMemo(() => {
    const timeSeries = data['Time Series (Daily)'];
    if (!timeSeries) return [];

    const entries = Object.entries(timeSeries);
    if (!Array.isArray(entries) || entries.length === 0) return [];

    return entries
      .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
      .slice(-30) // Last 30 days
      .map(([date, values]) => ({
        date,
        value: parseFloat(values['4. close']),
      }));
  }, [data]);

  const values = chartData.map(item => item.value);
  const minValue = values.length > 0 ? Math.min(...values) : 0;
  const maxValue = values.length > 0 ? Math.max(...values) : 0;
  const currentValue = values.length > 0 ? values[values.length - 1] : 0;
  const previousValue = values[values.length - 2];
  const change = currentValue - previousValue;
  const changePercent = ((change / previousValue) * 100).toFixed(2);
  const isPositive = change >= 0;

  if (chartData.length === 0) {
    return (
      <View className="bg-white dark:bg-gray-800 rounded-xl p-4 m-4">
        <Text className="text-gray-600 dark:text-gray-300 text-center">
          No chart data available
        </Text>
      </View>
    );
  }

  return (
    <View className="bg-white dark:bg-gray-800 rounded-xl p-4 m-4 shadow-sm">
      <View className="mb-4">
        <Text className="text-lg font-bold text-gray-900 dark:text-white mb-1">
          {symbol} - 30 Day Chart
        </Text>
        <View className="flex-row items-center space-x-2">
          <Text className="text-2xl font-bold text-gray-900 dark:text-white">
            ${currentValue.toFixed(2)}
          </Text>
          <Text className={`text-sm font-semibold ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
            {isPositive ? '+' : ''}{change.toFixed(2)} ({changePercent}%)
          </Text>
        </View>
      </View>

      <View className="h-50">
        <LineChart
          data={values}
          svg={{
            stroke: isPositive ? '#10B981' : '#EF4444',
            strokeWidth: 2,
          }}
          contentInset={{ top: 20, bottom: 20, left: 20, right: 20 }}
          animate={true}
          animationDuration={1000}
        />
      </View>

      <View className="flex-row justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <View>
          <Text className="text-xs text-gray-500 dark:text-gray-400">30D Low</Text>
          <Text className="text-sm font-semibold text-gray-900 dark:text-white">
            ${minValue.toFixed(2)}
          </Text>
        </View>
        <View>
          <Text className="text-xs text-gray-500 dark:text-gray-400">30D High</Text>
          <Text className="text-sm font-semibold text-gray-900 dark:text-white">
            ${maxValue.toFixed(2)}
          </Text>
        </View>
      </View>
    </View>
  );
};