const { pool } = require('./config/database');

async function testFixedQuery() {
  try {
    console.log('🧪 Testing fixed query with backticks...');
    
    const [rows] = await pool.execute(`
      SELECT 
        id, first_name, last_name, email, phone, badge_number,
        position, department, shift_type, \`rank\`, experience_years,
        certifications, emergency_contact, emergency_phone,
        status, last_status_change, hire_date, profile_image,
        is_active, created_at, updated_at
      FROM security_team
      WHERE is_active = TRUE
      ORDER BY \`rank\`, created_at DESC
      LIMIT 2
    `);
    
    console.log('✅ Query successful!');
    console.log(`📊 Found ${rows.length} members:`);
    
    rows.forEach(member => {
      console.log(`   ${member.badge_number}: ${member.first_name} ${member.last_name}`);
      console.log(`      Position: ${member.position}`);
      console.log(`      Department: ${member.department}`);  
      console.log(`      Rank: ${member.rank}`);
      console.log(`      Status: ${member.status}`);
      console.log('');
    });
    
    console.log('🎉 Security Team API is ready!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    process.exit(0);
  }
}

testFixedQuery();
