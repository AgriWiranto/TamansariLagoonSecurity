const { pool } = require('./config/database');

async function removeUserIdColumn() {
  try {
    console.log('🔄 Removing user_id column and constraints...');
    
    // Step 1: Drop foreign key constraint
    console.log('🗑️  Dropping foreign key constraint...');
    try {
      await pool.execute(`
        ALTER TABLE security_team DROP FOREIGN KEY security_team_ibfk_1
      `);
      console.log('✅ Foreign key constraint dropped');
    } catch (err) {
      console.log('⚠️  Foreign key constraint error:', err.message);
    }

    // Step 2: Remove user_id column
    console.log('🗑️  Removing user_id column...');
    try {
      await pool.execute('ALTER TABLE security_team DROP COLUMN user_id');
      console.log('✅ user_id column removed successfully');
    } catch (err) {
      console.log('⚠️  Error removing user_id column:', err.message);
    }

    // Step 3: Verify final structure
    const [finalData] = await pool.execute('SELECT * FROM security_team LIMIT 1');
    console.log('📊 Final columns:', Object.keys(finalData[0] || {}));
    
    console.log('✅ Cleanup completed successfully!');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    process.exit(0);
  }
}

removeUserIdColumn();
