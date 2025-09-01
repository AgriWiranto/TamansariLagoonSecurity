const { pool } = require('./config/database');

async function testDatabaseConnection() {
  console.log('🔄 Testing database connection...\n');
  
  try {
    // Test basic connection
    const [connectionResult] = await pool.execute('SELECT 1 + 1 as result');
    console.log('✅ Basic connection test:', connectionResult);
    
    // Test database info
    const [dbInfo] = await pool.execute('SELECT DATABASE() as current_db, VERSION() as mysql_version');
    console.log('✅ Database info:', dbInfo);
    
    // Test main tables existence
    const tables = ['users', 'cctv_cameras', 'patrol_schedules', 'security_team'];
    
    for (const table of tables) {
      try {
        const [tableCheck] = await pool.execute(`SHOW TABLE STATUS LIKE '${table}'`);
        if (tableCheck.length > 0) {
          const [count] = await pool.execute(`SELECT COUNT(*) as count FROM ${table}`);
          console.log(`✅ Table ${table}: ${count[0].count} records`);
        } else {
          console.log(`❌ Table ${table}: Not found`);
        }
      } catch (error) {
        console.log(`❌ Table ${table}: Error -`, error.message);
      }
    }
    
    // Test recent data
    console.log('\n📊 Recent data samples:');
    
    try {
      const [users] = await pool.execute('SELECT id, username, role, created_at FROM users ORDER BY created_at DESC LIMIT 3');
      console.log('👥 Recent users:', users);
    } catch (error) {
      console.log('❌ Users query failed:', error.message);
    }
    
    try {
      const [cameras] = await pool.execute('SELECT id, name, status, location FROM cctv_cameras ORDER BY id DESC LIMIT 3');
      console.log('📹 Recent cameras:', cameras);
    } catch (error) {
      console.log('❌ Cameras query failed:', error.message);
    }
    
    try {
      const [patrols] = await pool.execute('SELECT id, location, status, scheduled_time FROM patrol_schedules ORDER BY scheduled_time DESC LIMIT 3');
      console.log('🚶 Recent patrols:', patrols);
    } catch (error) {
      console.log('❌ Patrols query failed:', error.message);
    }
    
    console.log('\n🎉 Database connection test completed successfully!');
    
  } catch (error) {
    console.error('❌ Database connection test failed:', error);
  } finally {
    process.exit(0);
  }
}

testDatabaseConnection();
