const { processDBRequest } = require("../../utils");

/**
 * Database error codes mapping for PostgreSQL
 */
const DB_ERROR_CODES = {
  UNIQUE_VIOLATION: '23505',
  FOREIGN_KEY_VIOLATION: '23503',
  NOT_NULL_VIOLATION: '23502',
  CHECK_VIOLATION: '23514',
  CONNECTION_ERROR: 'ECONNREFUSED',
  TIMEOUT_ERROR: 'ETIMEDOUT'
};

/**
 * Custom database error class
 */
class DatabaseError extends Error {
  constructor(message, code, originalError) {
    super(message);
    this.name = 'DatabaseError';
    this.code = code;
    this.originalError = originalError;
  }
}

/**
 * Handle and format database errors
 */
const handleDatabaseError = (error, operation) => {
  console.error(`[REPOSITORY ERROR] ${operation}:`, error.message);
  
  if (error.code === DB_ERROR_CODES.UNIQUE_VIOLATION) {
    if (error.detail?.includes('email')) {
      throw new DatabaseError('Email already exists', 'EMAIL_EXISTS', error);
    }
    throw new DatabaseError('Duplicate entry found', 'DUPLICATE_ENTRY', error);
  }
  
  if (error.code === DB_ERROR_CODES.FOREIGN_KEY_VIOLATION) {
    throw new DatabaseError('Referenced record not found', 'FOREIGN_KEY_ERROR', error);
  }
  
  if (error.code === DB_ERROR_CODES.NOT_NULL_VIOLATION) {
    throw new DatabaseError('Required field is missing', 'MISSING_FIELD', error);
  }
  
  if (error.code === DB_ERROR_CODES.CONNECTION_ERROR) {
    throw new DatabaseError('Database connection failed', 'CONNECTION_ERROR', error);
  }
  
  if (error.code === DB_ERROR_CODES.TIMEOUT_ERROR) {
    throw new DatabaseError('Database operation timed out', 'TIMEOUT_ERROR', error);
  }
  
  // Generic database error
  throw new DatabaseError(`Database operation failed: ${error.message}`, 'UNKNOWN_DB_ERROR', error);
};

const getRoleId = async (roleName) => {
  try {
    if (!roleName || typeof roleName !== 'string') {
      throw new DatabaseError('Role name is required and must be a string', 'INVALID_INPUT');
    }
    
    const query = "SELECT id FROM roles WHERE name ILIKE $1";
    const queryParams = [roleName];
    const { rows } = await processDBRequest({ query, queryParams });
    
    if (rows.length === 0) {
      throw new DatabaseError(`Role '${roleName}' not found`, 'ROLE_NOT_FOUND');
    }
    
    return rows[0].id;
  } catch (error) {
    if (error instanceof DatabaseError) {
      throw error;
    }
    handleDatabaseError(error, 'getRoleId');
  }
};

const findAllStudents = async (payload) => {
  try {
    // Input validation
    if (!payload || typeof payload !== 'object') {
      throw new DatabaseError('Invalid payload provided', 'INVALID_INPUT');
    }

    const { name, className, section, roll } = payload;
    
    // Validate roll number if provided
    if (roll !== undefined && (isNaN(roll) || roll < 0)) {
      throw new DatabaseError('Roll number must be a positive number', 'INVALID_ROLL');
    }

    let query = `
        SELECT
            t1.id,
            t1.name,
            t1.email,
            t1.last_login AS "lastLogin",
            t1.is_active AS "systemAccess"
        FROM users t1
        LEFT JOIN user_profiles t3 ON t1.id = t3.user_id
        WHERE t1.role_id = 3`;
    
    let queryParams = [];
    
    if (name) {
      query += ` AND t1.name ILIKE $${queryParams.length + 1}`;
      queryParams.push(`%${name}%`);
    }
    if (className) {
      query += ` AND t3.class_name = $${queryParams.length + 1}`;
      queryParams.push(className);
    }
    if (section) {
      query += ` AND t3.section_name = $${queryParams.length + 1}`;
      queryParams.push(section);
    }
    if (roll !== undefined) {
      query += ` AND t3.roll = $${queryParams.length + 1}`;
      queryParams.push(roll);
    }

    query += " ORDER BY t1.id";

    const { rows } = await processDBRequest({ query, queryParams });
    return rows;
  } catch (error) {
    if (error instanceof DatabaseError) {
      throw error;
    }
    handleDatabaseError(error, 'findAllStudents');
  }
};

