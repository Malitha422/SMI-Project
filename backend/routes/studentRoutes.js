// routes/studentRoutes.js
import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  enrollModule,
  unrollModule,
  getEnrolledModules,
  getSchedules,
  getAssignments,
  getGrades,
  getStudentSummary,
} from "../controllers/studentController.js";

import {
  submitAssignment,
  getSubmissions,
  deleteSubmission,
} from "../controllers/submissionsController.js";

import {
  getProfile,
  updateProfile,
  deleteProfile,
} from "../controllers/studentProfileController.js";

import { uploadZip } from "../middleware/assignmentMiddleware.js";

const router = express.Router();

// Student profile routes
router.get("/profile", authMiddleware("student"), getProfile);
router.put("/profile", authMiddleware("student"), updateProfile);
router.delete("/profile", authMiddleware("student"), deleteProfile);

// Dashboard summary
router.get("/summary", authMiddleware("student"), getStudentSummary);

// Module enrollment
router.post("/modules/:moduleId/enroll", authMiddleware("student"), enrollModule);
router.post("/modules/unroll", authMiddleware("student"), unrollModule);

// Module data
router.get("/modules", getEnrolledModules);
router.get("/modules/:moduleId/schedules", getSchedules);
router.get("/modules/:moduleId/assignments", getAssignments);
router.get("/modules/:moduleId/grades", getGrades);

// Assignment submissions
router.post(
  "/assignments/:assignmentId/submit",
  authMiddleware("student"),
  uploadZip.single("file"),
  submitAssignment
);
router.get("/assignments/submissions/:moduleId", getSubmissions);
router.delete(
  "/assignments/submissions/:submissionId",
  authMiddleware("student"),
  deleteSubmission
);

export default router;
