const { Pool } = require("pg");
require("dotenv").config();

async function testDatabaseConnection() {
    console.log('🔍 Testing database connection...');
    console.log('📍 DATABASE_URL:', process.env.DATABASE_URL ? 'Set' : 'Not set');
    
    if (!process.env.DATABASE_URL) {
        console.log('❌ DATABASE_URL environment variable is not set');
        console.log('💡 Please check your .env file');
        return;
    }
    
    const pool = new Pool({
        connectionString: process.env.DATABASE_URL,
    });

    try {
        // Test basic connection
        const client = await pool.connect();
        console.log('✅ Database connection successful!');
        
        // Test basic query
        const result = await client.query('SELECT NOW() as current_time');
        console.log('⏰ Database time:', result.rows[0].current_time);
        
        // Check if users table exists (for login functionality)
        const tableCheck = await client.query(`
            SELECT EXISTS (
                SELECT FROM information_schema.tables 
                WHERE table_schema = 'public' 
                AND table_name = 'users'
            );
        `);
        
        if (tableCheck.rows[0].exists) {
            console.log('✅ Users table exists');
            
            // Check if admin user exists
            const adminCheck = await client.query(
                "SELECT id, name, email FROM users WHERE email = $1",
                ['admin@school-admin.com']
            );
            
            if (adminCheck.rows.length > 0) {
                console.log('✅ Admin user found:', adminCheck.rows[0]);
            } else {
                console.log('❌ Admin user not found');
                console.log('💡 You may need to seed the database');
            }
        } else {
            console.log('❌ Users table does not exist');
            console.log('💡 You may need to run database migrations');
        }
        
        client.release();
        console.log('✅ Database test completed successfully');
        
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        console.error('📋 Full error:', error);
        
        if (error.code === 'ECONNREFUSED') {
            console.log('💡 Database server is not running or connection details are incorrect');
        } else if (error.code === 'ENOTFOUND') {
            console.log('💡 Database host not found - check your DATABASE_URL');
        } else if (error.code === '28P01') {
            console.log('💡 Authentication failed - check username/password in DATABASE_URL');
        }
    } finally {
        await pool.end();
    }
}

testDatabaseConnection();