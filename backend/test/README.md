# Test Documentation

This directory contains all test files for the Student Management System backend API.

## 📁 Test Files Overview

### 1. `test-db-simple.js`
**Purpose**: Basic database connectivity and data verification test
- Tests PostgreSQL connection
- Verifies database schema
- Checks user count and admin user existence
- Validates students view functionality

**Usage**:
```bash
node test/test-db-simple.js
```

**Expected Output**:
- Database connection status
- Total user count
- Admin user verification
- Students view data

### 2. `test-api-with-csrf.js`
**Purpose**: Comprehensive API testing with proper authentication flow
- Complete login process with cookie extraction
- CSRF token handling
- Students CRUD operations testing
- Proper error handling and logging

**Usage**:
```bash
# Start server first
node src/server.js

# In another terminal
node test/test-api-with-csrf.js
```

**Features**:
- Automatic cookie management
- CSRF token extraction and usage
- Detailed logging for debugging
- Proper error handling

### 3. `test-student-add.js`
**Purpose**: Direct database testing of student_add_update stored procedure
- Tests the PostgreSQL stored procedure directly
- Validates correct payload format
- Bypasses API layer for direct DB testing

**Usage**:
```bash
node test/test-student-add.js
```

**What it tests**:
- Stored procedure functionality
- Field name mapping
- Database constraints
- Return value handling

### 4. `test-student-detailed.js`
**Purpose**: Most comprehensive API testing script
- Full authentication flow
- Detailed logging at every step
- Performance monitoring
- Memory usage tracking
- Error diagnosis

**Usage**:
```bash
# Start server first
node src/server.js

# In another terminal
node test/test-student-detailed.js
```

**Features**:
- Step-by-step authentication logging
- Cookie parsing with empty value filtering
- CSRF token validation
- Request/response timing
- Memory usage monitoring
- Detailed error analysis

## 🚀 Running All Tests

### Prerequisites
1. PostgreSQL server running
2. Database `school_mgmt` created and seeded
3. Environment variables properly set
4. All npm dependencies installed

### Quick Test Run
```bash
# 1. Test database connectivity
node test/test-db-simple.js

# 2. Start the server
node src/server.js &

# 3. Run comprehensive API tests
node test/test-student-detailed.js

# 4. Test direct stored procedure
node test/test-student-add.js
```

## 📊 Test Results Interpretation

### ✅ Successful Test Indicators
- `✅ Database connected successfully!`
- `✅ Login successful!`
- `✅ Student added successfully!`
- `📊 Response status: 200/201`
- Memory usage under 500MB

### ❌ Common Issues and Solutions

#### Database Connection Failed
```
❌ Database connection: FAILED
```
**Solution**: Check PostgreSQL service and DATABASE_URL

#### Authentication Failed
```
❌ Failed to add student - Status: 401
Error: "Unauthorized. Please provide valid tokens."
```
**Solution**: Check cookie handling and CSRF token extraction

#### Invalid CSRF Token
```
❌ Error: "Invalid csrf token"
```
**Solution**: Ensure CSRF token in cookie matches x-csrf-token header

#### Student Add Failed
```
❌ Error: "Unable to add student"
```
**Solution**: Check field names match stored procedure expectations

## 🔧 Debugging with Tests

### Memory Issues
Run `test-student-detailed.js` to monitor memory usage:
```bash
node --max-old-space-size=4096 test/test-student-detailed.js
```

### Performance Issues
Check timing logs in detailed test:
- Database query time
- Authentication time
- Total request time

### Database Issues
Use `test-db-simple.js` for quick database diagnostics:
- Connection status
- Schema validation
- Data integrity

## 📋 Test Data

### Default Test Users
- **Admin**: `admin@school-admin.com` / `3OU4zn3q6Zh9`
- **Students**: Alice Johnson, Bob Smith, Carol Davis

### Test Student Data Format
```json
{
  "name": "Test Student",
  "email": "test@example.com",
  "class": "Grade 10",
  "section": "A", 
  "roll": 999,
  "dob": "2005-01-15",
  "fatherName": "Father Name",
  "fatherPhone": "+1234567890",
  "motherName": "Mother Name", 
  "motherPhone": "+1234567891",
  "currentAddress": "Current Address",
  "permanentAddress": "Permanent Address",
  "admissionDate": "2023-01-15",
  "gender": "Male",
  "phone": "+1234567890"
}
```

## 🛠️ Troubleshooting Guide

### 1. Server Won't Start
```bash
# Check port availability
netstat -an | findstr :5007

# Start with debug output
DEBUG=* node src/server.js
```

### 2. Database Connection Issues
```bash
# Test connection directly
node test/test-db-simple.js

# Check PostgreSQL service
# Windows: services.msc -> PostgreSQL
```

### 3. Authentication Problems
- Verify cookies are properly extracted
- Check CSRF token format
- Ensure tokens haven't expired (15 min access, 8 hour refresh)

### 4. Memory/Performance Issues
```bash
# Start with memory monitoring
node --trace-warnings --max-old-space-size=4096 src/server.js

# Monitor with detailed test
node test/test-student-detailed.js
```

## 📈 Test Metrics

### Performance Benchmarks
- Database query: < 50ms
- Authentication: < 100ms
- Student creation: < 2000ms
- Memory usage: < 500MB during normal operation

### Coverage
- ✅ Database connectivity
- ✅ Authentication flow
- ✅ CSRF protection
- ✅ Student CRUD operations
- ✅ Error handling
- ✅ Memory monitoring
- ✅ Performance tracking

## 🔄 Continuous Testing

For development, you can use nodemon to auto-restart and re-test:

```bash
# Install nodemon globally
npm install -g nodemon

# Auto-restart server on changes
nodemon src/server.js

# Auto-run tests on changes
nodemon test/test-student-detailed.js
```