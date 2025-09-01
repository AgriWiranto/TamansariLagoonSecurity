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

    console.log('📋 Emergency Response Log Table Structure:');
    const [erlColumns] = await connection.execute('DESCRIBE emergency_response_log');
    erlColumns.forEach(col => console.log(`  - ${col.Field}: ${col.Type}`));

    console.log('\n📋 Emergency Metrics Table Structure:');
    const [emColumns] = await connection.execute('DESCRIBE emergency_metrics');
    emColumns.forEach(col => console.log(`  - ${col.Field}: ${col.Type}`));

    await connection.end();
  } catch (error) {
    console.error('Error:', error.message);
  }
})();
