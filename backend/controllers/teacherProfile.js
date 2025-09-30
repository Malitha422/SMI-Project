// controllers/teacherController.js
import Teacher from "../models/Teacher.js";
import bcrypt from "bcryptjs";

// GET logged-in teacher profile
export const getTeacherProfile = async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.user.id).select("-password");
    if (!teacher) return res.status(404).json({ message: "Teacher profile not found" });

    res.json({ teacher });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// UPDATE logged-in teacher profile
export const updateTeacherProfile = async (req, res) => {
  try {
    const updates = { ...req.body };

    // Prevent critical fields from being changed
    delete updates.email;
    delete updates.role;
    delete updates.status;
    delete updates.generatedId;
    delete updates.password;

    const teacher = await Teacher.findByIdAndUpdate(req.user.id, updates, { new: true }).select("-password");
    if (!teacher) return res.status(404).json({ message: "Teacher profile not found" });

    res.json({ message: "Profile updated successfully", teacher });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE logged-in teacher account
export const deleteTeacherProfile = async (req, res) => {
  try {
    const teacher = await Teacher.findByIdAndDelete(req.user.id);
    if (!teacher) return res.status(404).json({ message: "Teacher profile not found" });

    res.json({ message: "Teacher account deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// CHANGE password
export const changeTeacherPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword)
      return res.status(400).json({ message: "Both current and new passwords are required" });

    const teacher = await Teacher.findById(req.user.id);
    if (!teacher) return res.status(404).json({ message: "Teacher not found" });

    const isMatch = await bcrypt.compare(currentPassword, teacher.password);
    if (!isMatch) return res.status(400).json({ message: "Current password is incorrect" });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    teacher.password = hashedPassword;
    await teacher.save();

    res.json({ message: "Password updated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
