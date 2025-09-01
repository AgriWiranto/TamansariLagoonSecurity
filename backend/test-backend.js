const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testBackend() {
  console.log('🧪 Testing Backend Authentication...\n');
  
  try {
    // Test 1: Health check
    console.log('1. Testing health endpoint...');
    const healthResponse = await axios.get(`${API_URL}/health`);
    console.log('✅ Health check passed:', healthResponse.data);
    
    // Test 2: Login test
    console.log('\n2. Testing login endpoint...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      username: 'admin',
      password: 'admin123'
    });
    console.log('✅ Login test passed');
    console.log('Token received:', loginResponse.data.token ? 'Yes' : 'No');
    console.log('User data:', loginResponse.data.user);
    
    // Test 3: Protected route test
    console.log('\n3. Testing protected route...');
    const token = loginResponse.data.token;
    const protectedResponse = await axios.get(`${API_URL}/users`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    console.log('✅ Protected route test passed');
    
    console.log('\n🎉 All backend tests passed!');
    
  } catch (error) {
    console.error('❌ Backend test failed:', error.response?.data || error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Make sure the backend server is running:');
      console.log('   cd backend && npm start');
    }
  }
}

testBackend();
