import User from "../models/User.js";
import Teacher from "../models/Teacher.js";
import Finance from "../models/Finance.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

// Generate JWT token
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "1d" });
};


// Setup Admin and Owner
export const setupAdminOwner = async () => {
  try {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
    }

    // Admin
    let admin = await User.findOne({ role: "admin" });
    if (!admin) {
      const hashedPassword = await bcrypt.hash("Admin@1234", 10);
      admin = new User({
        role: "admin",
        email: "admin@uni.com",
        password: hashedPassword,
        status: "approved",
      });
      await admin.save();
      console.log("Admin created: admin@uni.com / Admin@1234");
    }

    // Owner
    let owner = await User.findOne({ role: "owner" });
    if (!owner) {
      const hashedPassword = await bcrypt.hash("Owner@1234", 10);
      owner = new User({
        role: "owner",
        email: "owner@uni.com",
        password: hashedPassword,
        status: "approved",
      });
      await owner.save();
      console.log("Owner created: owner@uni.com / Owner@1234");
    }
  } catch (err) {
    console.error("Error setting up Admin/Owner:", err);
  }
};


// Student Registration

export const registerStudent = async (req, res) => {
  try {
    const {
      email, password, department, year, fullName,
      dateOfBirth, contactNumber, address,
      fatherName, motherName, previousQualification, bloodGroup
    } = req.body;

    // Basic validation
    if (!email || !password || !fullName) {
      return res.status(400).json({ message: "Email, password, and full name are required" });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(String(email))) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // Password validation
    if (String(password).length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    // Check if user already exists
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    // Normalize year: accept numbers or strings like "1st Year" -> 1
    let normalizedYear;
    if (year !== undefined && year !== null && String(year).trim() !== "") {
      const match = String(year).match(/\d+/);
      if (match) {
        normalizedYear = Number(match[0]);
      }
    }

    const student = new User({
      role: "student",
      email,
      password: hashedPassword,
      department,
      year: normalizedYear, // normalized to number or undefined
      status: "pending", 
      fullName,
      dateOfBirth,
      contactNumber,
      address,
      fatherName,
      motherName,
      previousQualification,
      bloodGroup
    });

    await student.save();
    res.status(201).json({ message: "Student registered successfully, waiting for Admin approval" });
  } catch (err) {
    console.error("Registration error:", err);
    
    // Handle MongoDB duplicate key error
    if (err.code === 11000) {
      return res.status(400).json({ message: "User already exists" });
    }
    
    // Handle validation errors
    if (err.name === 'ValidationError') {
      const validationErrors = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ message: validationErrors.join(', ') });
    }
    
    // Handle cast errors
    if (err.name === 'CastError') {
      return res.status(400).json({ message: `Invalid ${err.path}: ${err.value}` });
    }
    
    res.status(500).json({ error: "Internal server error" });
  }
};



// Login helpers

const adminOwnerLogin = async (user, password, identifier, res) => {
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

  const token = generateToken(user._id, user.role);
  res.json({ token, role: user.role, email: user.email });
};

const teacherLogin = async (identifier, password, res) => {
  const teacher = await Teacher.findOne({
    $or: [{ generatedId: identifier }, { email: identifier }]
  });
  if (!teacher) return res.status(400).json({ message: "Teacher not found" });

  const isMatch = await bcrypt.compare(password, teacher.password);
  if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

  // Always hardcode role to "teacher" to match middleware
  const token = generateToken(teacher._id, "teacher");

  res.json({
    token,
    role: "teacher",
    generatedId: teacher.generatedId,
    email: teacher.email,
  });
};

const financeLogin = async (identifier, password, res) => {
  const finance = await Finance.findOne({ generatedId: identifier });
  if (!finance) return res.status(400).json({ message: "Finance not found" });

  const isMatch = await bcrypt.compare(password, finance.password);
  if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

  const token = generateToken(finance._id, finance.role);
  res.json({
    token,
    role: finance.role,
    generatedId: finance.generatedId,
    email: finance.email
  });
};


// Login route

export const loginUser = async (req, res) => {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password) return res.status(400).json({ message: "Identifier and password required" });

    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
    }

    // Admin/Owner login
    const user = await User.findOne({ $or: [{ email: identifier }, { generatedId: identifier }] });
    if (user && ["admin", "owner"].includes(user.role)) {
      return await adminOwnerLogin(user, password, identifier, res);
    }

    // Teacher login (auto-generated ID)
    const teacher = await Teacher.findOne({ generatedId: identifier });
    if (teacher) return await teacherLogin(identifier, password, res);

    // Finance login (auto-generated ID)
    const finance = await Finance.findOne({ generatedId: identifier });
    if (finance) return await financeLogin(identifier, password, res);

    // Student login
    const student = await User.findOne({ $or: [{ email: identifier }, { generatedId: identifier }] });
    if (!student) return res.status(400).json({ message: "Invalid credentials" });
    if (student.role === "student" && student.status !== "approved") {
      return res.status(403).json({ message: "Student not approved yet" });
    }

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = generateToken(student._id, student.role);
    res.json({ token, role: student.role, generatedId: student.generatedId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
