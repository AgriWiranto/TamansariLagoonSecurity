// Simple test untuk check connectivity tanpa auth
fetch('http://localhost:5000/api/patrol-management/routes-test')
  .then(response => {
    console.log('🧪 Test Routes Response Status:', response.status);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  })
  .then(data => {
    console.log('✅ Test Routes Data:', data);
  })
  .catch(error => {
    console.error('❌ Test Routes Error:', error);
  });
