const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function testProfileUpdate() {
    console.log('🧪 Testing Profile Update API');
    console.log('=' .repeat(50));
    
    // Login first
    console.log('🔑 Logging in...');
    try {
        const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
            username: 'agri',
            password: '123456'
        });
        
        const authToken = loginResponse.data.token;
        console.log('✅ Login successful');
        
        // Test profile update
        console.log('\n👤 Testing profile update...');
        const updateData = {
            firstName: 'Agriawan',
            lastName: 'Wiranto', 
            email: 'agriawan.wiranto@security.com',
            phone: '+62812-3456-7890',
            department: 'Security Management',
            position: 'System Administrator',
            address: 'Jakarta, Indonesia',
            bio: 'Experienced security administrator'
        };

        const response = await axios.put(`${API_BASE}/users/profile`, updateData, {
            headers: { Authorization: `Bearer ${authToken}` }
        });
        
        console.log('✅ Profile update successful!');
        console.log('Response:', JSON.stringify(response.data, null, 2));
        
        // Test with missing required fields
        console.log('\n⚠️ Testing with missing required fields...');
        const incompleteData = {
            // Missing firstName, lastName, email
            phone: '+62812-3456-7890'
        };

        try {
            await axios.put(`${API_BASE}/users/profile`, incompleteData, {
                headers: { Authorization: `Bearer ${authToken}` }
            });
            console.log('❌ Should have failed but succeeded');
        } catch (error) {
            console.log('✅ Correctly rejected incomplete data');
            console.log('Error:', error.response?.data?.error);
        }
        
        console.log('\n🎉 Profile update tests completed successfully!');
        
    } catch (error) {
        console.error('❌ Test failed:', error.response?.data?.error || error.message);
        if (error.response?.data) {
            console.error('Full error:', JSON.stringify(error.response.data, null, 2));
        }
    }
}

testProfileUpdate();
