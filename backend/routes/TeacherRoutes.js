// teacherRoutes.js
import express from "express";
import multer from "multer";
import path from "path";
import {
  getModules,
  enrollModule,
  unrollModule,
  createSchedule,
  getSchedules,
  updateSchedule,
  deleteSchedule,
  markAttendance,
  createAssignment,
  getAssignments,
  updateAssignment,
  deleteAssignment,
  gradeStudent,
  getStudentGrade,
  updateStudentGrade,
  deleteStudentGrade,
  getUpcomingSchedules,
  getAverageGradeForStudent,
  getTeacherSummary,
} from "../controllers/teacherController.js";


import {
  createExam,
  getExams,
  updateExam,
  deleteExam,
} from "../controllers/examController.js";

import {
  getTeacherProfile,
  updateTeacherProfile,
  deleteTeacherProfile,
  changeTeacherPassword
} from "../controllers/teacherProfile.js";


import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();


// Multer config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/lectures");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage });


// MODULES
router.get("/modules", getModules);
router.post("/modules/:moduleId/enroll", authMiddleware("teacher"), enrollModule);
router.post("/modules/:moduleId/unroll", authMiddleware("teacher"), unrollModule);


// SCHEDULES
router.post(
  "/modules/:moduleId/schedules",
  authMiddleware("teacher"),
  upload.array("files"),
  createSchedule
);
router.get("/modules/:moduleId/schedules", getSchedules);


// ASSIGNMENTS
router.post(
  "/modules/:moduleId/assignments",
  authMiddleware("teacher"),
  upload.array("files"),
  createAssignment
);
router.get("/modules/:moduleId/assignments", getAssignments);


// EXAMS
router.post("/modules/:moduleId/exams", authMiddleware("teacher"), createExam);
router.get("/modules/:moduleId/exams", getExams);
router.put("/exams/:examId", authMiddleware("teacher"), updateExam);
router.delete("/exams/:examId", authMiddleware("teacher"), deleteExam);


router.put("/schedules/:scheduleId", authMiddleware("teacher"), updateSchedule);
router.delete("/schedules/:scheduleId", authMiddleware("teacher"), deleteSchedule);
router.put("/schedules/:scheduleId/attendance", authMiddleware("teacher"), markAttendance);
router.put("/assignments/:assignmentId", authMiddleware("teacher"), updateAssignment);
router.delete("/assignments/:assignmentId", authMiddleware("teacher"), deleteAssignment);
router.put("/assignments/:assignmentId/grade", authMiddleware("teacher"), gradeStudent);
router.get("/assignments/:assignmentId/grades/:studentId", getStudentGrade);
router.put(
  "/assignments/:assignmentId/grades/:studentId",
  authMiddleware("teacher"),
  updateStudentGrade
);
router.delete(
  "/assignments/:assignmentId/grades/:studentId",
  authMiddleware("teacher"),
  deleteStudentGrade
);



router.get("/modules/:moduleId/upcoming-schedules", getUpcomingSchedules);
router.get("/students/:studentId/average-grade", getAverageGradeForStudent);
router.get("/summary", authMiddleware("teacher"), getTeacherSummary);



router.get("/profile", authMiddleware("teacher"), getTeacherProfile);
router.put("/profile", authMiddleware("teacher"), updateTeacherProfile);
router.delete("/profile", authMiddleware("teacher"), deleteTeacherProfile);
router.put("/change-password", authMiddleware("teacher"), changeTeacherPassword);


export default router;
