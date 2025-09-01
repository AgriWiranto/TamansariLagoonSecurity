const { pool } = require('./config/database');

async function simpleTest() {
  try {
    console.log('🧪 Testing simple query...');
    
    // Test basic query
    const [rows] = await pool.execute(`
      SELECT id, first_name, last_name, email, badge_number, position 
      FROM security_team 
      WHERE is_active = TRUE 
      LIMIT 3
    `);
    
    console.log('✅ Query successful!');
    console.log(`📊 Found ${rows.length} members:`);
    
    rows.forEach(member => {
      console.log(`   ${member.badge_number}: ${member.first_name} ${member.last_name} - ${member.position}`);
    });
    
    // Test full query like our API
    console.log('\n🧪 Testing full API query...');
    const [fullRows] = await pool.execute(`
      SELECT 
        id, first_name, last_name, email, phone, badge_number,
        position, department, shift_type, rank, experience_years,
        certifications, emergency_contact, emergency_phone,
        status, last_status_change, hire_date, profile_image,
        is_active, created_at, updated_at
      FROM security_team
      WHERE is_active = TRUE
      ORDER BY created_at DESC
      LIMIT 1
    `);
    
    console.log('✅ Full query successful!');
    console.log('📋 Member data:', fullRows[0]);
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    process.exit(0);
  }
}

simpleTest();