const addOrUpdateStudent = async (payload) => {
  try {
    // Input validation
    if (!payload || typeof payload !== 'object') {
      throw new DatabaseError('Student data is required', 'INVALID_INPUT');
    }

    // Required fields validation
    const requiredFields = ['name', 'email'];
    for (const field of requiredFields) {
      if (!payload[field] || typeof payload[field] !== 'string' || payload[field].trim() === '') {
        throw new DatabaseError(`${field} is required and cannot be empty`, 'MISSING_REQUIRED_FIELD');
      }
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(payload.email)) {
      throw new DatabaseError('Invalid email format', 'INVALID_EMAIL_FORMAT');
    }

    const query = "SELECT * FROM student_add_update($1)";
    const queryParams = [payload];
    const { rows } = await processDBRequest({ query, queryParams });
    
    if (!rows || rows.length === 0) {
      throw new DatabaseError('No result returned from student operation', 'NO_RESULT');
    }

    return rows[0];
  } catch (error) {
    if (error instanceof DatabaseError) {
      throw error;
    }
    handleDatabaseError(error, 'addOrUpdateStudent');
  }
};

const findStudentDetail = async (id) => {
  try {
    // Input validation
    if (!id) {
      throw new DatabaseError('Student ID is required', 'INVALID_INPUT', 400);
    }

    const numericId = parseInt(id);
    if (isNaN(numericId) || numericId <= 0) {
      throw new DatabaseError('Student ID must be a valid positive number', 'INVALID_INPUT', 400);
    }

    const query = `
        SELECT
            u.id,
            u.name,
            u.email,
            u.is_active AS "systemAccess",
            p.phone,
            p.gender,
            p.dob,
            p.class_name AS "class",
            p.section_name AS "section",
            p.roll,
            p.father_name AS "fatherName",
            p.father_phone AS "fatherPhone",
            p.mother_name AS "motherName",
            p.mother_phone AS "motherPhone",
            p.guardian_name AS "guardianName",
            p.guardian_phone AS "guardianPhone",
            p.relation_of_guardian as "relationOfGuardian",
            p.current_address AS "currentAddress",
            p.permanent_address AS "permanentAddress",
            p.admission_dt AS "admissionDate",
            r.name as "reporterName"
        FROM users u
        LEFT JOIN user_profiles p ON u.id = p.user_id
        LEFT JOIN users r ON u.reporter_id = r.id
        WHERE u.id = $1 AND u.role_id = 3`;
    
    const queryParams = [numericId];
    const { rows } = await processDBRequest({ query, queryParams });
    
    if (!rows || rows.length === 0) {
      throw new DatabaseError(`Student with ID ${numericId} not found`, 'NOT_FOUND', 404);
    }
    
    return rows[0];
  } catch (error) {
    if (error instanceof DatabaseError) {
      throw error;
    }
    return handleDatabaseError(error, 'Error retrieving student details');
  }
};

const findStudentToSetStatus = async ({ userId, reviewerId, status }) => {
  try {
    // Input validation
    if (!userId) {
      throw new DatabaseError('Student ID is required', 'INVALID_INPUT', 400);
    }
    if (!reviewerId) {
      throw new DatabaseError('Reviewer ID is required', 'INVALID_INPUT', 400);
    }
    if (typeof status !== 'boolean') {
      throw new DatabaseError('Status must be a boolean value', 'INVALID_INPUT', 400);
    }

    const numericUserId = parseInt(userId);
    const numericReviewerId = parseInt(reviewerId);
    
    if (isNaN(numericUserId) || numericUserId <= 0) {
      throw new DatabaseError('Student ID must be a valid positive number', 'INVALID_INPUT', 400);
    }
    if (isNaN(numericReviewerId) || numericReviewerId <= 0) {
      throw new DatabaseError('Reviewer ID must be a valid positive number', 'INVALID_INPUT', 400);
    }

    // First check if the student exists
    const checkQuery = `SELECT id FROM users WHERE id = $1 AND role_id = 3`;
    const checkResult = await processDBRequest({ query: checkQuery, queryParams: [numericUserId] });
    
    if (!checkResult.rows || checkResult.rows.length === 0) {
      throw new DatabaseError(`Student with ID ${numericUserId} not found`, 'NOT_FOUND', 404);
    }

    const now = new Date();
    const query = `
        UPDATE users
        SET
            is_active = $1,
            status_last_reviewed_dt = $2,
            status_last_reviewer_id = $3
        WHERE id = $4 AND role_id = 3
    `;
    const queryParams = [status, now, numericReviewerId, numericUserId];
    const { rowCount } = await processDBRequest({ query, queryParams });
    
    if (rowCount === 0) {
      throw new DatabaseError(`Failed to update student status for ID ${numericUserId}`, 'UPDATE_FAILED', 400);
    }
    
    return rowCount;
  } catch (error) {
    if (error instanceof DatabaseError) {
      throw error;
    }
    return handleDatabaseError(error, 'Error updating student status');
  }
};

