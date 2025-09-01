const axios = require('axios');

async function testFrontendAPIs() {
  console.log('🔍 Testing Frontend API endpoints...\n');
  
  try {
    // Login first
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      username: 'admin security',
      password: 'admin123'
    });
    
    const token = loginResponse.data.token;
    const headers = { Authorization: `Bearer ${token}` };
    
    console.log('✅ Login successful, testing APIs...\n');
    
    // Test CCTV API
    console.log('📹 Testing CCTV API:');
    try {
      const cctvResponse = await axios.get('http://localhost:5000/api/cctv', { headers });
      console.log('  ✅ CCTV API Response:');
      console.log('    - Status:', cctvResponse.status);
      console.log('    - Data type:', Array.isArray(cctvResponse.data) ? 'Array' : typeof cctvResponse.data);
      console.log('    - Count:', Array.isArray(cctvResponse.data) ? cctvResponse.data.length : 'N/A');
      
      if (Array.isArray(cctvResponse.data) && cctvResponse.data.length > 0) {
        console.log('    - Sample camera:', {
          id: cctvResponse.data[0].id,
          camera_name: cctvResponse.data[0].camera_name,
          status: cctvResponse.data[0].status,
          location: cctvResponse.data[0].location
        });
      }
    } catch (error) {
      console.log('  ❌ CCTV API failed:', error.response?.data || error.message);
    }
    
    console.log('');
    
    // Test Security Team API
    console.log('👥 Testing Security Team API:');
    try {
      const teamResponse = await axios.get('http://localhost:5000/api/security-team', { headers });
      console.log('  ✅ Security Team API Response:');
      console.log('    - Status:', teamResponse.status);
      console.log('    - Response structure:', Object.keys(teamResponse.data));
      
      if (teamResponse.data.data) {
        console.log('    - Data type:', Array.isArray(teamResponse.data.data) ? 'Array' : typeof teamResponse.data.data);
        console.log('    - Count:', Array.isArray(teamResponse.data.data) ? teamResponse.data.data.length : 'N/A');
        
        if (Array.isArray(teamResponse.data.data) && teamResponse.data.data.length > 0) {
          console.log('    - Sample member:', {
            id: teamResponse.data.data[0].id,
            first_name: teamResponse.data.data[0].first_name,
            last_name: teamResponse.data.data[0].last_name,
            position: teamResponse.data.data[0].position,
            status: teamResponse.data.data[0].status
          });
        }
      }
    } catch (error) {
      console.log('  ❌ Security Team API failed:', error.response?.data || error.message);
    }
    
    console.log('');
    
    // Test Security Team Stats API
    console.log('📊 Testing Security Team Stats API:');
    try {
      const statsResponse = await axios.get('http://localhost:5000/api/security-team/stats/overview', { headers });
      console.log('  ✅ Security Team Stats Response:');
      console.log('    - Status:', statsResponse.status);
      console.log('    - Stats data:', statsResponse.data);
    } catch (error) {
      console.log('  ❌ Security Team Stats failed:', error.response?.data || error.message);
    }
    
  } catch (error) {
    console.error('❌ Login failed:', error.response?.data || error.message);
  }
}

testFrontendAPIs();
