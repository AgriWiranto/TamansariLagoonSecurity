const { pool } = require('./config/database');

async function testNewSecurityTeamAPI() {
  try {
    console.log('🧪 Testing new security team API structure...');
    
    // Test the exact query from our API
    const [rows] = await pool.execute(`
      SELECT 
        id,
        first_name,
        last_name,
        email,
        phone,
        badge_number,
        position,
        department,
        shift_type,
        rank,
        experience_years,
        certifications,
        emergency_contact,
        emergency_phone,
        status,
        last_status_change,
        hire_date,
        profile_image,
        is_active,
        created_at,
        updated_at
      FROM security_team
      WHERE is_active = TRUE
      ORDER BY rank, created_at DESC
    `);
    
    console.log('✅ Query successful!');
    console.log(`📊 Found ${rows.length} team members`);
    console.log('👤 Sample member:', JSON.stringify(rows[0], null, 2));
    
    // Test stats query too
    const [stats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_members,
        SUM(CASE WHEN status = 'on_duty' THEN 1 ELSE 0 END) as on_duty,
        SUM(CASE WHEN status = 'on_patrol' THEN 1 ELSE 0 END) as on_patrol,
        SUM(CASE WHEN status = 'off_duty' THEN 1 ELSE 0 END) as off_duty,
        SUM(CASE WHEN status = 'emergency' THEN 1 ELSE 0 END) as emergency,
        SUM(CASE WHEN status = 'sick_leave' THEN 1 ELSE 0 END) as sick_leave
      FROM security_team 
      WHERE is_active = TRUE
    `);
    
    console.log('📈 Stats:', stats[0]);
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    process.exit(0);
  }
}

testNewSecurityTeamAPI();
