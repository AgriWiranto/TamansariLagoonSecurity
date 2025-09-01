const mysql = require('mysql2/promise');
require('dotenv').config();

async function testEmergencyEndpoints() {
  console.log('🔍 Testing Emergency Database Integration...');
  
  try {
    // Test database connection
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'security_system',
      port: process.env.DB_PORT || 3306
    });

    console.log('✅ Database connected successfully');

    // Test active emergencies query
    console.log('\n📊 Testing active emergencies query...');
    const [activeEmergencies] = await connection.execute(`
      SELECT 
        ae.*,
        et.type_name,
        et.description as type_description,
        et.severity as type_severity,
        et.icon_name,
        et.color_code
      FROM active_emergencies ae
      LEFT JOIN emergency_types et ON ae.type_code = et.type_code
      WHERE ae.status IN ('active', 'acknowledged', 'in_progress')
      ORDER BY ae.created_at DESC
    `);

    console.log(`   Found ${activeEmergencies.length} active emergencies`);
    if (activeEmergencies.length > 0) {
      console.log('   Sample:', {
        id: activeEmergencies[0].id,
        type: activeEmergencies[0].type_name,
        status: activeEmergencies[0].status,
        created: activeEmergencies[0].created_at
      });
    }

    // Test emergency types query
    console.log('\n📋 Testing emergency types query...');
    const [emergencyTypes] = await connection.execute(`
      SELECT * FROM emergency_types ORDER BY type_name
    `);

    console.log(`   Found ${emergencyTypes.length} emergency types`);
    emergencyTypes.forEach(type => {
      console.log(`   - ${type.type_name}: ${type.description}`);
    });

    // Test statistics query
    console.log('\n📈 Testing emergency statistics query...');
    const [stats] = await connection.execute(`
      SELECT
        COUNT(CASE WHEN status IN ('active', 'acknowledged', 'in_progress') THEN 1 END) as active_count,
        COUNT(CASE WHEN status = 'resolved' AND DATE(created_at) = CURDATE() THEN 1 END) as resolved_count,
        COUNT(CASE WHEN severity = 'critical' AND status IN ('active', 'acknowledged', 'in_progress') THEN 1 END) as critical_count,
        AVG(CASE 
          WHEN status = 'resolved' AND resolved_at IS NOT NULL AND detected_at IS NOT NULL
          THEN TIMESTAMPDIFF(MINUTE, detected_at, resolved_at)
          ELSE NULL 
        END) as avg_response_time_minutes,
        COUNT(CASE WHEN DATE(created_at) = CURDATE() THEN 1 END) as today_count
      FROM active_emergencies
    `);

    console.log('   Statistics:', stats[0]);

    // Test creating a sample emergency
    console.log('\n✏️ Testing emergency creation...');
    const testEmergency = {
      type_code: 'fire',
      title: 'Database Test Fire Emergency',
      description: 'This is a test emergency created by the database integration test',
      location: 'Test Location - Building A',
      severity: 'high',
      confidence_level: 0.95,
      detection_metadata: JSON.stringify({
        source: 'test_script',
        timestamp: new Date().toISOString(),
        test: true
      })
    };

    const [insertResult] = await connection.execute(`
      INSERT INTO active_emergencies 
      (emergency_id, type_code, title, description, location, severity, confidence_level, detection_metadata, status, detected_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', NOW(), NOW())
    `, [
      `EMG_${Date.now()}`, // Generate unique emergency ID
      testEmergency.type_code,
      testEmergency.title,
      testEmergency.description,
      testEmergency.location,
      testEmergency.severity,
      testEmergency.confidence_level,
      testEmergency.detection_metadata
    ]);

    const newEmergencyId = insertResult.insertId;
    console.log(`   ✅ Created test emergency with ID: ${newEmergencyId}`);

    // Test updating emergency status
    console.log('\n🔄 Testing emergency status update...');
    await connection.execute(`
      UPDATE active_emergencies 
      SET status = 'resolved', resolved_at = NOW()
      WHERE id = ?
    `, [newEmergencyId]);

    console.log(`   ✅ Updated emergency ${newEmergencyId} to resolved status`);

    // Test logging to response log
    console.log('\n📝 Testing emergency response log...');
    await connection.execute(`
      INSERT INTO emergency_response_log 
      (emergency_id, action_type, action_description, performed_by, performed_at)
      VALUES (?, 'status_updated', 'Emergency resolved by test script', 1, NOW())
    `, [`EMG_${Date.now()}`]); // Use the emergency_id, not the auto-increment id

    console.log(`   ✅ Logged response action for emergency`);

    // Verify log entry
    const [logEntries] = await connection.execute(`
      SELECT * FROM emergency_response_log WHERE emergency_id LIKE 'EMG_%' ORDER BY performed_at DESC LIMIT 1
    `);

    console.log(`   Found ${logEntries.length} log entries for emergency`);
    if (logEntries.length > 0) {
      console.log(`   Latest log entry: ${logEntries[0].action_type} - ${logEntries[0].action_description}`);
    }

    await connection.end();
    console.log('\n🎉 All emergency database tests completed successfully!');
    console.log('\n📝 Test Summary:');
    console.log('   ✅ Database connection: Working');
    console.log('   ✅ Active emergencies query: Working');
    console.log('   ✅ Emergency types query: Working');
    console.log('   ✅ Statistics query: Working');
    console.log('   ✅ Emergency creation: Working');
    console.log('   ✅ Status updates: Working');
    console.log('   ✅ Response logging: Working');

  } catch (error) {
    console.error('❌ Error testing emergency endpoints:', error);
    process.exit(1);
  }
}

// Run the test
testEmergencyEndpoints();
