// Test API Connectivity
console.log('🧪 Testing API connectivity from browser...');

// Test 1: Basic fetch to backend
fetch('http://localhost:5000/api/patrol-management/officers', {
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer dummy-token-for-test'
  }
})
.then(response => {
  console.log('📡 Officers API Response Status:', response.status);
  return response.json();
})
.then(data => {
  console.log('👥 Officers Data:', data);
})
.catch(error => {
  console.error('❌ Officers API Error:', error);
});

// Test 2: Routes
fetch('http://localhost:5000/api/patrol-management/routes', {
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer dummy-token-for-test'
  }
})
.then(response => {
  console.log('📡 Routes API Response Status:', response.status);
  return response.json();
})
.then(data => {
  console.log('🛣️ Routes Data:', data);
})
.catch(error => {
  console.error('❌ Routes API Error:', error);
});

// Test 3: Schedules
fetch('http://localhost:5000/api/patrol-management/schedules', {
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer dummy-token-for-test'
  }
})
.then(response => {
  console.log('📡 Schedules API Response Status:', response.status);
  return response.json();
})
.then(data => {
  console.log('📅 Schedules Data:', data);
})
.catch(error => {
  console.error('❌ Schedules API Error:', error);
});
