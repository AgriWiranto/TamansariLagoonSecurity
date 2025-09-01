const axios = require('axios');

// Test complete patrol functionality
async function testCompletePatrol() {
  console.log('🧪 Testing Complete Patrol API...');
  
  try {
    // Login first to get token
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      username: 'admin',
      password: 'admin123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Login successful, got token');

    // Get existing patrol schedules
    const schedulesResponse = await axios.get('http://localhost:5000/api/patrol-management/schedules', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    const schedules = schedulesResponse.data.data;
    console.log(`📋 Found ${schedules.length} patrol schedules`);
    
    if (schedules.length === 0) {
      console.log('❌ No patrol schedules found. Please create one first.');
      return;
    }

    // Find a schedule to test with (preferably one that's in_progress)
    let testSchedule = schedules.find(s => s.status === 'in_progress');
    if (!testSchedule) {
      testSchedule = schedules.find(s => s.status === 'scheduled');
    }
    if (!testSchedule) {
      testSchedule = schedules[0];
    }

    console.log(`🎯 Testing with schedule ID: ${testSchedule.id}, current status: ${testSchedule.status}`);

    // If it's scheduled, start it first
    if (testSchedule.status === 'scheduled') {
      console.log('🚀 Starting patrol first...');
      await axios.patch(`http://localhost:5000/api/patrol-management/schedules/${testSchedule.id}/status`, 
        { status: 'in_progress' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log('✅ Patrol started successfully');
    }

    // Now complete the patrol
    console.log('🏁 Completing patrol...');
    const completeResponse = await axios.patch(`http://localhost:5000/api/patrol-management/schedules/${testSchedule.id}/status`, 
      { status: 'completed' },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    console.log('✅ Complete patrol response:', completeResponse.data);

    // Verify the status was updated in database
    const verifyResponse = await axios.get(`http://localhost:5000/api/patrol-management/schedules`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    const updatedSchedule = verifyResponse.data.data.find(s => s.id === testSchedule.id);
    console.log(`🔍 Verified status in database: ${updatedSchedule.status}`);
    console.log(`🕐 Actual end time: ${updatedSchedule.actual_end}`);

    if (updatedSchedule.status === 'completed') {
      console.log('🎉 TEST PASSED: Complete patrol functionality works correctly!');
    } else {
      console.log('❌ TEST FAILED: Status was not updated to completed');
    }

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testCompletePatrol();
