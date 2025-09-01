const axios = require('axios');

// Test helper - Login and get token
async function login() {
  try {
    const response = await axios.post('http://localhost:5000/api/auth/login', {
      username: 'admin security',
      password: 'admin123'
    });
    return response.data.token;
  } catch (error) {
    console.error('Login failed:', error.response?.data || error.message);
    return null;
  }
}

// Test emergency endpoints
async function testEmergencyEndpoints() {
  console.log('🔍 Testing Emergency API Endpoints...');
  
  try {
    // Get auth token
    const token = await login();
    if (!token) {
      console.log('❌ Authentication failed - cannot test endpoints');
      return;
    }
    
    console.log('✅ Authentication successful');
    
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };

    // Test 1: Get active emergencies
    console.log('\n📊 Testing GET /api/emergencies/active...');
    try {
      const activeResponse = await axios.get('http://localhost:5000/api/emergencies/active', { headers });
      console.log(`   ✅ Status: ${activeResponse.status}`);
      console.log(`   ✅ Active emergencies: ${activeResponse.data.data?.length || 0}`);
    } catch (error) {
      console.log(`   ❌ Error: ${error.response?.status} - ${error.response?.data?.message || error.message}`);
    }

    // Test 2: Get emergency types
    console.log('\n📋 Testing GET /api/emergencies/types...');
    try {
      const typesResponse = await axios.get('http://localhost:5000/api/emergencies/types', { headers });
      console.log(`   ✅ Status: ${typesResponse.status}`);
      console.log(`   ✅ Emergency types: ${typesResponse.data.data?.length || 0}`);
    } catch (error) {
      console.log(`   ❌ Error: ${error.response?.status} - ${error.response?.data?.message || error.message}`);
    }

    // Test 3: Get statistics
    console.log('\n📈 Testing GET /api/emergencies/statistics...');
    try {
      const statsResponse = await axios.get('http://localhost:5000/api/emergencies/statistics', { headers });
      console.log(`   ✅ Status: ${statsResponse.status}`);
      console.log(`   ✅ Statistics:`, JSON.stringify(statsResponse.data.data, null, 2));
    } catch (error) {
      console.log(`   ❌ Error: ${error.response?.status} - ${error.response?.data?.message || error.message}`);
    }

    // Test 4: Create test emergency
    console.log('\n✏️ Testing POST /api/emergencies/create...');
    const emergencyId = `EMG_TEST_${Date.now()}`;
    const testEmergency = {
      emergency_id: emergencyId,
      type_code: 'fire',
      title: 'API Test Fire Emergency',
      description: 'Test emergency created via API endpoint testing',
      location: 'API Test Location',
      severity: 'high',
      confidence_level: 0.98,
      detection_metadata: {
        source: 'api_test',
        timestamp: new Date().toISOString(),
        test: true
      }
    };

    try {
      const createResponse = await axios.post('http://localhost:5000/api/emergencies/create', testEmergency, { headers });
      console.log(`   ✅ Status: ${createResponse.status}`);
      console.log(`   ✅ Created emergency ID: ${createResponse.data.data?.emergency_id || emergencyId}`);
      
      const newEmergencyId = createResponse.data.data?.emergency_id || emergencyId;

      // Test 5: Update emergency status
      console.log('\n🔄 Testing PUT /api/emergencies/status/:emergencyId...');
      try {
        const updateResponse = await axios.put(`http://localhost:5000/api/emergencies/status/${newEmergencyId}`, {
          status: 'acknowledged',
          responders: ['Security Team A']
        }, { headers });
        console.log(`   ✅ Status: ${updateResponse.status}`);
        console.log(`   ✅ Status updated to: acknowledged`);
      } catch (error) {
        console.log(`   ❌ Error: ${error.response?.status} - ${error.response?.data?.message || error.message}`);
      }

      // Test 6: Resolve emergency
      console.log('\n✅ Testing resolve emergency...');
      try {
        const resolveResponse = await axios.put(`http://localhost:5000/api/emergencies/status/${newEmergencyId}`, {
          status: 'resolved',
          responders: ['Security Team A', 'Response Team B']
        }, { headers });
        console.log(`   ✅ Status: ${resolveResponse.status}`);
        console.log(`   ✅ Emergency resolved successfully`);
      } catch (error) {
        console.log(`   ❌ Error: ${error.response?.status} - ${error.response?.data?.message || error.message}`);
      }

    } catch (error) {
      console.log(`   ❌ Error: ${error.response?.status} - ${error.response?.data?.message || error.message}`);
    }

    console.log('\n🎉 Emergency API endpoint testing completed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testEmergencyEndpoints();
