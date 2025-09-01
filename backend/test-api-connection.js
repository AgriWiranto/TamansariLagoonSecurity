const { pool } = require('./config/database.js');
const { comparePassword, generateToken } = require('./middleware/auth.js');

async function testLogin() {
  try {
    console.log('Testing login process...');
    
    const username = 'admin';
    const password = 'admin123';
    
    // Find user
    const [users] = await pool.execute(
      'SELECT * FROM users WHERE username = ? OR email = ?',
      [username, username]
    );
    
    if (users.length === 0) {
      console.log('❌ User not found');
      return;
    }
    
    const user = users[0];
    console.log('✅ User found:', user.username);
    
    // Check password
    const isValidPassword = await comparePassword(password, user.password_hash);
    
    if (!isValidPassword) {
      console.log('❌ Invalid password');
      return;
    }
    
    console.log('✅ Password valid');
    
    // Generate token
    const token = generateToken(user);
    console.log('✅ Token generated:', token.substring(0, 50) + '...');
    
    // Test API call with token
    const axios = require('axios');
    
    try {
      const response = await axios.get('http://localhost:5000/api/security-team/', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      console.log('✅ Security team API call successful');
      console.log('Security team members count:', response.data.data?.length || response.data.length || 0);
    } catch (apiError) {
      console.log('❌ Security team API error:', apiError.response?.data || apiError.message);
    }
    
    try {
      const response = await axios.get('http://localhost:5000/api/cctv/', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      console.log('✅ CCTV API call successful');
      console.log('CCTV cameras count:', response.data.data?.length || response.data.length || 0);
    } catch (apiError) {
      console.log('❌ CCTV API error:', apiError.response?.data || apiError.message);
    }
    
    try {
      const response = await axios.get('http://localhost:5000/api/cctv/stats/overview', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      console.log('✅ CCTV Stats API call successful');
      console.log('Stats data:', JSON.stringify(response.data.data || response.data, null, 2));
    } catch (apiError) {
      console.log('❌ CCTV Stats API error:', apiError.response?.data || apiError.message);
    }
    
  } catch (error) {
    console.error('❌ Test error:', error.message);
  } finally {
    process.exit(0);
  }
}

testLogin();
