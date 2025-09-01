const express = require('express');
const { pool } = require('./config/database');

async function testAPIEndpoint() {
  try {
    console.log('Testing security team API endpoint...');
    
    // Simulate the API call
    const [rows] = await pool.execute(`
      SELECT 
        st.*,
        u.first_name,
        u.last_name,
        u.email,
        u.phone,
        u.profile_image
      FROM security_team st
      JOIN users u ON st.user_id = u.id
      WHERE st.is_active = TRUE
      ORDER BY st.rank, st.created_at DESC
    `);
    
    const response = {
      success: true,
      data: rows
    };
    
    console.log('API Response:', JSON.stringify(response, null, 2));
    console.log('Number of team members:', rows.length);
    
  } catch (error) {
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    process.exit(0);
  }
}

testAPIEndpoint();
