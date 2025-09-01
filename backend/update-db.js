const { pool } = require('./config/database');

async function updateSecurityTeamTable() {
  try {
    console.log('🔄 Starting database update for security_team table...');
    
    // Check current structure
    const [currentData] = await pool.execute('SELECT * FROM security_team LIMIT 1');
    console.log('📊 Current data structure:', Object.keys(currentData[0] || {}));

    // Step 1: Add new columns if they don't exist
    console.log('➕ Adding new columns...');
    try {
      await pool.execute(`
        ALTER TABLE security_team 
        ADD COLUMN first_name VARCHAR(50) AFTER id,
        ADD COLUMN last_name VARCHAR(50) AFTER first_name,
        ADD COLUMN email VARCHAR(100) AFTER last_name,
        ADD COLUMN phone VARCHAR(20) AFTER email,
        ADD COLUMN profile_image VARCHAR(255) DEFAULT 'assets/user.png' AFTER hire_date
      `);
      console.log('✅ New columns added successfully');
    } catch (err) {
      if (err.code === 'ER_DUP_FIELDNAME') {
        console.log('⚠️  Columns already exist, skipping...');
      } else {
        throw err;
      }
    }

    // Step 2: Update existing data with proper names
    console.log('📝 Updating existing data...');
    
    const updates = [
      { id: 1, first_name: 'Agriawan', last_name: 'Wiranto', email: 'agriawan.wiranto@security.com', phone: '+62812-3456-7890' },
      { id: 2, first_name: 'Budi', last_name: 'Santoso', email: 'budi.santoso@security.com', phone: '+62813-4567-8901' },
      { id: 3, first_name: 'Sari', last_name: 'Dewi', email: 'sari.dewi@security.com', phone: '+62814-5678-9012' },
      { id: 4, first_name: 'Ahmad', last_name: 'Rahman', email: 'ahmad.rahman@security.com', phone: '+62815-6789-0123' },
      { id: 5, first_name: 'Maya', last_name: 'Putri', email: 'maya.putri@security.com', phone: '+62816-7890-1234' }
    ];

    for (const update of updates) {
      await pool.execute(`
        UPDATE security_team 
        SET first_name = ?, last_name = ?, email = ?, phone = ?
        WHERE id = ?
      `, [update.first_name, update.last_name, update.email, update.phone, update.id]);
    }
    console.log('✅ Data updated successfully');

    // Step 3: Check if user_id column exists and remove it
    try {
      const [columns] = await pool.execute(`
        SHOW COLUMNS FROM security_team LIKE 'user_id'
      `);
      
      if (columns.length > 0) {
        console.log('🗑️  Removing user_id column...');
        await pool.execute('ALTER TABLE security_team DROP COLUMN user_id');
        console.log('✅ user_id column removed');
      } else {
        console.log('ℹ️  user_id column already removed');
      }
    } catch (err) {
      console.log('⚠️  Could not remove user_id column:', err.message);
    }

    // Step 4: Verify final structure
    const [finalData] = await pool.execute('SELECT * FROM security_team LIMIT 2');
    console.log('🎯 Final structure verified');
    console.log('📋 Sample data:', JSON.stringify(finalData, null, 2));
    
    console.log('✅ Database update completed successfully!');
    
  } catch (error) {
    console.error('❌ Error updating database:', error);
  } finally {
    process.exit(0);
  }
}

updateSecurityTeamTable();
