import axios from 'axios';

// Simple direct API test
export const testApiDirect = async () => {
  try {
    console.log('=== DIRECT AXIOS TEST ===');
    
    const url = 'https://www.alphavantage.co/query';
    const params = {
      function: 'TOP_GAINERS_LOSERS',
      apikey: '8WCJZ45EW2ZLUVA4'
    };
    
    console.log('URL:', url);
    console.log('Params:', params);
    
    const response = await axios.get(url, { 
      params,
      timeout: 15000 
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', response.headers);
    console.log('Response data:', response.data);
    
    return response.data;
  } catch (error: any) {
    console.error('=== DIRECT AXIOS ERROR ===');
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    console.error('Error config:', error.config);
    console.error('Error response:', error.response);
    throw error;
  }
};
