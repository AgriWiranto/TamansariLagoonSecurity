const axios = require('axios');

// Test create patrol schedule functionality
async function testCreatePatrolSchedule() {
  console.log('🧪 Testing Create Patrol Schedule API...');
  
  try {
    // Login first to get token
    console.log('🔐 Logging in...');
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      username: 'admin security',
      password: 'admin123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Login successful, got token');

    // Get routes first
    console.log('📍 Getting available routes...');
    const routesResponse = await axios.get('http://localhost:5000/api/patrol-management/routes', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    const routes = routesResponse.data.data || [];
    console.log(`Found ${routes.length} routes:`, routes.map(r => ({ id: r.id, name: r.name })));

    // Get officers
    console.log('👮 Getting available officers...');
    const officersResponse = await axios.get('http://localhost:5000/api/security-team', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    const officers = officersResponse.data.data || [];
    console.log(`Found ${officers.length} officers:`, officers.map(o => ({ id: o.id, name: `${o.first_name} ${o.last_name}` })));

    if (routes.length === 0) {
      console.log('❌ No routes found. Please create routes first.');
      return;
    }

    if (officers.length === 0) {
      console.log('❌ No officers found. Please create officers first.');
      return;
    }

    // Create a test patrol schedule
    const testRoute = routes[0];
    const testOfficer = officers[0];
    
    const scheduleData = {
      route_id: testRoute.id,
      officer_id: testOfficer.id,
      scheduled_start: new Date().toISOString(),
      scheduled_end: null,
      priority: 'medium',
      notes: 'Test patrol - API debugging'
    };

    console.log('🚀 Creating patrol schedule with data:', scheduleData);

    const createResponse = await axios.post('http://localhost:5000/api/patrol-management/schedules', 
      scheduleData,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    console.log('✅ Create patrol response:', createResponse.data);

    // Verify the schedule was created
    console.log('🔍 Verifying created schedule...');
    const schedulesResponse = await axios.get('http://localhost:5000/api/patrol-management/schedules', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    const schedules = schedulesResponse.data.data || [];
    const newSchedule = schedules.find(s => s.id === createResponse.data.data.id);
    
    if (newSchedule) {
      console.log('🎉 TEST PASSED: Patrol schedule created successfully!');
      console.log('📋 Created schedule:', {
        id: newSchedule.id,
        route: newSchedule.route_name,
        officer: `${newSchedule.first_name} ${newSchedule.last_name}`,
        status: newSchedule.status,
        scheduled_start: newSchedule.scheduled_start
      });
    } else {
      console.log('❌ TEST FAILED: Schedule not found in database');
    }

  } catch (error) {
    console.error('❌ Test failed:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    });
    
    if (error.response?.status === 401) {
      console.log('🔍 Authentication issue - checking login credentials...');
    } else if (error.response?.status === 500) {
      console.log('🔍 Server error - checking database connection and table structure...');
    }
  }
}

testCreatePatrolSchedule();
