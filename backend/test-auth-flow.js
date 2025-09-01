const { pool } = require('./config/database');

// Test login dan mendapatkan token
async function testLoginAndAPI() {
  try {
    console.log('🔑 Testing login to get auth token...');
    
    // Test login endpoint
    const loginData = {
      email: 'admin@example.com',
      password: 'admin123'
    };
    
    console.log('📡 Attempting login...');
    
    // Simulate login (you might need to adjust based on your actual login endpoint)
    const testResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(loginData)
    });
    
    if (!testResponse.ok) {
      console.log('❌ Login failed, status:', testResponse.status);
      console.log('📋 Available users in database:');
      
      // Check users table
      const [users] = await pool.execute('SELECT email, first_name, last_name FROM users LIMIT 5');
      users.forEach(user => {
        console.log(`   ${user.email} - ${user.first_name} ${user.last_name}`);
      });
      return;
    }
    
    const loginResult = await testResponse.json();
    console.log('✅ Login successful:', loginResult);
    
    if (loginResult.token) {
      console.log('🔐 Got token, testing authenticated endpoints...');
      
      // Test with token
      const apiResponse = await fetch('http://localhost:5000/api/patrol-management/officers', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${loginResult.token}`
        }
      });
      
      const apiData = await apiResponse.json();
      console.log('📊 Officers API with auth:', apiData);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    process.exit(0);
  }
}

testLoginAndAPI();
