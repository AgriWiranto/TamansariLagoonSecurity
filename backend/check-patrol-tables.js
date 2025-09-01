const { pool } = require('./config/database');

async function checkPatrolTables() {
  try {
    console.log('🔍 Checking patrol tables structure...');
    
    // Check patrol_schedules structure
    console.log('\n📋 patrol_schedules columns:');
    const [scheduleColumns] = await pool.execute('DESCRIBE patrol_schedules');
    scheduleColumns.forEach(col => {
      console.log(`   ${col.Field} - ${col.Type} - ${col.Null} - ${col.Default}`);
    });
    
    // Check patrol_routes structure
    console.log('\n📋 patrol_routes columns:');
    const [routeColumns] = await pool.execute('DESCRIBE patrol_routes');
    routeColumns.forEach(col => {
      console.log(`   ${col.Field} - ${col.Type} - ${col.Null} - ${col.Default}`);
    });
    
    // Sample data
    console.log('\n📊 Sample patrol_routes data:');
    const [routes] = await pool.execute('SELECT * FROM patrol_routes LIMIT 3');
    routes.forEach(route => {
      console.log(`   ${route.id}: ${route.route_name} - ${route.description || 'No description'}`);
    });
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    process.exit(0);
  }
}

checkPatrolTables();
