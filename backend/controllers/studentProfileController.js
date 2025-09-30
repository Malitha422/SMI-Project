// controllers/studentProfileController.js
import mongoose from "mongoose";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);


// Helper to get student ID from JWT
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


// GET STUDENT PROFILE
export const getProfile = async (req, res) => {
  try {
    const studentId = getStudentIdFromToken(req);
    if (!studentId) return res.status(401).json({ message: "Unauthorized" });

    const student = await User.findById(studentId)
      .select("-password")
      .lean();

    if (!student) return res.status(404).json({ message: "Student not found" });

    res.json(student);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error fetching profile." });
  }
};

// UPDATE STUDENT PROFILE
export const updateProfile = async (req, res) => {
  try {
    const studentId = getStudentIdFromToken(req);
    if (!studentId) return res.status(401).json({ message: "Unauthorized" });

    const updateFields = { ...req.body };
    delete updateFields.role;
    delete updateFields.email;
    delete updateFields.generatedId;
    delete updateFields.password;

    const updatedStudent = await User.findByIdAndUpdate(
      studentId,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).select("-password");

    res.json(updatedStudent);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error updating profile." });
  }
};

// DELETE STUDENT PROFILE
export const deleteProfile = async (req, res) => {
  try {
    const studentId = getStudentIdFromToken(req);
    if (!studentId) return res.status(401).json({ message: "Unauthorized" });

    const student = await User.findById(studentId);
    if (!student) return res.status(404).json({ message: "Student not found" });

    await student.remove();

    res.json({ message: "Profile deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error deleting profile." });
  }
};
