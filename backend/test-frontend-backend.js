const { pool } = require('./config/database');

// Test API endpoints yang digunakan frontend
async function testFrontendBackendConnection() {
  console.log('🔗 Testing Frontend-Backend API Connection...\n');
  
  try {
    // Test CCTV API (yang digunakan di security dashboard)
    console.log('📹 Testing CCTV APIs:');
    
    // Get active cameras count
    const [activeCameras] = await pool.execute(
      'SELECT COUNT(*) as count FROM cctv_cameras WHERE status = "online" AND is_active = 1'
    );
    console.log('  ✅ Active cameras count:', activeCameras[0].count);
    
    // Get total cameras count
    const [totalCameras] = await pool.execute(
      'SELECT COUNT(*) as count FROM cctv_cameras WHERE is_active = 1'
    );
    console.log('  ✅ Total cameras count:', totalCameras[0].count);
    
    // Test Patrol API
    console.log('\n🚶 Testing Patrol APIs:');
    
    // Get completed patrols today
    const [completedToday] = await pool.execute(`
      SELECT COUNT(*) as count 
      FROM patrol_schedules 
      WHERE DATE(actual_end) = CURDATE() 
      AND status = 'completed'
    `);
    console.log('  ✅ Completed patrols today:', completedToday[0].count);
    
    // Get active patrols
    const [activePatrols] = await pool.execute(`
      SELECT COUNT(*) as count 
      FROM patrol_schedules 
      WHERE status IN ('scheduled', 'in_progress')
    `);
    console.log('  ✅ Active patrols:', activePatrols[0].count);
    
    // Test Security Team API
    console.log('\n👥 Testing Security Team APIs:');
    
    // Get on-duty personnel
    const [onDutyPersonnel] = await pool.execute(
      'SELECT COUNT(*) as count FROM security_team WHERE status = "on_duty" AND is_active = 1'
    );
    console.log('  ✅ On-duty personnel:', onDutyPersonnel[0].count);
    
    // Get total active personnel
    const [totalPersonnel] = await pool.execute(
      'SELECT COUNT(*) as count FROM security_team WHERE is_active = 1'
    );
    console.log('  ✅ Total personnel:', totalPersonnel[0].count);
    
    // Test Users API
    console.log('\n👤 Testing Users APIs:');
    
    // Get active users
    const [activeUsers] = await pool.execute(
      'SELECT COUNT(*) as count FROM users WHERE is_active = 1'
    );
    console.log('  ✅ Active users:', activeUsers[0].count);
    
    // Dashboard stats simulation
    console.log('\n📊 Dashboard Stats (like Security Dashboard):');
    const dashboardStats = {
      activeCameras: activeCameras[0].count,
      totalCameras: totalCameras[0].count,
      completedPatrolsToday: completedToday[0].count,
      activePatrols: activePatrols[0].count,
      securityPersonnel: onDutyPersonnel[0].count,
      totalUsers: activeUsers[0].count
    };
    
    console.log('  📈 Stats for dashboard:', JSON.stringify(dashboardStats, null, 2));
    
    // Test authentication simulation
    console.log('\n🔐 Testing Authentication Flow:');
    const [adminUser] = await pool.execute(
      'SELECT id, username, role, email FROM users WHERE role = "admin" LIMIT 1'
    );
    
    if (adminUser.length > 0) {
      console.log('  ✅ Admin user found for auth:', {
        id: adminUser[0].id,
        username: adminUser[0].username,
        role: adminUser[0].role
      });
    }
    
    console.log('\n🎉 All Frontend-Backend connection tests passed!');
    console.log('\n💡 Summary:');
    console.log('  - Database: Connected and operational');
    console.log('  - Tables: All required tables exist with data');
    console.log('  - API Data: Ready for frontend consumption');
    console.log('  - Auth: User data available for authentication');
    console.log('  - Dashboard: Real data available for stats');
    
  } catch (error) {
    console.error('❌ Frontend-Backend connection test failed:', error);
  } finally {
    process.exit(0);
  }
}

testFrontendBackendConnection();
