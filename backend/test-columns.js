const { pool } = require('./config/database');

async function testSecurityTeamColumns() {
  try {
    console.log('🧪 Checking security_team table structure...');
    
    // Check table columns
    const [columns] = await pool.execute(`
      DESCRIBE security_team
    `);
    
    console.log('📋 security_team columns:');
    columns.forEach(col => {
      console.log(`   ${col.Field} - ${col.Type} - ${col.Null} - ${col.Key} - ${col.Default}`);
    });
    
    // Simple select to get data
    const [rows] = await pool.execute(`
      SELECT * FROM security_team LIMIT 1
    `);
    
    console.log('\n📊 Sample data:');
    if (rows.length > 0) {
      console.log('Available columns:', Object.keys(rows[0]));
      console.log('First row:', rows[0]);
    } else {
      console.log('No data found in security_team table');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    process.exit(0);
  }
}

testSecurityTeamColumns();
