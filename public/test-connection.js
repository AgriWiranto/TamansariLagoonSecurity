// Test script untuk memverifikasi koneksi frontend-backend
// Buka browser console dan jalankan script ini

console.log('🔍 Testing Frontend-Backend Connection...');

// Test 1: Health Check
fetch('http://localhost:5000/api/health')
  .then(response => response.json())
  .then(data => {
    console.log('✅ Backend Health Check:', data);
  })
  .catch(error => {
    console.error('❌ Backend Health Check Failed:', error);
  });

// Test 2: CORS Check  
fetch('http://localhost:5000/api/health', {
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
  },
  credentials: 'include'
})
  .then(response => {
    console.log('✅ CORS Working - Status:', response.status);
    return response.json();
  })
  .then(data => {
    console.log('✅ CORS Data:', data);
  })
  .catch(error => {
    console.error('❌ CORS Failed:', error);
  });

// Test 3: API Base URL Check
console.log('🔗 API Base URL:', process.env.REACT_APP_API_URL || 'http://localhost:5000/api');

// Test 4: Auth Test (akan gagal karena belum login, tapi akan show format response)
fetch('http://localhost:5000/api/auth/me', {
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer invalid-token'
  }
})
  .then(response => {
    console.log('🔐 Auth Endpoint Response Status:', response.status);
    if (response.status === 401) {
      console.log('✅ Auth endpoint working (401 expected for invalid token)');
    }
    return response.json();
  })
  .then(data => {
    console.log('🔐 Auth Response:', data);
  })
  .catch(error => {
    console.error('❌ Auth Endpoint Error:', error);
  });

console.log('🏁 Connection test completed. Check results above.');
