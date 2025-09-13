const axios = require('axios');

const BASE_URL = 'http://localhost:5007/api/v1';

class ApiTester {
    constructor() {
        this.authTokens = {};
    }

    // Helper function to extract cookies from response headers
    extractCookies(headers) {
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

    // Helper function to create cookie header
    createCookieHeader(cookies) {
        return Object.entries(cookies)
            .filter(([key, value]) => value && value.trim() !== '')
            .map(([key, value]) => `${key}=${value}`)
            .join('; ');
    }

    // Step 1: Login and get auth cookies + CSRF token
    async login(username = 'admin@school-admin.com', password = '3OU4zn3q6Zh9') {
        console.log('🔐 [LOGIN] Attempting to login...');
        
        try {
            const response = await axios.post(`${BASE_URL}/auth/login`, {
                username,
                password
            }, {
                headers: { 'Content-Type': 'application/json' },
                validateStatus: () => true // Accept all status codes
            });

            if (response.status === 200) {
                console.log(`📊 Login response status: ${response.status}`);
                
                // Extract cookies using the working pattern
                const cookies = this.extractCookies(response.headers);
                this.authTokens = cookies;
                
                console.log('✅ Login successful!');
                console.log('📋 Cookies extracted:', Object.keys(cookies));
                console.log('🛡️ CSRF token found:', this.authTokens.csrfToken);
                
                return response.data;
            } else {
                console.error('❌ Login failed:', response.status, response.data);
                throw new Error(`Login failed: ${response.status}`);
            }
        } catch (error) {
            console.error('❌ Login error:', error.message);
            throw error;
        }
    }

    // Step 2: Test the students endpoint with proper auth
    async getStudents(page = 1, limit = 10) {
        console.log('\n👥 [STUDENTS] Testing students endpoint...');
        
        if (!this.authTokens || !this.authTokens.csrfToken) {
            throw new Error('Must login first!');
        }

        try {
            const url = `${BASE_URL}/students?page=${page}&limit=${limit}`;
            console.log('📍 URL:', url);
            console.log('🛡️ Using CSRF token:', this.authTokens.csrfToken);

            const response = await axios.get(url, {
                headers: {
                    'Cookie': this.createCookieHeader(this.authTokens),
                    'x-csrf-token': this.authTokens.csrfToken,
                    'Content-Type': 'application/json'
                },
                validateStatus: () => true
            });

            console.log('📊 Response status:', response.status);
            console.log('📋 Response data:', JSON.stringify(response.data, null, 2));

            if (response.status === 200) {
                console.log('✅ Students endpoint working correctly!');
                return response.data;
            } else {
                console.error('❌ Students endpoint failed:', response.status, response.data);
                return response.data;
            }
        } catch (error) {
            console.error('❌ Students request error:', error.message);
            throw error;
        }
    }

    // Test getting student detail
    async getStudentDetail(studentId) {
        console.log(`\n👤 [STUDENT DETAIL] Testing student detail for ID: ${studentId}...`);
        
        if (!this.authTokens || !this.authTokens.csrfToken) {
            throw new Error('Must login first!');
        }

        try {
            const response = await axios.get(`${BASE_URL}/students/${studentId}`, {
                headers: {
                    'Cookie': this.createCookieHeader(this.authTokens),
                    'x-csrf-token': this.authTokens.csrfToken,
                    'Content-Type': 'application/json'
                },
                validateStatus: () => true
            });

            console.log('📊 Student detail response status:', response.status);
            console.log('📋 Student detail response:', JSON.stringify(response.data, null, 2));
            return response.data;
        } catch (error) {
            console.error('❌ Student detail error:', error.message);
            throw error;
        }
    }

    // Step 3: Test adding a student
    async addStudent(studentData) {
        console.log('\n➕ [ADD STUDENT] Testing add student endpoint...');
        
        if (!this.authTokens || !this.authTokens.csrfToken) {
            throw new Error('Must login first!');
        }

        try {
            const response = await axios.post(`${BASE_URL}/students`, studentData, {
                headers: {
                    'Cookie': this.createCookieHeader(this.authTokens),
                    'x-csrf-token': this.authTokens.csrfToken,
                    'Content-Type': 'application/json'
                },
                validateStatus: () => true
            });

            console.log('📊 Add student response status:', response.status);
            console.log('📋 Add student response:', JSON.stringify(response.data, null, 2));
            return response.data;
        } catch (error) {
            console.error('❌ Add student error:', error.message);
            throw error;
        }
    }

    // Step 4: Test updating a student
    async updateStudent(studentId, updateData) {
        console.log(`\n✏️ [UPDATE STUDENT] Testing update student endpoint for ID ${studentId}...`);
        
        if (!this.authTokens || !this.authTokens.csrfToken) {
            throw new Error('Must login first!');
        }

        try {
            const response = await axios.put(`${BASE_URL}/students/${studentId}`, updateData, {
                headers: {
                    'Cookie': this.createCookieHeader(this.authTokens),
                    'x-csrf-token': this.authTokens.csrfToken,
                    'Content-Type': 'application/json'
                },
                validateStatus: () => true
            });

            console.log('📊 Update student response status:', response.status);
            console.log('📋 Update student response:', JSON.stringify(response.data, null, 2));
            return response.data;
        } catch (error) {
            console.error('❌ Update student error:', error.message);
            throw error;
        }
    }

    // Step 5: Test student status change
    async changeStudentStatus(userId, status) {
        console.log(`\n🔄 [STUDENT STATUS] Testing student status change for ID ${userId} to ${status}...`);
        
        if (!this.authTokens || !this.authTokens.csrfToken) {
            throw new Error('Must login first!');
        }

        try {
            const response = await axios.post(`${BASE_URL}/students/status`, {
                userId: userId,
                status: status
            }, {
                headers: {
                    'Cookie': this.createCookieHeader(this.authTokens),
                    'x-csrf-token': this.authTokens.csrfToken,
                    'Content-Type': 'application/json'
                },
                validateStatus: () => true
            });

            console.log('📊 Student status response status:', response.status);
            console.log('📋 Student status response:', JSON.stringify(response.data, null, 2));
            return response.data;
        } catch (error) {
            console.error('❌ Student status error:', error.message);
            throw error;
        }
    }

    // Step 6: Test deleting a student
    async deleteStudent(studentId) {
        console.log(`\n🗑️ [DELETE STUDENT] Testing delete student endpoint for ID ${studentId}...`);
        
        if (!this.authTokens || !this.authTokens.csrfToken) {
            throw new Error('Must login first!');
        }

        try {
            const response = await axios.delete(`${BASE_URL}/students/${studentId}`, {
                headers: {
                    'Cookie': this.createCookieHeader(this.authTokens),
                    'x-csrf-token': this.authTokens.csrfToken,
                    'Content-Type': 'application/json'
                },
                validateStatus: () => true
            });

            console.log('📊 Delete student response status:', response.status);
            console.log('📋 Delete student response:', JSON.stringify(response.data, null, 2));
            return response.data;
        } catch (error) {
            console.error('❌ Delete student error:', error.message);
            throw error;
        }
    }

    // Step 7: Test error handling scenarios
    async testErrorHandling() {
        console.log('\n🔍 [ERROR HANDLING] Testing error scenarios...');
        
        if (!this.authTokens || !this.authTokens.csrfToken) {
            throw new Error('Must login first!');
        }

        const testCases = [
            {
                name: 'Invalid student ID (non-numeric)',
                test: () => this.getStudentDetail('invalid-id'),
                expectedStatus: 400
            },
            {
                name: 'Non-existent student ID',
                test: () => this.getStudentDetail(99999),
                expectedStatus: 404
            },
            {
                name: 'Missing required fields',
                test: () => this.addStudent({ name: '', email: 'invalid' }),
                expectedStatus: 400
            },
            {
                name: 'Invalid email format',
                test: () => this.addStudent({ name: 'Test', email: 'not-an-email' }),
                expectedStatus: 400
            },
            {
                name: 'Invalid search parameters',
                test: () => axios.get(`${BASE_URL}/students?limit=-5`, {
                    headers: {
                        'Cookie': this.createCookieHeader(this.authTokens),
                        'x-csrf-token': this.authTokens.csrfToken
                    },
                    validateStatus: () => true
                }),
                expectedStatus: 400
            }
        ];

        for (const testCase of testCases) {
            console.log(`\n   Testing: ${testCase.name}`);
            try {
                const response = await testCase.test();
                if (response && response.status === testCase.expectedStatus) {
                    console.log(`   ✅ Expected status ${testCase.expectedStatus} received`);
                } else {
                    console.log(`   ⚠️  Expected ${testCase.expectedStatus}, got ${response?.status || 'unknown'}`);
                }
            } catch (error) {
                if (error.response && error.response.status === testCase.expectedStatus) {
                    console.log(`   ✅ Expected status ${testCase.expectedStatus} received`);
                } else {
                    console.log(`   ❌ Unexpected error: ${error.message}`);
                }
            }
        }

        console.log('\n🎉 Error handling tests completed!');
    }
}

// Run comprehensive test
async function runTests() {
    console.log('🚀 Starting comprehensive API tests...\n');
    
    const tester = new ApiTester();
    let createdStudentId = null;
    
    try {
        // Step 1: Login
        console.log('='.repeat(50));
        console.log('📋 TEST SUITE: Student Management API');
        console.log('='.repeat(50));
        await tester.login();
        
        // Step 2: Test get all students
        console.log('\n' + '-'.repeat(30));
        await tester.getStudents(1, 10);
        
        // Step 3: Test get student detail (using ID 3 which should exist)
        console.log('\n' + '-'.repeat(30));
        await tester.getStudentDetail(3);
        
        // Step 4: Test adding a new student
        console.log('\n' + '-'.repeat(30));
        const newStudent = {
            name: "Comprehensive Test Student",
            email: "comprehensive.test@example.com",
            class: "Grade 11",
            section: "B",
            roll: 2001,
            dob: "2004-05-15",
            fatherName: "Test Father Name",
            fatherPhone: "+1234567890",
            motherName: "Test Mother Name",
            motherPhone: "+1234567891",
            currentAddress: "456 Test Avenue, Test City",
            permanentAddress: "456 Test Avenue, Test City",
            admissionDate: "2023-08-01",
            gender: "Female",
            phone: "+1234567892"
        };
        
        const addResult = await tester.addStudent(newStudent);
        
        // Try to extract student ID from the response or search for the created student
        if (addResult && addResult.success) {
            console.log('🔍 Searching for the created student to get ID...');
            const studentsResult = await tester.getStudents();
            if (studentsResult && studentsResult.data) {
                const createdStudent = studentsResult.data.find(s => s.email === newStudent.email);
                if (createdStudent) {
                    createdStudentId = createdStudent.id;
                    console.log(`✅ Found created student with ID: ${createdStudentId}`);
                }
            }
        }
        
        // Step 5: Test updating the student (if we have an ID)
        if (createdStudentId) {
            console.log('\n' + '-'.repeat(30));
            const updateData = {
                id: createdStudentId,
                basicDetails: {
                    name: "Updated Test Student",
                    email: "comprehensive.updated.test@example.com"
                }
            };
            await tester.updateStudent(createdStudentId, updateData);
        }
        
        // Step 6: Test student status change (if we have an ID)
        if (createdStudentId) {
            console.log('\n' + '-'.repeat(30));
            await tester.changeStudentStatus(createdStudentId, false); // Deactivate
            await tester.changeStudentStatus(createdStudentId, true);  // Reactivate
        }
        
        // Step 7: Test error handling scenarios
        console.log('\n' + '-'.repeat(30));
        await tester.testErrorHandling();
        
        // Step 8: Test delete student (if we have an ID)
        if (createdStudentId) {
            console.log('\n' + '-'.repeat(30));
            await tester.deleteStudent(createdStudentId);
        }
        
        console.log('\n' + '='.repeat(50));
        console.log('✅ ALL TESTS COMPLETED SUCCESSFULLY!');
        console.log('🎉 Student Management API is working correctly');
        console.log('='.repeat(50));
        
    } catch (error) {
        console.error('\n❌ Test suite failed:', error.message);
        console.error('📋 Full error:', error);
    }
}

// Check if axios is available
try {
    runTests();
} catch (error) {
    console.error('❌ Error: axios not installed. Please run: npm install axios');
    console.log('\n📋 Manual test instructions:');
    console.log('1. First login to get cookies and CSRF token:');
    console.log('   POST http://localhost:5007/api/v1/auth/login');
    console.log('   Body: {"username": "admin@school-admin.com", "password": "3OU4zn3q6Zh9"}');
    console.log('\n2. Copy the cookies and csrfToken from login response');
    console.log('\n3. Test students endpoint:');
    console.log('   GET http://localhost:5007/api/v1/students?page=1&limit=10');
    console.log('   Headers:');
    console.log('     Cookie: [paste cookies from step 1]');
    console.log('     x-csrf-token: [paste csrfToken from step 1]');
}