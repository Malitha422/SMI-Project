// controllers/examController.js
import mongoose from "mongoose";
import Exam from "../models/Exam.js";
import Module from "../models/Module.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Extract teacherId
const getTeacherIdFromToken = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "teacher") return null;
    return decoded.id;
  } catch (err) {
    return null;
  }
};


// Create exam (teacher only)

export const createExam = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const { examName, venue, examDate, durationMinutes, description } = req.body;

    const teacherId = getTeacherIdFromToken(req);
    if (!teacherId) return res.status(401).json({ message: "Unauthorized" });

    if (!examName || !venue || !examDate || !durationMinutes) {
      return res.status(400).json({ message: "All required fields must be provided" });
    }

    const module = await Module.findById(moduleId);
    if (!module) return res.status(404).json({ message: "Module not found" });

    const exam = await Exam.create({
      module: moduleId,
      teacher: teacherId,
      examName,
      venue,
      examDate,
      durationMinutes,
      description,
    });

    module.exams.push(exam._id);
    await module.save();

    res.status(201).json(exam);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while creating exam" });
  }
};

// ---------------------
// Get exams (PUBLIC) – for student portal
// ---------------------
export const getExams = async (req, res) => {
  try {
    const { moduleId } = req.params;
    if (!isValidId(moduleId)) return res.status(400).json({ message: "Invalid moduleId" });

    const exams = await Exam.find({ module: moduleId })
      .populate("teacher", "fullName email");
    res.json(exams);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while fetching exams" });
  }
};

// ---------------------
// Update exam (teacher only)
// ---------------------
export const updateExam = async (req, res) => {
  try {
    const { examId } = req.params;
    const { examName, venue, examDate, durationMinutes, description } = req.body;

    const teacherId = getTeacherIdFromToken(req);
    if (!teacherId) return res.status(401).json({ message: "Unauthorized" });

    if (!isValidId(examId)) return res.status(400).json({ message: "Invalid examId" });

    const exam = await Exam.findById(examId);
    if (!exam) return res.status(404).json({ message: "Exam not found" });

    if (exam.teacher.toString() !== teacherId)
      return res.status(403).json({ message: "Cannot update another teacher's exam" });

    exam.examName = examName || exam.examName;
    exam.venue = venue || exam.venue;
    exam.examDate = examDate || exam.examDate;
    exam.durationMinutes = durationMinutes || exam.durationMinutes;
    exam.description = description || exam.description;

    await exam.save();
    res.json(exam);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while updating exam" });
  }
};

// ---------------------
// Delete exam (teacher only)
// ---------------------
export const deleteExam = async (req, res) => {
  try {
    const { examId } = req.params;
    const teacherId = getTeacherIdFromToken(req);
    if (!teacherId) return res.status(401).json({ message: "Unauthorized" });

    if (!isValidId(examId)) return res.status(400).json({ message: "Invalid examId" });

    const exam = await Exam.findById(examId);
    if (!exam) return res.status(404).json({ message: "Exam not found" });

    if (exam.teacher.toString() !== teacherId)
      return res.status(403).json({ message: "Cannot delete another teacher's exam" });

    await Exam.findByIdAndDelete(examId);
    await Module.findByIdAndUpdate(exam.module, { $pull: { exams: exam._id } });

    res.json({ message: "Exam deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while deleting exam" });
  }
};
