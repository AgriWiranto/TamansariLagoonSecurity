const mysql = require('mysql2/promise');

async function checkUsers() {
  const pool = mysql.createPool({
    host: 'localhost',
    user: 'root', 
    password: '',
    database: 'security_lagoon'
  });

  try {
    const [rows] = await pool.execute('SELECT id, username, email, first_name, last_name FROM users ORDER BY id');
    
    console.log('Current users:');
    console.log('='.repeat(80));
    rows.forEach(user => {
      console.log(`ID: ${user.id} | Username: ${user.username} | Email: ${user.email} | Name: ${user.first_name} ${user.last_name}`);
    });
    console.log('='.repeat(80));
    
    await pool.end();
  } catch (error) {
    console.error('Error:', error);
  }
}

checkUsers();
