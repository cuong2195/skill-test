const asyncHandler = require("express-async-handler");
const {
  getAllStudents,
  addNewStudent,
  getStudentDetail,
  setStudentStatus,
  updateStudent,
  removeStudent,
} = require("./students-service");

const handleGetAllStudents = asyncHandler(async (req, res) => {
  const students = await getAllStudents(req.query);
  
  res.status(200).json({
    success: true,
    count: students.length,
    data: students,
    message: students.length > 0 ? "Students retrieved successfully" : "No students found",
  });
});

const handleAddStudent = asyncHandler(async (req, res) => {
  const result = await addNewStudent(req.body);
  
  res.status(201).json({
    success: true,
    message: result.message,
    data: {
      studentId: result.studentId
    }
  });
});

const handleUpdateStudent = asyncHandler(async (req, res) => {
  const result = await updateStudent(req.body);
  
  res.status(200).json({
    success: true,
    message: result.message,
    data: {
      studentId: result.studentId
    }
  });
});

const handleGetStudentDetail = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const student = await getStudentDetail(id);
  
  res.status(200).json({
    success: true,
    data: student,
    message: "Student details retrieved successfully"
  });
});

const handleStudentStatus = asyncHandler(async (req, res) => {
  const { userId, status } = req.body;
  const reviewerId = req.user?.id;

  // Validate required fields
  if (!reviewerId) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized: Reviewer information not found"
    });
  }

  const result = await setStudentStatus({ userId, reviewerId, status });
  
  res.status(200).json({
    success: true,
    message: result.message,
    data: {
      studentId: result.studentId,
      status: result.status,
      reviewerId: result.reviewerId
    }
  });
});

const handleDeleteStudent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await removeStudent(id);
  
  res.status(200).json({
    success: true,
    message: result.message,
    data: result.deletedStudent,
  });
});

module.exports = {
  handleGetAllStudents,
  handleGetStudentDetail,
  handleAddStudent,
  handleStudentStatus,
  handleUpdateStudent,
  handleDeleteStudent,
};
