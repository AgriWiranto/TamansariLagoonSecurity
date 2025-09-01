const axios = require('axios');

// Simulate AI detection creating an emergency
async function simulateAIDetection() {
  console.log('🔥 Simulating AI Fire Detection...');
  
  try {
    // Login first
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      username: 'admin security',
      password: 'admin123'
    });
    
    const token = loginResponse.data.token;
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };

    // Simulate fire detection data
    const emergencyData = {
      emergency_id: `AI_FIRE_${Date.now()}`,
      type_code: 'fire',
      title: '🔥 LIVE AI Fire Detection Alert',
      description: 'Fire detected by AI surveillance system with high confidence. Immediate response required.',
      location: 'Building A - Camera Zone 3',
      severity: 'critical',
      confidence_level: 0.94,
      telegram_sent: true,
      image_path: '/detection_images/fire_detection_' + Date.now() + '.jpg',
      detection_metadata: {
        source: 'ai_detection',
        model: 'YOLO11_fire_detection',
        confidence: 0.94,
        timestamp: new Date().toISOString(),
        camera_id: 'CAM_003',
        coordinates: { x: 320, y: 240, width: 150, height: 120 },
        alert_sent: true,
        telegram_chat_id: '-1001234567890'
      }
    };

    // Create emergency
    console.log('📤 Sending emergency to database...');
    const createResponse = await axios.post('http://localhost:5000/api/emergencies/create', emergencyData, { headers });
    
    if (createResponse.data.success) {
      console.log('✅ Emergency created successfully!');
      console.log(`   🆔 Emergency ID: ${createResponse.data.data.emergency_id}`);
      console.log(`   🔥 Type: Fire Detection`);
      console.log(`   📍 Location: ${emergencyData.location}`);
      console.log(`   📊 Confidence: ${Math.round(emergencyData.confidence_level * 100)}%`);
      console.log(`   📱 Telegram: Sent`);
      
      // Check current active emergencies
      console.log('\n📊 Checking current active emergencies...');
      const activeResponse = await axios.get('http://localhost:5000/api/emergencies/active', { headers });
      
      if (activeResponse.data.success) {
        console.log(`   📈 Active emergencies: ${activeResponse.data.data.length}`);
        activeResponse.data.data.forEach((emergency, index) => {
          console.log(`   ${index + 1}. ${emergency.title} (${emergency.emergency_id}) - Status: ${emergency.status}`);
        });
      }
      
      // Get updated statistics
      console.log('\n📈 Updated Emergency Statistics:');
      const statsResponse = await axios.get('http://localhost:5000/api/emergencies/statistics', { headers });
      
      if (statsResponse.data.success) {
        const stats = statsResponse.data.data.overview;
        console.log(`   🔢 Total emergencies: ${stats.total_emergencies}`);
        console.log(`   🚨 Active emergencies: ${stats.active_count}`);
        console.log(`   ✅ Resolved today: ${stats.resolved_count}`);
        console.log(`   ⚠️  Critical level: ${stats.critical_count}`);
        console.log(`   ⏱️  Avg response time: ${Math.round(stats.avg_response_time_minutes)}m`);
      }
      
      console.log('\n🎉 AI Detection Simulation Completed!');
      console.log('👆 Check the Emergency System Dashboard to see the live update!');
      console.log('🌐 Frontend URL: http://localhost:3000');
      
    } else {
      console.log('❌ Failed to create emergency:', createResponse.data);
    }

  } catch (error) {
    console.error('❌ Simulation failed:', error.response?.data || error.message);
  }
}

// Simulate violence detection
async function simulateViolenceDetection() {
  console.log('\n⚔️ Simulating AI Violence Detection...');
  
  try {
    // Login first
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      username: 'admin security',
      password: 'admin123'
    });
    
    const token = loginResponse.data.token;
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };

    // Simulate violence detection data
    const emergencyData = {
      emergency_id: `AI_VIOLENCE_${Date.now()}`,
      type_code: 'violence',
      title: '⚔️ LIVE AI Violence Detection Alert',
      description: 'Violent behavior detected by AI surveillance system. Security response required.',
      location: 'Building B - Main Lobby Camera',
      severity: 'high',
      confidence_level: 0.88,
      telegram_sent: true,
      image_path: '/detection_images/violence_detection_' + Date.now() + '.jpg',
      detection_metadata: {
        source: 'ai_detection',
        model: 'YOLO11_violence_detection', 
        confidence: 0.88,
        timestamp: new Date().toISOString(),
        camera_id: 'CAM_001',
        coordinates: { x: 240, y: 180, width: 200, height: 160 },
        alert_sent: true,
        telegram_chat_id: '-1001234567890'
      }
    };

    // Create emergency
    console.log('📤 Sending violence emergency to database...');
    const createResponse = await axios.post('http://localhost:5000/api/emergencies/create', emergencyData, { headers });
    
    if (createResponse.data.success) {
      console.log('✅ Violence emergency created successfully!');
      console.log(`   🆔 Emergency ID: ${createResponse.data.data.emergency_id}`);
      console.log(`   ⚔️ Type: Violence Detection`);
      console.log(`   📍 Location: ${emergencyData.location}`);
      console.log(`   📊 Confidence: ${Math.round(emergencyData.confidence_level * 100)}%`);
      console.log(`   📱 Telegram: Sent`);
    }

  } catch (error) {
    console.error('❌ Violence simulation failed:', error.response?.data || error.message);
  }
}

// Run simulations
async function runSimulations() {
  await simulateAIDetection();
  await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds
  await simulateViolenceDetection();
}

runSimulations();
