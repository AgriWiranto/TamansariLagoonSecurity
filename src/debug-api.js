// Debugging API connection issue
console.log('🔧 Debug API Connection Issues');

// Check if patrolAPI is available
import { patrolAPI } from './services/api.js';

console.log('📡 patrolAPI object:', patrolAPI);

// Test direct API calls with detailed logging
async function debugAPI() {
  try {
    console.log('🧪 Testing Officers API...');
    
    const officersResponse = await patrolAPI.getOfficers();
    console.log('✅ Officers Response:', officersResponse);
    
    console.log('🧪 Testing Routes API...');
    const routesResponse = await patrolAPI.getRoutes();
    console.log('✅ Routes Response:', routesResponse);
    
    console.log('🧪 Testing Schedules API...');
    const schedulesResponse = await patrolAPI.getSchedules();
    console.log('✅ Schedules Response:', schedulesResponse);
    
  } catch (error) {
    console.error('❌ API Debug Error:', error);
    console.error('📋 Error details:', {
      message: error.message,
      response: error.response,
      request: error.request,
      stack: error.stack
    });
  }
}

// Export for use in browser console
window.debugAPI = debugAPI;
window.patrolAPI = patrolAPI;

console.log('🎯 Debug functions available: window.debugAPI(), window.patrolAPI');
