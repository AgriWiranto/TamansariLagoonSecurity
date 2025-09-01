const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';
let authToken = null;

// Test login first
async function testLogin() {
    console.log('🔑 Testing login...');
    try {
        const response = await axios.post(`${API_BASE}/auth/login`, {
            username: 'agri',
            password: '123456'
        });
        
        authToken = response.data.token;
        console.log('✅ Login successful');
        console.log(`   User: ${response.data.user.first_name} ${response.data.user.last_name}`);
        console.log(`   Role: ${response.data.user.role}`);
        return true;
    } catch (error) {
        console.error('❌ Login failed:', error.response?.data?.error || error.message);
        return false;
    }
}

// Test user update with complete data
async function testUserUpdateComplete() {
    console.log('\n📝 Testing user update with complete data...');
    try {
        const updateData = {
            first_name: 'Agriawan',
            last_name: 'Wiranto',
            email: 'agriawan.iswahyudi@security.com', // Use existing email for user ID 1
            phone: '+62812-3456-7890',
            role: 'admin',
            is_active: 1
        };

        const response = await axios.put(`${API_BASE}/users/1`, updateData, {
            headers: { Authorization: `Bearer ${authToken}` }
        });
        
        console.log('✅ User update successful');
        console.log('   Response:', JSON.stringify(response.data, null, 2));
        return true;
    } catch (error) {
        console.error('❌ User update failed:', error.response?.data?.error || error.message);
        if (error.response?.data) {
            console.error('   Full error:', JSON.stringify(error.response.data, null, 2));
        }
        return false;
    }
}

// Test user update with missing optional fields
async function testUserUpdatePartial() {
    console.log('\n📝 Testing user update with missing optional fields...');
    try {
        const updateData = {
            first_name: 'Agriawan',
            last_name: 'Wiranto',
            email: 'agriawan.iswahyudi@security.com', // Use existing email for user ID 1
            // phone omitted (will be undefined)
            role: 'admin',
            is_active: 1
        };

        const response = await axios.put(`${API_BASE}/users/1`, updateData, {
            headers: { Authorization: `Bearer ${authToken}` }
        });
        
        console.log('✅ Partial user update successful');
        console.log('   Response:', JSON.stringify(response.data, null, 2));
        return true;
    } catch (error) {
        console.error('❌ Partial user update failed:', error.response?.data?.error || error.message);
        if (error.response?.data) {
            console.error('   Full error:', JSON.stringify(error.response.data, null, 2));
        }
        return false;
    }
}

// Test user update with invalid data
async function testUserUpdateInvalid() {
    console.log('\n📝 Testing user update with invalid data...');
    try {
        const updateData = {
            first_name: 'Test',
            // last_name omitted (required)
            email: 'invalid-email', // invalid format
            role: 'admin',
            is_active: 1
        };

        const response = await axios.put(`${API_BASE}/users/1`, updateData, {
            headers: { Authorization: `Bearer ${authToken}` }
        });
        
        console.log('⚠️ Invalid update should have failed but succeeded:', response.data);
        return false;
    } catch (error) {
        console.log('✅ Invalid data correctly rejected');
        console.log('   Error:', error.response?.data?.error || error.message);
        return true;
    }
}

// Test profile update
async function testProfileUpdate() {
    console.log('\n👤 Testing profile update...');
    try {
        const updateData = {
            firstName: 'Agriawan',
            lastName: 'Wiranto', 
            email: 'agriawan.wiranto@security.com', // Use logged in user's email (ID 2)
            phone: '+62812-3456-7890'
        };

        const response = await axios.put(`${API_BASE}/users/profile`, updateData, {
            headers: { Authorization: `Bearer ${authToken}` }
        });
        
        console.log('✅ Profile update successful');
        console.log('   Response:', JSON.stringify(response.data, null, 2));
        return true;
    } catch (error) {
        console.error('❌ Profile update failed:', error.response?.data?.error || error.message);
        if (error.response?.data) {
            console.error('   Full error:', JSON.stringify(error.response.data, null, 2));
        }
        return false;
    }
}

// Run all tests
async function runAllTests() {
    console.log('🚀 Starting User Update Fix Tests\n');
    console.log('=' .repeat(50));
    
    const results = [];
    
    // Test login
    const loginSuccess = await testLogin();
    results.push({ test: 'Login', success: loginSuccess });
    
    if (!loginSuccess) {
        console.log('\n❌ Cannot proceed without login');
        return;
    }
    
    // Test user updates
    const updateCompleteSuccess = await testUserUpdateComplete();
    results.push({ test: 'Complete User Update', success: updateCompleteSuccess });
    
    const updatePartialSuccess = await testUserUpdatePartial();
    results.push({ test: 'Partial User Update', success: updatePartialSuccess });
    
    const updateInvalidSuccess = await testUserUpdateInvalid();
    results.push({ test: 'Invalid Data Rejection', success: updateInvalidSuccess });
    
    const profileUpdateSuccess = await testProfileUpdate();
    results.push({ test: 'Profile Update', success: profileUpdateSuccess });
    
    // Summary
    console.log('\n' + '=' .repeat(50));
    console.log('📊 TEST SUMMARY');
    console.log('=' .repeat(50));
    
    results.forEach(result => {
        const status = result.success ? '✅ PASS' : '❌ FAIL';
        console.log(`${status} ${result.test}`);
    });
    
    const passedTests = results.filter(r => r.success).length;
    const totalTests = results.length;
    
    console.log(`\n📈 Results: ${passedTests}/${totalTests} tests passed`);
    
    if (passedTests === totalTests) {
        console.log('🎉 All tests passed! The undefined parameter fix is working correctly.');
    } else {
        console.log('⚠️ Some tests failed. Please check the error messages above.');
    }
}

// Run the tests
runAllTests().catch(error => {
    console.error('💥 Test suite crashed:', error.message);
    process.exit(1);
});
