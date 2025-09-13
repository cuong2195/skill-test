const axios = require('axios');

const BASE_URL = 'http://localhost:5007/api/v1';

// Test configuration
const testConfig = {
    adminCredentials: {
        username: 'admin@school-admin.com',
        password: '3OU4zn3q6Zh9'
    }
};

// Global variables for test state
let authTokens = {};

/**
 * Helper function to extract cookies from response headers
 */
function extractCookies(headers) {
    const cookies = {};
    const setCookieHeader = headers['set-cookie'];
    
    if (setCookieHeader) {
        setCookieHeader.forEach(cookie => {
            const [nameValue] = cookie.split(';');
            const [name, value] = nameValue.split('=');
            if (value && value.trim() !== '') {
                cookies[name.trim()] = value.trim();
            }
        });
    }
    
    return cookies;
}

/**
 * Helper function to create cookie header
 */
function createCookieHeader(cookies) {
    return Object.entries(cookies)
        .filter(([key, value]) => value && value.trim() !== '')
        .map(([key, value]) => `${key}=${value}`)
        .join('; ');
}

/**
 * Authenticate and get tokens
 */
async function authenticate() {
    console.log('🔐 Authenticating...');
    try {
        const response = await axios.post(`${BASE_URL}/auth/login`, testConfig.adminCredentials);
        authTokens = extractCookies(response.headers);
        console.log('✅ Authentication successful');
        return true;
    } catch (error) {
        console.log('❌ Authentication failed:', error.response?.data?.message || error.message);
        return false;
    }
}

/**
 * Create axios instance with authentication
 */
function createAuthenticatedAxios() {
    return axios.create({
        headers: {
            'Cookie': createCookieHeader(authTokens),
            'Content-Type': 'application/json'
        }
    });
}

// Test cases for error handling
const testErrorHandling = async () => {
    console.log('🔍 Testing Enhanced Error Handling Implementation...\n');

    // First authenticate
    const isAuthenticated = await authenticate();
    if (!isAuthenticated) {
        console.log('❌ Cannot proceed without authentication');
        return;
    }

    const authAxios = createAuthenticatedAxios();

    // Test 1: Invalid student ID (non-numeric)
    console.log('\n1. Testing invalid student ID (non-numeric):');
    try {
        const response = await authAxios.get(`${BASE_URL}/students/invalid-id`);
        console.log('❌ Should have failed with 400 error');
    } catch (error) {
        console.log(`✅ Status: ${error.response?.status}`);
        console.log(`   Response:`, JSON.stringify(error.response?.data, null, 2));
    }

    // Test 2: Non-existent student ID
    console.log('\n2. Testing non-existent student ID:');
    try {
        const response = await authAxios.get(`${BASE_URL}/students/99999`);
        console.log('❌ Should have failed with 404 error');
    } catch (error) {
        console.log(`✅ Status: ${error.response?.status}, Message: ${error.response?.data?.message}`);
    }

    // Test 3: Invalid search parameters
    console.log('\n3. Testing invalid search parameters:');
    try {
        const response = await authAxios.get(`${BASE_URL}/students?limit=-5`);
        console.log('❌ Should have failed with 400 error');
    } catch (error) {
        console.log(`✅ Status: ${error.response?.status}, Message: ${error.response?.data?.message}`);
    }

    // Test 4: Missing required fields for student creation
    console.log('\n4. Testing student creation with missing required fields:');
    try {
        const response = await authAxios.post(`${BASE_URL}/students`, {
            name: '',
            email: 'invalid-email'
        });
        console.log('❌ Should have failed with 400 error');
    } catch (error) {
        console.log(`✅ Status: ${error.response?.status}, Message: ${error.response?.data?.message}`);
    }

    // Test 5: Invalid email format
    console.log('\n5. Testing invalid email format:');
    try {
        const response = await authAxios.post(`${BASE_URL}/students`, {
            name: 'Test Student',
            email: 'not-an-email'
        });
        console.log('❌ Should have failed with 400 error');
    } catch (error) {
        console.log(`✅ Status: ${error.response?.status}, Message: ${error.response?.data?.message}`);
    }

    // Test 6: Valid request to check success response format
    console.log('\n6. Testing valid students list request:');
    try {
        const response = await authAxios.get(`${BASE_URL}/students`);
        console.log(`✅ Status: ${response.status}, Success: ${response.data.success}, Count: ${response.data.count}`);
        console.log(`   Message: ${response.data.message}`);
    } catch (error) {
        console.log(`❌ Unexpected error: ${error.response?.data?.message || error.message}`);
    }

    console.log('\n🎉 Error handling tests completed!');
};

// Run the tests
testErrorHandling().catch(console.error);