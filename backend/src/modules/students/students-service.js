const { ApiError, sendAccountVerificationEmail } = require("../../utils");
const { findAllStudents, findStudentDetail, findStudentToSetStatus, addOrUpdateStudent, deleteStudent } = require("./students-repository");
const { findUserById } = require("../../shared/repository");

const checkStudentId = async (id) => {
    try {
        // Input validation
        if (!id) {
            throw new ApiError(400, "Student ID is required");
        }

        const numericId = parseInt(id);
        if (isNaN(numericId) || numericId <= 0) {
            throw new ApiError(400, "Student ID must be a valid positive number");
        }

        const isStudentFound = await findUserById(numericId);
        if (!isStudentFound) {
            throw new ApiError(404, `Student with ID ${numericId} not found`);
        }

        return isStudentFound;
    } catch (error) {
        // Re-throw ApiError as is, wrap other errors
        if (error instanceof ApiError) {
            throw error;
        }
        throw new ApiError(500, `Error validating student ID: ${error.message}`);
    }
}

const getAllStudents = async (payload) => {
    try {
        // Input validation for search parameters
        if (payload) {
            if (payload.search && typeof payload.search !== 'string') {
                throw new ApiError(400, "Search parameter must be a string");
            }
            if (payload.limit && (isNaN(parseInt(payload.limit)) || parseInt(payload.limit) <= 0)) {
                throw new ApiError(400, "Limit must be a positive number");
            }
            if (payload.offset && (isNaN(parseInt(payload.offset)) || parseInt(payload.offset) < 0)) {
                throw new ApiError(400, "Offset must be a non-negative number");
            }
        }

        const students = await findAllStudents(payload);
        
        // Return empty array instead of throwing error for no results
        return students || [];
    } catch (error) {
        // Re-throw ApiError as is, wrap other errors
        if (error instanceof ApiError) {
            throw error;
        }
        throw new ApiError(500, `Error retrieving students: ${error.message}`);
    }
}

const getStudentDetail = async (id) => {
    try {
        // Validate student existence first
        await checkStudentId(id);

        const student = await findStudentDetail(id);
        if (!student) {
            throw new ApiError(404, `Student details not found for ID ${id}`);
        }

        return student;
    } catch (error) {
        // Re-throw ApiError as is, wrap other errors
        if (error instanceof ApiError) {
            throw error;
        }
        throw new ApiError(500, `Error retrieving student details: ${error.message}`);
    }
}

const addNewStudent = async (payload) => {
    try {
        // Input validation
        if (!payload) {
            throw new ApiError(400, "Student data is required");
        }

        const { name, email } = payload;
        if (!name?.trim()) {
            throw new ApiError(400, "Student name is required");
        }
        if (!email?.trim()) {
            throw new ApiError(400, "Student email is required");
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) {
            throw new ApiError(400, "Invalid email format");
        }

        const ADD_STUDENT_AND_EMAIL_SEND_SUCCESS = "Student added and verification email sent successfully.";
        const ADD_STUDENT_AND_BUT_EMAIL_SEND_FAIL = "Student added, but failed to send verification email.";
        
        const result = await addOrUpdateStudent(payload);
        
        if (!result || !result.status) {
            const errorMessage = result?.message || "Failed to add student";
            throw new ApiError(500, errorMessage);
        }

        // Attempt to send verification email
        try {
            await sendAccountVerificationEmail({ userId: result.userId, userEmail: email.trim() });
            return { 
                message: ADD_STUDENT_AND_EMAIL_SEND_SUCCESS,
                studentId: result.userId
            };
        } catch (emailError) {
            // Log email error but don't fail the entire operation
            console.error('Email verification failed:', emailError.message);
            return { 
                message: ADD_STUDENT_AND_BUT_EMAIL_SEND_FAIL,
                studentId: result.userId
            };
        }
    } catch (error) {
        // Re-throw ApiError as is, wrap other errors
        if (error instanceof ApiError) {
            throw error;
        }
        throw new ApiError(500, `Error adding new student: ${error.message}`);
    }
}

