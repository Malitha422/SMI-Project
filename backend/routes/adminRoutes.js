import express from "express";
import crypto from "crypto";
import Module from "../models/Module.js";
import {
  logout,
  getPendingStudents,
  approveStudent,
  getAllStudents,
  updateStudent,
  deleteStudent,
  createTeacher,
  getAllTeachers,
  updateTeacher,
  deleteTeacher,
  createFinanceOfficer,
  getAllFinanceOfficers,
  updateFinanceOfficer,
  deleteFinanceOfficer,
  createModule,
  updateModule,
  deleteModule
} from "../controllers/adminController.js";

import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * -------------------------------
 * PUBLIC MODULE ROUTES
 * -------------------------------
 */

// Anyone can fetch all modules without authentication
router.get("/modules", async (req, res) => {
  try {
    const modules = await Module.find();
    res.json({ modules });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Generate teacher enrollment key (public)
router.put("/modules/:moduleId/generate-teacher-key", async (req, res) => {
  try {
    const { moduleId } = req.params;
    const module = await Module.findById(moduleId);
    if (!module) return res.status(404).json({ message: "Module not found" });

    module.teacherEnrollmentKey = crypto.randomBytes(4).toString("hex");
    await module.save();

    res.json({ message: "Teacher key generated", module });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Generate student enrollment key (public)
router.put("/modules/:moduleId/generate-student-key", async (req, res) => {
  try {
    const { moduleId } = req.params;
    const module = await Module.findById(moduleId);
    if (!module) return res.status(404).json({ message: "Module not found" });

    module.studentEnrollmentKey = crypto.randomBytes(4).toString("hex");
    await module.save();

    res.json({ message: "Student key generated", module });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/teachers", getAllTeachers);
router.get("/finance-officers", getAllFinanceOfficers);

router.use(authMiddleware("admin")); 

// LOGOUT
router.post("/logout", logout);

// STUDENT ROUTES
router.get("/pending-students", getPendingStudents);
router.put("/approve-student/:studentId", approveStudent);
router.get("/students", getAllStudents);
router.put("/students/:studentId", updateStudent);
router.delete("/students/:studentId", deleteStudent);

// TEACHER ROUTES
router.post("/teachers", createTeacher);
router.put("/teachers/:teacherId", updateTeacher);
router.delete("/teachers/:teacherId", deleteTeacher);

// FINANCE ROUTES
router.post("/finance-officers", createFinanceOfficer);

router.put("/finance-officers/:financeId", updateFinanceOfficer);
router.delete("/finance-officers/:financeId", deleteFinanceOfficer);

// MODULE ROUTES (Admin protected for CRUD only)
router.post("/modules", createModule);
router.put("/modules/:moduleId", updateModule);
router.delete("/modules/:moduleId", deleteModule);

export default router;
