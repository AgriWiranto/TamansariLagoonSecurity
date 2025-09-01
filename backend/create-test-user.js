const bcrypt = require('bcryptjs');
const { pool } = require('./config/database');

async function createTestUser() {
  try {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    // Insert admin user
    await pool.execute(
      `INSERT INTO users (username, email, password_hash, first_name, last_name, role, phone, is_active) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['admin', 'admin@example.com', hashedPassword, 'Admin', 'User', 'admin', '+1234567890', true]
    );
    
    console.log('Test admin user created successfully!');
    console.log('Username: admin');
    console.log('Email: admin@example.com');
    console.log('Password: admin123');
    console.log('Role: admin');
    
    // Insert regular user
    const hashedPassword2 = await bcrypt.hash('user123', 10);
    await pool.execute(
      `INSERT INTO users (username, email, password_hash, first_name, last_name, role, phone, is_active) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['user', 'user@example.com', hashedPassword2, 'John', 'Doe', 'user', '+1234567891', true]
    );
    
    console.log('Test regular user created successfully!');
    console.log('Username: user');
    console.log('Email: user@example.com');
    console.log('Password: user123');
    console.log('Role: user');
    
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      console.log('Test users already exist!');
    } else {
      console.error('Error creating test user:', error);
    }
  } finally {
    process.exit(0);
  }
}

createTestUser();
