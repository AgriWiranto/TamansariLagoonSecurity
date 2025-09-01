const { pool } = require('./config/database.js');

async function checkSecurityTeamData() {
  try {
    const [members] = await pool.execute('SELECT id, first_name, last_name, badge_number, email FROM security_team ORDER BY id');
    console.log('Security Team Members:');
    console.log('ID | Badge | Name | Email');
    console.log('---|-------|------|------');
    members.forEach(member => {
      console.log(`${member.id} | ${member.badge_number || 'NULL'} | ${member.first_name} ${member.last_name} | ${member.email}`);
    });
    
    // Check for duplicate IDs
    const ids = members.map(m => m.id);
    const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
    console.log('\nDuplicate IDs:', duplicateIds.length > 0 ? duplicateIds : 'None');
    
    // Check for duplicate badge numbers
    const badges = members.map(m => m.badge_number).filter(b => b);
    const duplicateBadges = badges.filter((badge, index) => badges.indexOf(badge) !== index);
    console.log('Duplicate Badge Numbers:', duplicateBadges.length > 0 ? duplicateBadges : 'None');
    
    // Check for duplicate names
    const names = members.map(m => `${m.first_name}-${m.last_name}`);
    const duplicateNames = names.filter((name, index) => names.indexOf(name) !== index);
    console.log('Duplicate Names:', duplicateNames.length > 0 ? duplicateNames : 'None');
    
    // Check for invalid data that could cause issues
    const invalidMembers = members.filter(m => !m.id || !m.first_name || !m.last_name);
    console.log('Invalid Members (missing ID/name):', invalidMembers.length);
    if (invalidMembers.length > 0) {
      console.log('Invalid entries:', invalidMembers);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkSecurityTeamData();
