const { pool } = require('./config/database');

async function checkTableStructures() {
  console.log('🔍 Checking table structures...\n');
  
  try {
    const tables = ['users', 'cctv_cameras', 'patrol_schedules', 'security_team'];
    
    for (const table of tables) {
      console.log(`📋 Table: ${table}`);
      const [columns] = await pool.execute(`DESCRIBE ${table}`);
      columns.forEach(col => {
        console.log(`  - ${col.Field} (${col.Type}) ${col.Null === 'NO' ? 'NOT NULL' : 'NULL'} ${col.Key ? col.Key : ''}`);
      });
      console.log('');
    }
    
    // Test API endpoints with actual column names
    console.log('📡 Testing with correct column names...\n');
    
    try {
      const [cameras] = await pool.execute('SELECT * FROM cctv_cameras LIMIT 3');
      console.log('📹 CCTV Cameras:', cameras);
    } catch (error) {
      console.log('❌ CCTV query failed:', error.message);
    }
    
    try {
      const [patrols] = await pool.execute('SELECT * FROM patrol_schedules LIMIT 3');
      console.log('🚶 Patrol Schedules:', patrols);
    } catch (error) {
      console.log('❌ Patrol query failed:', error.message);
    }
    
  } catch (error) {
    console.error('❌ Table structure check failed:', error);
  } finally {
    process.exit(0);
  }
}

checkTableStructures();
