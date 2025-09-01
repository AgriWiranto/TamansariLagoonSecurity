const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function createSampleUser() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'security_lagoon',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });

  try {
    // Check if admin user exists
    const [existingUsers] = await pool.execute(
      'SELECT * FROM users WHERE username = ?',
      ['admin']
    );

    if (existingUsers.length > 0) {
      console.log('✅ Admin user already exists:', existingUsers[0]);
      return;
    }

    // Create admin user with hashed password
    const hashedPassword = await bcrypt.hash('admin123', 10);

    const [result] = await pool.execute(
      `INSERT INTO users (username, email, password_hash, first_name, last_name, role, is_active) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ['admin', 'admin@securitylagoon.com', hashedPassword, 'Admin', 'User', 'admin', 1]
    );

    console.log('✅ Sample admin user created with ID:', result.insertId);
    console.log('   Username: admin');
    console.log('   Password: admin123');

  } catch (error) {
    console.error('❌ Error creating sample user:', error.message);
  } finally {
    await pool.end();
  }
}

createSampleUser();
