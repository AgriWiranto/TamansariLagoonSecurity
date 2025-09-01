import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  withCredentials: true,
});

// Test authentication and security team endpoint
async function testFrontendBackendConnection() {
  try {
    console.log('🔗 Testing Frontend to Backend Connection...');
    
    // Test 1: Health check
    console.log('\n1. Testing Health Check...');
    const healthResponse = await api.get('/health');
    console.log('✅ Health Check:', healthResponse.data);
    
    // Test 2: Login
    console.log('\n2. Testing Login...');
    const loginResponse = await api.post('/auth/login', {
      username: 'admin',
      password: 'admin123'
    });
    console.log('✅ Login Success:', loginResponse.data.success);
    
    // Set token for subsequent requests
    const token = loginResponse.data.token;
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    
    // Test 3: Security Team Data
    console.log('\n3. Testing Security Team Endpoint...');
    const teamResponse = await api.get('/security-team');
    console.log('✅ Security Team Response:', teamResponse.data);
    console.log('📊 Number of team members:', teamResponse.data.data?.length || 0);
    
    if (teamResponse.data.data && teamResponse.data.data.length > 0) {
      console.log('👤 First member:', teamResponse.data.data[0]);
    }
    
  } catch (error) {
    console.error('❌ Connection Error:', error.response?.data || error.message);
    console.error('📊 Status Code:', error.response?.status);
    console.error('🔍 Error Details:', error);
  }
}

// Run the test
testFrontendBackendConnection();
