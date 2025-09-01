const { pool } = require('./config/database');

async function testSecurityTeam() {
  try {
    console.log('Testing security team query...');
    
    const [rows] = await pool.execute(`
      SELECT 
        st.*,
        u.first_name,
        u.last_name,
        u.email,
        u.phone,
        u.profile_image
      FROM security_team st
      JOIN users u ON st.user_id = u.id
      WHERE st.is_active = TRUE
      ORDER BY st.rank, st.created_at DESC
    `);
    
    console.log('Query successful!');
    console.log('Number of rows:', rows.length);
    console.log('Data:', JSON.stringify(rows, null, 2));
    
  } catch (error) {
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    process.exit(0);
  }
}

testSecurityTeam();
