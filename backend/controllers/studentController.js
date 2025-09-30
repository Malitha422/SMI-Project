// controllers/studentController.js
import mongoose from "mongoose";
import Module from "../models/Module.js";
import Schedule from "../models/Schedule.js";
import Assignment from "../models/Assignment.js";
import User from "../models/User.js";
import Exam from "../models/Exam.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// -------------------------------
// Helper to get student ID from JWT
// -------------------------------
const getStudentIdFromToken = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "student") return null;
    return decoded.id;
  } catch (err) {
    return null;
  }
};

// -------------------------------
// MODULE ENROLLMENT
// -------------------------------
export const enrollModule = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const { enrollmentKey } = req.body;

    const studentId = getStudentIdFromToken(req);
    if (!studentId) return res.status(401).json({ message: "Unauthorized" });

    if (!isValidId(moduleId)) return res.status(400).json({ message: "Invalid moduleId" });

    const module = await Module.findById(moduleId);
    if (!module) return res.status(404).json({ message: "Module not found" });

    if (!enrollmentKey || module.studentEnrollmentKey !== enrollmentKey) {
      return res.status(400).json({ message: "Invalid enrollment key" });
    }

    if (module.enrolledStudents.includes(studentId)) {
      return res.json({ message: "Already enrolled", module });
    }

    module.enrolledStudents.push(studentId);
    await module.save();

    res.json({ message: "Enrolled successfully", module });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error during enrollment." });
  }
};

// UNROLL student from a module
export const unrollModule = async (req, res) => {
  try {
    const { moduleId } = req.body;

    const studentId = getStudentIdFromToken(req);
    if (!studentId) return res.status(401).json({ message: "Unauthorized" });

    if (!isValidId(moduleId)) return res.status(400).json({ message: "Invalid moduleId" });

    const module = await Module.findById(moduleId);
    if (!module) return res.status(404).json({ message: "Module not found" });

    if (!module.enrolledStudents.includes(studentId)) {
      return res.status(400).json({ message: "Student not enrolled in this module" });
    }

    module.enrolledStudents = module.enrolledStudents.filter(id => id.toString() !== studentId);
    await module.save();

    res.json({ message: "Unrolled successfully", module });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error during unroll." });
  }
};

// -------------------------------
// STUDENT MODULE DATA (view only)
// -------------------------------

// Get all modules student is enrolled in
export const getEnrolledModules = async (req, res) => {
  try {
    const studentId = getStudentIdFromToken(req);
    if (!studentId) return res.status(401).json({ message: "Unauthorized" });

    const modules = await Module.find({ enrolledStudents: studentId })
      .select("title description department year code")
      .lean();

    res.json(modules);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error fetching modules." });
  }
};

// Get schedules for a module
export const getSchedules = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const studentId = getStudentIdFromToken(req);
    if (!studentId) return res.status(401).json({ message: "Unauthorized" });

    if (!isValidId(moduleId)) return res.status(400).json({ message: "Invalid moduleId" });

    const module = await Module.findById(moduleId);
    if (!module) return res.status(404).json({ message: "Module not found" });
    if (!module.enrolledStudents.includes(studentId)) {
      return res.status(403).json({ message: "Not enrolled in this module" });
    }

    const schedules = await Schedule.find({ module: moduleId })
      .populate("attendance.student", "fullName generatedId")
      .lean();

    res.json(schedules);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error fetching schedules." });
  }
};

// Get assignments for a module
export const getAssignments = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const studentId = getStudentIdFromToken(req);
    if (!studentId) return res.status(401).json({ message: "Unauthorized" });

    if (!isValidId(moduleId)) return res.status(400).json({ message: "Invalid moduleId" });

    const module = await Module.findById(moduleId);
    if (!module) return res.status(404).json({ message: "Module not found" });
    if (!module.enrolledStudents.includes(studentId)) {
      return res.status(403).json({ message: "Not enrolled in this module" });
    }

    const assignments = await Assignment.find({ module: moduleId })
      .populate("grades.student", "fullName generatedId")
      .lean();

    res.json(assignments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error fetching assignments." });
  }
};

