# Student Management API - Testing Guide

## Overview
This guide covers testing the Student Management API with comprehensive error handling, CSRF protection, and authentication.

## Prerequisites
1. **Server Running**: Ensure the backend server is running on port 5007
   ```bash
   cd backend
   npm start
   ```

2. **Database Setup**: Ensure PostgreSQL database is running and properly configured

3. **Environment Variables**: Check that all required environment variables are set in `.env`

## Test Files

### 1. Comprehensive API Test (`test/test-api-with-csrf.js`)
**Purpose**: Complete end-to-end testing of all student API endpoints with proper CSRF handling

**Features**:
- ✅ Authentication with CSRF token extraction
- ✅ All CRUD operations (Create, Read, Update, Delete)
- ✅ Error handling validation
- ✅ Status change operations
- ✅ Proper cookie and header management

**Run Command**:
```bash
node test/test-api-with-csrf.js
```

**Expected Output**:
- Login successful with CSRF token extraction
- All student operations working
- Error scenarios properly handled
- Status codes: 200 (success), 201 (created), 400 (bad request), 404 (not found)

### 2. Student Add Test (`test/test-student-add.js`)
**Purpose**: Focused testing of student creation via API

**Run Command**:
```bash
node test/test-student-add.js
```

### 3. Student Delete Test (`test/test-student-delete.js`)
**Purpose**: Comprehensive testing of student deletion with authentication

**Run Command**:
```bash
node test/test-student-delete.js
```

## Authentication & CSRF Flow

### 1. Login Process
```javascript
// POST /api/v1/auth/login
{
  "username": "admin@school-admin.com",
  "password": "3OU4zn3q6Zh9"
}
```

### 2. Token Extraction
The login response includes:
- **Cookies**: `accessToken`, `refreshToken`, `csrfToken`
- **Headers**: `set-cookie` containing all authentication tokens

### 3. Authenticated Requests
All subsequent requests must include:
```javascript
headers: {
  'Cookie': 'accessToken=...; refreshToken=...; csrfToken=...',
  'x-csrf-token': 'extracted-csrf-token-value',
  'Content-Type': 'application/json'
}
```

## API Endpoints Tested

### Students Endpoints
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/v1/students` | Get all students | ✅ |
| GET | `/api/v1/students/:id` | Get student details | ✅ |
| POST | `/api/v1/students` | Create new student | ✅ |
| PUT | `/api/v1/students/:id` | Update student | ✅ |
| POST | `/api/v1/students/status` | Change student status | ✅ |
| DELETE | `/api/v1/students/:id` | Delete student | ✅ |

## Error Handling Testing

### Test Scenarios Covered
1. **Invalid Input Validation**:
   - Non-numeric student IDs
   - Invalid email formats
   - Missing required fields
   - Invalid search parameters

2. **Database Error Handling**:
   - Non-existent records
   - Constraint violations
   - Connection issues

3. **Authentication Errors**:
   - Missing tokens
   - Invalid tokens
   - Expired sessions

### Expected Error Responses
```javascript
// 400 Bad Request
{
  "success": false,
  "message": "Student ID must be a valid positive number"
}

// 404 Not Found
{
  "success": false,
  "message": "Student with ID 99999 not found"
}

// 401 Unauthorized
{
  "error": "Unauthorized. Please provide valid tokens."
}
```

## Enhanced Error Handling Features

### Repository Layer (`students-repository.js`)
- ✅ Custom `DatabaseError` class
- ✅ PostgreSQL error code mappings
- ✅ Input validation for all parameters
- ✅ Specific error messages for different scenarios

### Service Layer (`students-service.js`)
- ✅ Business logic validation
- ✅ Proper `ApiError` usage
- ✅ Email format validation
- ✅ Comprehensive input checking

### Controller Layer (`students-controller.js`)
- ✅ Consistent response formatting
- ✅ Proper HTTP status codes
- ✅ Clean error propagation
- ✅ No unnecessary logging

## Troubleshooting

### Common Issues

#### 1. Authentication Failures (401 Unauthorized)
**Problem**: All requests return 401 even after successful login
**Possible Causes**:
- CSRF token not properly extracted
- Cookie format incorrect
- Token expiration
- Middleware configuration issue

**Solution**:
```javascript
// Check token extraction
console.log('Extracted cookies:', cookies);
console.log('CSRF token:', csrfToken);

// Verify header format
headers: {
  'Cookie': 'accessToken=value; refreshToken=value; csrfToken=value',
  'x-csrf-token': 'csrf-token-value'
}
```

#### 2. CSRF Token Issues
**Problem**: "Invalid csrf token" error
**Solution**: Ensure CSRF token is extracted from cookies and sent in `x-csrf-token` header

#### 3. Connection Refused (ECONNREFUSED)
**Problem**: Cannot connect to server
**Solution**: 
- Verify server is running: `npm start`
- Check port 5007 is available
- Ensure no firewall blocking

#### 4. Database Connection Issues
**Problem**: Database operations fail
**Solution**:
- Check PostgreSQL is running
- Verify DATABASE_URL environment variable
- Test database connection

## Test Data

### Sample Student Data
```javascript
{
  name: "Test Student",
  email: "test.student@example.com",
  class: "Grade 10",
  section: "A",
  roll: 1001,
  dob: "2005-01-15",
  fatherName: "Test Father",
  fatherPhone: "+1234567890",
  motherName: "Test Mother",
  motherPhone: "+1234567891",
  currentAddress: "123 Test Street",
  permanentAddress: "123 Test Street",
  admissionDate: "2023-01-15",
  gender: "Male",
  phone: "+1234567892"
}
```

## Manual Testing with Postman/curl

### 1. Login
```bash
curl -X POST http://localhost:5007/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin@school-admin.com","password":"3OU4zn3q6Zh9"}' \
  -c cookies.txt
```

### 2. Get Students
```bash
curl -X GET http://localhost:5007/api/v1/students \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: YOUR_CSRF_TOKEN" \
  -b cookies.txt
```

## Next Steps

1. **Fix Authentication Issue**: Investigate why authenticated requests return 401
2. **Add Integration Tests**: Create automated test suite with proper setup/teardown
3. **Performance Testing**: Add load testing for API endpoints
4. **API Documentation**: Generate OpenAPI/Swagger documentation

## Summary

The error handling implementation is **complete** across all layers:
- ✅ Repository layer with database error handling
- ✅ Service layer with business logic validation  
- ✅ Controller layer with proper response formatting
- ✅ Comprehensive test suite created

**Authentication issue identified**: All tests show proper CSRF token extraction but 401 responses suggest middleware configuration needs investigation.