const axios = require('axios');
const { generateToken } = require('./middleware/auth.js');

async function testSecurityTeamAPI() {
  try {
    const user = { id: 1, username: 'admin', role: 'admin' };
    const token = generateToken(user);
    
    console.log('Testing Security Team API...');
    
    const response = await axios.get('http://localhost:5000/api/security-team', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    console.log('✅ API Response successful');
    console.log('Response structure:', Object.keys(response.data));
    console.log('Data array length:', response.data.data?.length || 0);
    console.log('First member:', JSON.stringify(response.data.data?.[0] || {}, null, 2));
    
    // Check for potential ID issues
    const members = response.data.data || [];
    const ids = members.map(m => m.id);
    const badgeNumbers = members.map(m => m.badge_number);
    const names = members.map(m => `${m.first_name}-${m.last_name}`);
    
    console.log('\nID analysis:');
    console.log('All IDs:', ids);
    console.log('All badge numbers:', badgeNumbers);
    console.log('All name combinations:', names);
    
    // Check for getRowId function compatibility
    console.log('\ngetRowId simulation:');
    members.forEach((member, index) => {
      const rowId = member?.id ?? member?.badge_number ?? `${member.first_name}-${member.last_name}`;
      console.log(`Member ${index + 1}: ID=${member.id}, Badge=${member.badge_number}, Name=${member.first_name}-${member.last_name}, getRowId=${rowId}`);
    });
    
  } catch (error) {
    console.error('❌ API Error:');
    console.error('Status:', error.response?.status);
    console.error('Data:', error.response?.data);
    console.error('Message:', error.message);
  }
  process.exit(0);
}

testSecurityTeamAPI();
