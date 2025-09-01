// Simple test for database connection
const mysql = require('mysql2/promise');
require('dotenv').config();

async function testDatabase() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'security_lagoon'
        });

        console.log('✅ Database connection successful');
        
        // Test a simple query
        const [rows] = await connection.execute('SELECT 1 as test');
        console.log('✅ Database query successful:', rows);
        
        await connection.end();
        
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
    }
}

testDatabase();
