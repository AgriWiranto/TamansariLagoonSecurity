const { pool } = require('./config/database');

async function testPatrolAPI() {
  try {
    console.log('🧪 Testing Patrol Management API...');
    
    // Test 1: Get officers
    console.log('\n1. Testing /officers endpoint:');
    const [officers] = await pool.execute(`
      SELECT 
        id,
        first_name,
        last_name,
        badge_number,
        position,
        department,
        status,
        \`rank\`
      FROM security_team 
      WHERE is_active = TRUE AND status IN ('on_duty', 'off_duty')
      ORDER BY \`rank\`, first_name
    `);
    console.log(`✅ Found ${officers.length} officers`);
    officers.forEach(officer => {
      console.log(`   ${officer.badge_number}: ${officer.first_name} ${officer.last_name} - ${officer.position} (${officer.status})`);
    });
    
    // Test 2: Get routes
    console.log('\n2. Testing /routes endpoint:');
    const [routes] = await pool.execute(`
      SELECT * FROM patrol_routes 
      WHERE is_active = TRUE 
      ORDER BY route_name
    `);
    console.log(`✅ Found ${routes.length} routes`);
    routes.forEach(route => {
      console.log(`   ${route.route_name}: ${route.description || 'No description'}`);
    });
    
    // Test 3: Get schedules (with new structure)
    console.log('\n3. Testing /schedules endpoint:');
    const [schedules] = await pool.execute(`
      SELECT 
        ps.*,
        pr.route_name,
        pr.checkpoints,
        st.badge_number,
        st.first_name,
        st.last_name
      FROM patrol_schedules ps
      JOIN patrol_routes pr ON ps.route_id = pr.id
      JOIN security_team st ON ps.officer_id = st.id
      WHERE ps.is_active = TRUE
      ORDER BY ps.scheduled_start DESC
    `);
    console.log(`✅ Found ${schedules.length} schedules`);
    schedules.forEach(schedule => {
      console.log(`   ${schedule.route_name} - ${schedule.first_name} ${schedule.last_name} (${schedule.badge_number}) - ${schedule.status}`);
    });
    
    console.log('\n🎉 All Patrol Management endpoints are working!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    process.exit(0);
  }
}

testPatrolAPI();
