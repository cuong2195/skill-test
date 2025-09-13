const axios = require('axios');

async function testLoginEndpoint() {
    console.log('🔍 Testing login endpoint directly...');
    
    const loginData = {
        username: 'admin@school-admin.com',
        password: '3OU4zn3q6Zh9'
    };
    
    console.log('📋 Login payload:', loginData);
    console.log('📍 URL: http://localhost:5007/api/v1/auth/login');
    
    try {
        const response = await axios.post('http://localhost:5007/api/v1/auth/login', loginData, {
            headers: {
                'Content-Type': 'application/json'
            },
            timeout: 5000,
            validateStatus: () => true // Accept all status codes
        });
        
        console.log('📊 Response Status:', response.status);
        console.log('📋 Response Headers:', response.headers);
        console.log('📋 Response Data:', response.data);
        
        if (response.headers['set-cookie']) {
            console.log('🍪 Cookies:', response.headers['set-cookie']);
        }
        
        if (response.status === 200) {
            console.log('✅ Login successful!');
        } else {
            console.log('❌ Login failed with status:', response.status);
        }
        
    } catch (error) {
        console.error('❌ Login request failed:', error.message);
        
        if (error.code === 'ECONNREFUSED') {
            console.log('💡 Server is not responding on port 5007');
        } else if (error.code === 'ECONNRESET') {
            console.log('💡 Connection was reset - server might be restarting');
        } else if (error.code === 'ETIMEDOUT') {
            console.log('💡 Request timed out - server might be overloaded');
        }
        
        console.error('📋 Full error:', error.response?.data || error);
    }
}

testLoginEndpoint();