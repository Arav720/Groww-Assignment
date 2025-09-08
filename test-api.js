import { apiClient } from './services/apiClient';

// Simple script to test API status
const testAPI = async () => {
  try {
    console.log('🔍 Testing API status...');
    console.log('⏱️ Rate limiter info:', apiClient.getRemainingRequests());

    // Try a simple request
    const data = await apiClient.getTopGainersLosers();
    console.log('✅ API is working, got data with', data.top_gainers.length, 'gainers');

    if (data.top_gainers[0]?.logo) {
      console.log('📊 Using real API data');
    } else {
      console.log('🎭 Using mock data (likely rate limited)');
    }
  } catch (error) {
    console.error('❌ API test failed:', error);
  }
};

testAPI();
