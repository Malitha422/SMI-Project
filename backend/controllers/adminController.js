import Student from "../models/User.js";
import Teacher from "../models/Teacher.js";
import Finance from "../models/Finance.js";
import Module from "../models/Module.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { generateId } from "../utils/idGenerator.js";
import { sendEmail } from "../utils/sendEmail.js";


export const logout = async (req, res) => {
  try {
    res.json({ message: "Logged out successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const getPendingStudents = async (req, res) => {
  try {
    const students = await Student.find({ status: "pending" }).select(
      "fullName email department year"
    );
    res.json({ students });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const approveStudent = async (req, res) => {
  try {
    const { studentId } = req.params;
    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ message: "Student not found" });
    if (student.status === "approved") return res.status(400).json({ message: "Student already approved" });

    const count = await Student.countDocuments({
      department: student.department,
      year: student.year,
      status: "approved"
    });
    const newId = generateId("student", student.department, student.year, count + 1, "S"); // S for Student

    student.generatedId = newId;
    student.status = "approved";
    await student.save();

    await sendEmail(student.email, "Student ID Approved", `Your registration has been approved. Your Student ID is: ${newId}`);
    res.json({ message: "Student approved", studentId: newId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getAllStudents = async (req, res) => {
  try {
    const students = await Student.find().select("-password");
    res.json({ students });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateStudent = async (req, res) => {
  try {
    const { studentId } = req.params;
    const student = await Student.findByIdAndUpdate(studentId, req.body, { new: true });
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json({ message: "Student updated", student });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteStudent = async (req, res) => {
  try {
    const { studentId } = req.params;
    const student = await Student.findByIdAndDelete(studentId);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json({ message: "Student deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

//Teacher
export const createTeacher = async (req, res) => {
  try {
    const { email, fullName, dateOfBirth, address, contactNumber, department, year } = req.body;

    const existing = await Teacher.findOne({ email });
    if (existing) return res.status(400).json({ message: "Teacher already exists" });

    const password = crypto.randomBytes(4).toString("hex");
    const hashedPassword = await bcrypt.hash(password, 10);

    const count = await Teacher.countDocuments({ department, year });
    const teacherId = generateId("teacher", department, year, count + 1, "L"); // L for Lecturer

    const teacher = new Teacher({
      generatedId: teacherId,
      email,
      password: hashedPassword,
      fullName,
      dateOfBirth,
      address,
      contactNumber,
      department,
      year,
    });
    await teacher.save();

    await sendEmail(
      teacher.email,
      "Teacher Account Created",
      `Your Teacher account has been created.\nTeacher ID: ${teacherId}\nPassword: ${password}`
    );

    res.status(201).json({ message: "Teacher created", teacherId, password });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getAllTeachers = async (req, res) => {
  try {
    const teachers = await Teacher.find().select("-password");
    res.json({ teachers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateTeacher = async (req, res) => {
  try {
    const { teacherId } = req.params;
    const teacher = await Teacher.findByIdAndUpdate(teacherId, req.body, { new: true });
    if (!teacher) return res.status(404).json({ message: "Teacher not found" });
    res.json({ message: "Teacher updated", teacher });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteTeacher = async (req, res) => {
  try {
    const { teacherId } = req.params;
    const teacher = await Teacher.findByIdAndDelete(teacherId);
    if (!teacher) return res.status(404).json({ message: "Teacher not found" });
    res.json({ message: "Teacher deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// FINANCE


export const createFinanceOfficer = async (req, res) => {
  try {
    const { email, fullName, dateOfBirth, address, contactNumber, department, year } = req.body;

    const existing = await Finance.findOne({ email });
    if (existing) return res.status(400).json({ message: "Finance officer already exists" });

    const password = crypto.randomBytes(4).toString("hex");
    const hashedPassword = await bcrypt.hash(password, 10);

    const count = await Finance.countDocuments({ department, year });
    const financeId = generateId("finance", department, year, count + 1);

    const finance = new Finance({
      generatedId: financeId,
      email,
      password: hashedPassword,
      fullName,
      dateOfBirth,
      address,
      contactNumber,
      department,
      year,
    });
    await finance.save();

    await sendEmail(
      finance.email,
      "Finance Account Created",
      `Your Finance officer account has been created.\nFinance ID: ${financeId}\nPassword: ${password}`
    );

    res.status(201).json({ message: "Finance officer created", financeId, password });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getAllFinanceOfficers = async (req, res) => {
  try {
    const officers = await Finance.find().select("-password");
    res.json({ officers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateFinanceOfficer = async (req, res) => {
  try {
    const { financeId } = req.params;
    const officer = await Finance.findByIdAndUpdate(financeId, req.body, { new: true });
    if (!officer) return res.status(404).json({ message: "Finance officer not found" });
    res.json({ message: "Finance officer updated", officer });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteFinanceOfficer = async (req, res) => {
  try {
    const { financeId } = req.params;
    const officer = await Finance.findByIdAndDelete(financeId);
    if (!officer) return res.status(404).json({ message: "Finance officer not found" });
    res.json({ message: "Finance officer deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};



// MODULE
// Generate random enrollment key
const generateEnrollmentKey = () => crypto.randomBytes(4).toString("hex");

export const createModule = async (req, res) => {
  try {
    const { code, title, description, department, year, price } = req.body;

    const existing = await Module.findOne({ code });
    if (existing) return res.status(400).json({ message: "Module code already exists" });

    const enrollmentKey = generateEnrollmentKey();

    const module = new Module({
      code,
      title,
      description,
      department,
      year,
      price, // ✅ store module price
      enrollmentKey,
      teachers: [],
      enrolledTeachers: [],
      enrolledStudents: []
    });

    await module.save();

    res.status(201).json({ message: "Module created", module });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getAllModules = async (req, res) => {
  try {
    const modules = await Module.find()
      .populate("enrolledTeachers", "fullName generatedId")
      .populate("enrolledStudents", "fullName generatedId");
    res.json({ modules });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateModule = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const { code, title, description, department, year, price } = req.body;

    const module = await Module.findByIdAndUpdate(
      moduleId,
      { code, title, description, department, year, price }, // ✅ allow updating price
      { new: true }
    );

    if (!module) return res.status(404).json({ message: "Module not found" });
    res.json({ message: "Module updated", module });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteModule = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const module = await Module.findByIdAndDelete(moduleId);
    if (!module) return res.status(404).json({ message: "Module not found" });
    res.json({ message: "Module deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
