const mysql = require('mysql2/promise');
require('dotenv').config();

(async () => {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root', 
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'security_system',
      port: process.env.DB_PORT || 3306
    });

    console.log('📋 Emergency Types Table Structure:');
    const [etColumns] = await connection.execute('DESCRIBE emergency_types');
    etColumns.forEach(col => console.log(`  - ${col.Field}: ${col.Type}`));

    console.log('\n📋 Active Emergencies Table Structure:');
    const [aeColumns] = await connection.execute('DESCRIBE active_emergencies');
    aeColumns.forEach(col => console.log(`  - ${col.Field}: ${col.Type}`));

    console.log('\n📋 Sample Emergency Types Data:');
    const [types] = await connection.execute('SELECT * FROM emergency_types LIMIT 3');
    types.forEach(type => console.log(`  - ${type.type_code}: ${type.type_name}`));

    await connection.end();
  } catch (error) {
    console.error('Error:', error.message);
  }
})();
