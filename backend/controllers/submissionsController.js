import Assignment from "../models/Assignment.js";
import Submission from "../models/Submission.js";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Get student ID from token
const getStudentIdFromToken = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "student") return null;
    return decoded.id;
  } catch {
    return null;
  }
};

// Submit or update assignment
export const submitAssignment = async (req, res) => {
  try {
    const studentId = getStudentIdFromToken(req);
    if (!studentId) return res.status(401).json({ message: "Unauthorized" });

    const { assignmentId } = req.params;
    if (!isValidId(assignmentId)) return res.status(400).json({ message: "Invalid assignment ID" });
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    let submission = await Submission.findOne({ assignment: assignmentId, student: studentId });

    if (submission) {
      // Update file and status
      submission.file = req.file.path;
      submission.status = "submitted";
      await submission.save();
      return res.json({ message: "Submission updated successfully", submission });
    }

    submission = await Submission.create({
      assignment: assignmentId,
      student: studentId,
      file: req.file.path,
      status: "submitted", // mark as submitted
    });

    res.json({ message: "Submitted successfully", submission });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error submitting assignment" });
  }
};

// Get all submissions for a module
export const getSubmissions = async (req, res) => {
  try {
    const { moduleId } = req.params;
    if (!isValidId(moduleId)) return res.status(400).json({ message: "Invalid moduleId" });

    const submissions = await Submission.find()
      .populate({
        path: "assignment",
        match: { module: moduleId },
        select: "title module",
      })
      .populate("student", "generatedId") // Only include generatedId
      .lean();

    // Only return submissions that belong to assignments in this module
    res.json(Array.isArray(submissions) ? submissions.filter(s => s.assignment) : []);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching submissions" });
  }
};

// Delete a submission
export const deleteSubmission = async (req, res) => {
  try {
    const studentId = getStudentIdFromToken(req);
    if (!studentId) return res.status(401).json({ message: "Unauthorized" });

    const { submissionId } = req.params;
    if (!isValidId(submissionId)) return res.status(400).json({ message: "Invalid submission ID" });

    const submission = await Submission.findById(submissionId);
    if (!submission) return res.status(404).json({ message: "Submission not found" });

    if (submission.student.toString() !== studentId)
      return res.status(403).json({ message: "Not allowed" });

    await submission.deleteOne();
    res.json({ message: "Submission deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting submission" });
  }
};
