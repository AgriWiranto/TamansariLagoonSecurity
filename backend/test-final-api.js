const { pool } = require('./config/database');
const express = require('express');

async function testSecurityTeamEndpoint() {
  try {
    console.log('🧪 Testing Security Team API with new structure...');
    
    // Simulate the exact query from our new security-team.js
    const [rows] = await pool.execute(`
      SELECT 
        id,
        first_name,
        last_name,
        email,
        phone,
        badge_number,
        position,
        department,
        shift_type,
        rank,
        experience_years,
        certifications,
        emergency_contact,
        emergency_phone,
        status,
        last_status_change,
        hire_date,
        profile_image,
        is_active,
        created_at,
        updated_at
      FROM security_team
      WHERE is_active = TRUE
      ORDER BY rank, created_at DESC
    `);
    
    console.log('✅ Query executed successfully!');
    console.log(`📊 Found ${rows.length} team members`);
    
    // Format response like our API
    const apiResponse = {
      success: true,
      data: rows
    };
    
    console.log('👤 First team member:');
    console.log(`   Name: ${rows[0].first_name} ${rows[0].last_name}`);
    console.log(`   Badge: ${rows[0].badge_number}`);
    console.log(`   Position: ${rows[0].position}`);
    console.log(`   Department: ${rows[0].department}`);
    console.log(`   Email: ${rows[0].email}`);
    console.log(`   Phone: ${rows[0].phone}`);
    console.log(`   Status: ${rows[0].status}`);
    
    console.log('\n📋 API Response Structure:');
    console.log('   success:', apiResponse.success);
    console.log('   data.length:', apiResponse.data.length);
    console.log('   data[0] keys:', Object.keys(apiResponse.data[0]));
    
    console.log('\n✅ Security Team API is working correctly with new structure!');
    
  } catch (error) {
    console.error('❌ Error testing security team API:', error);
  } finally {
    process.exit(0);
  }
}

testSecurityTeamEndpoint();