// Get grades for a module (updated to fetch teacher-given grades)
export const getGrades = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const studentId = getStudentIdFromToken(req);
    if (!studentId) return res.status(401).json({ message: "Unauthorized" });

    if (!isValidId(moduleId)) return res.status(400).json({ message: "Invalid moduleId" });

    const module = await Module.findById(moduleId);
    if (!module) return res.status(404).json({ message: "Module not found" });
    if (!module.enrolledStudents.includes(studentId)) {
      return res.status(403).json({ message: "Not enrolled in this module" });
    }

    const assignments = await Assignment.find({ module: moduleId })
      .select("title week grades")
      .populate("grades.student", "fullName generatedId")
      .lean();

    const results = assignments.map(a => {
      const gradeObj = (a.grades || []).find(g => g.student && g.student._id.toString() === studentId);
      return {
        assignmentId: a._id,
        title: a.title,
        week: a.week,
        grade: gradeObj ? gradeObj.grade : null
      };
    });

    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error fetching grades." });
  }
};

// -------------------------------
// STUDENT DASHBOARD SUMMARY
// -------------------------------
export const getStudentSummary = async (req, res) => {
  try {
    const studentId = getStudentIdFromToken(req);
    if (!studentId) return res.status(401).json({ message: "Unauthorized" });

    // 1️⃣ Get all modules the student is enrolled in
    const enrolledModules = await Module.find({ enrolledStudents: studentId })
      .select("title code")
      .lean();

    let totalCompletedAssignments = 0;
    let totalGrades = 0;
    let gradedCount = 0;

    const modulesSummary = [];

    const today = new Date();

    // 2️⃣ Loop through each module
    for (const mod of enrolledModules) {
      // Get assignments for this module
      const assignments = await Assignment.find({ module: mod._id })
        .select("title submissions grades")
        .lean();

      // Count completed assignments for this student
      const completedAssignments = assignments.filter((a) =>
        (a.submissions || []).some((s) => s.student.toString() === studentId && s.submittedAt)
      ).length;

      totalCompletedAssignments += completedAssignments;

      // Collect grades for this student
      assignments.forEach((a) => {
        const gradeObj = (a.grades || []).find(
          (g) => g.student.toString() === studentId && g.grade != null
        );
        if (gradeObj) {
          totalGrades += gradeObj.grade;
          gradedCount++;
        }
      });

      // Get upcoming exams for this module
      const upcomingExams = await Exam.find({
        module: mod._id,
        examDate: { $gte: today },
      })
        .select("examName examDate venue description")
        .lean();

      modulesSummary.push({
        moduleId: mod._id,
        title: mod.title,
        code: mod.code,
        completedAssignments,
        upcomingExams: upcomingExams.map((e) => ({
          examId: e._id,
          name: e.examName,
          date: e.examDate,
          venue: e.venue,
          description: e.description,
        })),
      });
    }

    // Compute overall average grade
    const averageGrade = gradedCount > 0 ? (totalGrades / gradedCount).toFixed(2) : null;

    // 3️⃣ Return full summary
    res.json({
      totalModules: enrolledModules.length,
      totalCompletedAssignments,
      averageGrade,
      modules: modulesSummary,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error fetching student summary." });
  }
};


// -------------------------------
// STUDENT LISTS
// -------------------------------
export const getEnrolledStudents = async (req, res) => {
  try {
    const { moduleId } = req.params;

    if (!isValidId(moduleId)) return res.status(400).json({ message: "Invalid moduleId" });

    const module = await Module.findById(moduleId).populate("enrolledStudents", "fullName generatedId email");
    if (!module) return res.status(404).json({ message: "Module not found" });

    res.json({ enrolledStudents: module.enrolledStudents });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error fetching enrolled students." });
  }
};

export const getUnrolledStudents = async (req, res) => {
  try {
    const { moduleId } = req.params;

    if (!isValidId(moduleId)) return res.status(400).json({ message: "Invalid moduleId" });

    const module = await Module.findById(moduleId);
    if (!module) return res.status(404).json({ message: "Module not found" });

    const allStudents = await User.find({ role: "student" }).select("fullName generatedId email");

    const unrolledStudents = allStudents.filter(s => !module.enrolledStudents.includes(s._id));

    res.json({ unrolledStudents });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error fetching unrolled students." });
  }
};