const findStudentToUpdate = async (payload) => {
  try {
    // Input validation
    if (!payload) {
      throw new DatabaseError('Update payload is required', 'INVALID_INPUT', 400);
    }
    
    const { basicDetails, id } = payload;
    
    if (!id) {
      throw new DatabaseError('Student ID is required for update', 'INVALID_INPUT', 400);
    }
    if (!basicDetails) {
      throw new DatabaseError('Basic details are required for update', 'INVALID_INPUT', 400);
    }
    
    const { name, email } = basicDetails;
    
    if (!name?.trim()) {
      throw new DatabaseError('Student name is required', 'INVALID_INPUT', 400);
    }
    if (!email?.trim()) {
      throw new DatabaseError('Student email is required', 'INVALID_INPUT', 400);
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      throw new DatabaseError('Invalid email format', 'INVALID_INPUT', 400);
    }

    const numericId = parseInt(id);
    if (isNaN(numericId) || numericId <= 0) {
      throw new DatabaseError('Student ID must be a valid positive number', 'INVALID_INPUT', 400);
    }

    // First check if the student exists
    const checkQuery = `SELECT id FROM users WHERE id = $1 AND role_id = 3`;
    const checkResult = await processDBRequest({ query: checkQuery, queryParams: [numericId] });
    
    if (!checkResult.rows || checkResult.rows.length === 0) {
      throw new DatabaseError(`Student with ID ${numericId} not found`, 'NOT_FOUND', 404);
    }

    const currentDate = new Date();
    const query = `
        UPDATE users
        SET name = $1, email = $2, updated_dt = $3
        WHERE id = $4 AND role_id = 3
        RETURNING id, name, email, updated_dt
    `;
    const queryParams = [name.trim(), email.trim(), currentDate, numericId];
    const { rows, rowCount } = await processDBRequest({ query, queryParams });
    
    if (rowCount === 0) {
      throw new DatabaseError(`Failed to update student with ID ${numericId}`, 'UPDATE_FAILED', 400);
    }
    
    return rows[0];
  } catch (error) {
    if (error instanceof DatabaseError) {
      throw error;
    }
    return handleDatabaseError(error, 'Error updating student information');
  }
};

const deleteStudent = async (id) => {
  try {
    // Input validation
    if (!id) {
      throw new DatabaseError('Student ID is required for deletion', 'INVALID_INPUT', 400);
    }

    const numericId = parseInt(id);
    if (isNaN(numericId) || numericId <= 0) {
      throw new DatabaseError('Student ID must be a valid positive number', 'INVALID_INPUT', 400);
    }

    // First check if the student exists
    const checkQuery = `SELECT id, name, email FROM users WHERE id = $1 AND role_id = 3`;
    const checkResult = await processDBRequest({ query: checkQuery, queryParams: [numericId] });
    
    if (!checkResult.rows || checkResult.rows.length === 0) {
      throw new DatabaseError(`Student with ID ${numericId} not found`, 'NOT_FOUND', 404);
    }

    const query = `
      DELETE FROM users 
      WHERE id = $1 AND role_id = 3
      RETURNING id, name, email
    `;
    const queryParams = [numericId];
    const { rows, rowCount } = await processDBRequest({ query, queryParams });
    
    if (rowCount === 0) {
      throw new DatabaseError(`Failed to delete student with ID ${numericId}`, 'DELETE_FAILED', 400);
    }
    
    return { deletedStudent: rows[0], rowCount };
  } catch (error) {
    if (error instanceof DatabaseError) {
      throw error;
    }
    return handleDatabaseError(error, 'Error deleting student');
  }
};

module.exports = {
  getRoleId,
  findAllStudents,
  addOrUpdateStudent,
  findStudentDetail,
  findStudentToSetStatus,
  findStudentToUpdate,
  deleteStudent,
};
