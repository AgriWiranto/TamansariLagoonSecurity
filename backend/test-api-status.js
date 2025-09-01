const axios = require('axios');

async function testAPIs() {
  console.log('🧪 Testing Security Lagoon APIs...\n');
  
  const tests = [
    { name: 'Health Check', url: 'http://localhost:5000/api/auth/status' },
    { name: 'Patrol Routes', url: 'http://localhost:5000/api/patrol-management/routes-test' },
    { name: 'Patrol Schedules', url: 'http://localhost:5000/api/patrol-management/schedules-test' },
    { name: 'Patrol Officers', url: 'http://localhost:5000/api/patrol-management/officers-test' }
  ];
  
  for (const test of tests) {
    try {
      const response = await axios.get(test.url);
      console.log(`✅ ${test.name}: Status ${response.status}`);
      if (response.data && typeof response.data === 'object') {
        console.log(`   Data: ${JSON.stringify(response.data, null, 2).substring(0, 100)}...`);
      }
    } catch (error) {
      console.log(`❌ ${test.name}: Error ${error.response?.status || 'Connection Failed'}`);
      if (error.response?.data) {
        console.log(`   Error: ${error.response.data.error || 'Unknown error'}`);
      }
    }
  }
  
  console.log('\n🎯 API Test Complete');
}

testAPIs();
