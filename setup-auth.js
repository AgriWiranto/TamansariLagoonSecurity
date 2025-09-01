#!/usr/bin/env node

console.log('🚀 Setting up React Admin Dashboard Authentication...\n');

const { execSync } = require('child_process');
const path = require('path');

// Function to run command and handle errors
function runCommand(command, description) {
  console.log(`📦 ${description}...`);
  try {
    execSync(command, { stdio: 'inherit', cwd: process.cwd() });
    console.log(`✅ ${description} completed\n`);
  } catch (error) {
    console.error(`❌ ${description} failed:`, error.message);
    process.exit(1);
  }
}

// Check if we're in the right directory
const backendDir = path.join(__dirname, 'backend');
const frontendDir = process.cwd();

console.log('Setting up backend dependencies...');
try {
  process.chdir(backendDir);
  runCommand('npm install', 'Installing backend dependencies');
  
  console.log('Creating test users...');
  runCommand('node create-test-user.js', 'Creating test users');
  
  console.log('Starting backend server...');
  console.log('Run: npm start (in backend directory)');
  
} catch (error) {
  console.error('Setup failed:', error.message);
}

// Go back to frontend directory
process.chdir(frontendDir);

console.log('\n🎉 Setup completed!');
console.log('\nTo get started:');
console.log('1. Make sure your MySQL server is running');
console.log('2. Create database: CREATE DATABASE security_lagoon;');
console.log('3. Run the schema: mysql -u root -p security_lagoon < database/admin_dashboard_schema.sql');
console.log('4. Start backend: cd backend && npm start');
console.log('5. Start frontend: npm start');
console.log('\nTest accounts created:');
console.log('Admin: admin@example.com / admin123');
console.log('User: user@example.com / user123');
