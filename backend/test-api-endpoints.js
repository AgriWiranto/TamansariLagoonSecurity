const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function testAPIEndpoints() {
  console.log('🌐 Testing API Endpoints...\n');
  
  try {
    // Test auth endpoint
    console.log('🔐 Testing Authentication:');
    try {
      const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
        username: 'admin security',
        password: 'admin123'
      });
      
      if (loginResponse.data.token) {
        console.log('  ✅ Login successful - Token received');
        
        // Test protected endpoints with token
        const token = loginResponse.data.token;
        const headers = { Authorization: `Bearer ${token}` };
        
        console.log('\n📹 Testing CCTV endpoints (protected):');
        try {
          const cctvResponse = await axios.get(`${BASE_URL}/cctv`, { headers });
          console.log(`  ✅ GET /api/cctv - Response received`);
          console.log(`    - Status: ${cctvResponse.status}`);
          console.log(`    - Data length: ${Array.isArray(cctvResponse.data) ? cctvResponse.data.length : 'Not array'}`);
        } catch (error) {
          console.log('  ❌ CCTV endpoint failed:', error.response?.data || error.message);
        }
        
        console.log('\n🚶 Testing Patrol endpoints (protected):');
        try {
          const patrolResponse = await axios.get(`${BASE_URL}/patrol-management`, { headers });
          console.log(`  ✅ GET /api/patrol-management - Response received`);
          console.log(`    - Status: ${patrolResponse.status}`);
          console.log(`    - Data length: ${Array.isArray(patrolResponse.data) ? patrolResponse.data.length : 'Not array'}`);
        } catch (error) {
          console.log('  ❌ Patrol endpoint failed:', error.response?.data || error.message);
        }
        
        console.log('\n👥 Testing Security Team endpoints (protected):');
        try {
          const teamResponse = await axios.get(`${BASE_URL}/security-team`, { headers });
          console.log(`  ✅ GET /api/security-team - Response received`);
          console.log(`    - Status: ${teamResponse.status}`);
          console.log(`    - Data length: ${Array.isArray(teamResponse.data) ? teamResponse.data.length : 'Not array'}`);
        } catch (error) {
          console.log('  ❌ Security team endpoint failed:', error.response?.data || error.message);
        }
        
        console.log('\n📊 Testing Analytics endpoints (protected):');
        try {
          const analyticsResponse = await axios.get(`${BASE_URL}/analytics/overview?period=today`, { headers });
          console.log('  ✅ GET /api/analytics/overview - Dashboard data retrieved');
          console.log('    - CCTV Stats:', analyticsResponse.data.cctvStats);
          console.log('    - User Stats:', analyticsResponse.data.userStats);
        } catch (error) {
          console.log('  ❌ Analytics endpoint failed:', error.response?.data || error.message);
        }
        
      } else {
        console.log('  ❌ Login failed - No token received');
      }
      
    } catch (error) {
      console.log('  ❌ Authentication failed:', error.response?.data || error.message);
    }
    
    // Test public endpoints
    console.log('\n🌍 Testing Public endpoints:');
    try {
      const healthResponse = await axios.get(`${BASE_URL}/health`);
      console.log('  ✅ Server health check - Backend is running');
      console.log('    - Health status:', healthResponse.data);
    } catch (error) {
      console.log('  ❌ Server health check failed:', error.response?.data || error.message);
    }
    
  } catch (error) {
    console.error('❌ API endpoint test failed:', error.message);
  }
}

testAPIEndpoints();