const updateStudent = async (payload) => {
    try {
        // Input validation
        if (!payload) {
            throw new ApiError(400, "Update data is required");
        }

        const { id, basicDetails } = payload;
        if (!id) {
            throw new ApiError(400, "Student ID is required for update");
        }
        if (!basicDetails) {
            throw new ApiError(400, "Basic details are required for update");
        }

        const { name, email } = basicDetails;
        if (!name?.trim()) {
            throw new ApiError(400, "Student name is required");
        }
        if (!email?.trim()) {
            throw new ApiError(400, "Student email is required");
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) {
            throw new ApiError(400, "Invalid email format");
        }

        // Check if student exists before updating
        await checkStudentId(id);

        const result = await addOrUpdateStudent(payload);
        if (!result || !result.status) {
            const errorMessage = result?.message || "Failed to update student";
            throw new ApiError(500, errorMessage);
        }

        return { 
            message: result.message || "Student updated successfully",
            studentId: id
        };
    } catch (error) {
        // Re-throw ApiError as is, wrap other errors
        if (error instanceof ApiError) {
            throw error;
        }
        throw new ApiError(500, `Error updating student: ${error.message}`);
    }
}

const setStudentStatus = async ({ userId, reviewerId, status }) => {
    try {
        // Input validation
        if (!userId) {
            throw new ApiError(400, "Student ID is required");
        }
        if (!reviewerId) {
            throw new ApiError(400, "Reviewer ID is required");
        }
        if (typeof status !== 'boolean') {
            throw new ApiError(400, "Status must be a boolean value (true for active, false for inactive)");
        }

        const numericUserId = parseInt(userId);
        const numericReviewerId = parseInt(reviewerId);
        
        if (isNaN(numericUserId) || numericUserId <= 0) {
            throw new ApiError(400, "Student ID must be a valid positive number");
        }
        if (isNaN(numericReviewerId) || numericReviewerId <= 0) {
            throw new ApiError(400, "Reviewer ID must be a valid positive number");
        }

        // Check if student exists
        await checkStudentId(userId);

        const affectedRow = await findStudentToSetStatus({ userId: numericUserId, reviewerId: numericReviewerId, status });
        if (affectedRow <= 0) {
            throw new ApiError(500, `Unable to change student status for ID ${userId}`);
        }

        const statusText = status ? "activated" : "deactivated";
        return { 
            message: `Student ${statusText} successfully`,
            studentId: numericUserId,
            status: status,
            reviewerId: numericReviewerId
        };
    } catch (error) {
        // Re-throw ApiError as is, wrap other errors
        if (error instanceof ApiError) {
            throw error;
        }
        throw new ApiError(500, `Error changing student status: ${error.message}`);
    }
}

const removeStudent = async (id) => {
    try {
        // Input validation
        if (!id) {
            throw new ApiError(400, "Student ID is required for deletion");
        }

        const numericId = parseInt(id);
        if (isNaN(numericId) || numericId <= 0) {
            throw new ApiError(400, "Student ID must be a valid positive number");
        }

        // Check if student exists before attempting deletion
        await checkStudentId(id);

        const { deletedStudent, rowCount } = await deleteStudent(numericId);
        if (rowCount <= 0) {
            throw new ApiError(500, `Unable to delete student with ID ${numericId}`);
        }

        if (!deletedStudent) {
            throw new ApiError(500, "Student deletion completed but student data not returned");
        }

        return { 
            message: "Student deleted successfully",
            deletedStudent: {
                id: deletedStudent.id,
                name: deletedStudent.name,
                email: deletedStudent.email
            }
        };
    } catch (error) {
        // Re-throw ApiError as is, wrap other errors
        if (error instanceof ApiError) {
            throw error;
        }
        throw new ApiError(500, `Error deleting student: ${error.message}`);
    }
}

module.exports = {
    getAllStudents,
    getStudentDetail,
    addNewStudent,
    setStudentStatus,
    updateStudent,
    removeStudent,
};
