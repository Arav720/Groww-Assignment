import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { getTopGainersLosers } from '../services/apiClient';

export const ApiTestScreen: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<any>(null);

  const testApi = async () => {
    setLoading(true);
    setError(null);
    setData(null);
    
    try {
      console.log('Testing API call...');
      const result = await getTopGainersLosers();
      console.log('API Success:', result);
      setData(result);
      Alert.alert('Success', `Got ${result.top_gainers?.length || 0} gainers and ${result.top_losers?.length || 0} losers`);
    } catch (err) {
      console.error('API Error:', err);
      setError(err);
      Alert.alert('Error', JSON.stringify(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white p-4">
      <Text className="text-2xl font-bold mb-4">API Test Screen</Text>
      
      <TouchableOpacity
        onPress={testApi}
        disabled={loading}
        className={`p-4 rounded-lg mb-4 ${loading ? 'bg-gray-400' : 'bg-blue-500'}`}
      >
        <Text className="text-white text-center font-semibold">
          {loading ? 'Testing API...' : 'Test API Call'}
        </Text>
      </TouchableOpacity>

      {error && (
        <View className="bg-red-100 p-4 rounded-lg mb-4">
          <Text className="text-red-800 font-semibold">Error:</Text>
          <Text className="text-red-600 text-sm mt-2">
            {JSON.stringify(error, null, 2)}
          </Text>
        </View>
      )}

      {data && (
        <View className="bg-green-100 p-4 rounded-lg">
          <Text className="text-green-800 font-semibold mb-2">Success!</Text>
          <Text className="text-green-600 text-sm">
            Gainers: {data.top_gainers?.length || 0}
          </Text>
          <Text className="text-green-600 text-sm">
            Losers: {data.top_losers?.length || 0}
          </Text>
          <Text className="text-green-600 text-sm">
            Active: {data.most_actively_traded?.length || 0}
          </Text>
          
          {data.top_gainers?.[0] && (
            <View className="mt-4">
              <Text className="text-green-800 font-semibold">First Gainer:</Text>
              <Text className="text-xs text-gray-600">
                {JSON.stringify(data.top_gainers[0], null, 2)}
              </Text>
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
};
