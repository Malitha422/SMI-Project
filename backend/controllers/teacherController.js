import mongoose from "mongoose";
import Module from "../models/Module.js";
import Schedule from "../models/Schedule.js";
import Assignment from "../models/Assignment.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

// Helper to validate ObjectId
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Helper to get teacher ID from JWT-------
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


//MODULES


// Get all modules (public)
export const getModules = async (req, res) => {
  try {
    const modules = await Module.find();
    res.json(modules);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while fetching modules." });
  }
};

// Enroll teacher to a module
export const enrollModule = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const { enrollmentKey } = req.body;

    const teacherId = getTeacherIdFromToken(req);
    if (!teacherId) return res.status(401).json({ message: "Unauthorized" });

    if (!isValidId(moduleId)) return res.status(400).json({ message: "Invalid moduleId" });

    const module = await Module.findById(moduleId);
    if (!module) return res.status(404).json({ message: "Module not found" });

    module.enrolledTeachers = module.enrolledTeachers || [];

    if (module.enrolledTeachers.includes(teacherId)) {
      return res.json({ message: "Already enrolled", module });
    }

    if (!enrollmentKey || module.teacherEnrollmentKey !== enrollmentKey) {
      return res.status(400).json({ message: "Invalid enrollment key" });
    }

    module.enrolledTeachers.push(teacherId);
    await module.save();

    res.json({ message: "Enrolled successfully", module });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error during enrollment." });
  }
};

// Unroll teacher
export const unrollModule = async (req, res) => {
  try {
    const { moduleId } = req.body;
    const teacherId = getTeacherIdFromToken(req);
    if (!teacherId) return res.status(401).json({ message: "Unauthorized" });

    if (!isValidId(moduleId)) return res.status(400).json({ message: "Invalid moduleId" });

    const module = await Module.findById(moduleId);
    if (!module) return res.status(404).json({ message: "Module not found" });

    if (!module.enrolledTeachers.includes(teacherId))
      return res.status(400).json({ message: "Teacher not enrolled in this module" });

    module.enrolledTeachers = module.enrolledTeachers.filter(id => id.toString() !== teacherId);
    await module.save();

    res.json({ message: "Unrolled successfully", module });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error during unroll." });
  }
};


//SCHEDULES


// Create schedule with optional files
export const createSchedule = async (req, res) => {
  try {
    const { week, date, topic } = req.body;
    const { moduleId } = req.params;

    const teacherId = getTeacherIdFromToken(req);
    if (!teacherId) return res.status(401).json({ message: "Unauthorized" });

    if (!week || !date || !topic)
      return res.status(400).json({ message: "Week, date, and topic are required" });

    // Handle uploaded files
    const files = (req.files || []).map(f => ({
      filename: f.filename,
      originalname: f.originalname,
      path: f.path
    }));

    const schedule = await Schedule.create({
      module: moduleId,
      teacher: teacherId,
      week,
      date,
      topic,
      attendance: [],
      files
    });

    await Module.findByIdAndUpdate(moduleId, { $push: { schedules: schedule._id } });

    res.status(201).json(schedule);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while creating schedule." });
  }
};

// Get schedules (public)
export const getSchedules = async (req, res) => {
  try {
    const { moduleId } = req.params;
    if (!isValidId(moduleId)) return res.status(400).json({ message: "Invalid moduleId" });

    const schedules = await Schedule.find({ module: moduleId })
      .populate("attendance.student", "fullName generatedId");
    res.json(schedules);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while fetching schedules." });
  }
};

// Update schedule
export const updateSchedule = async (req, res) => {
  try {
    const { week, date, topic } = req.body;
    const { scheduleId } = req.params;

    const teacherId = getTeacherIdFromToken(req);
    if (!teacherId) return res.status(401).json({ message: "Unauthorized" });

    if (!week || !date || !topic) return res.status(400).json({ message: "All fields are required" });
    if (!isValidId(scheduleId)) return res.status(400).json({ message: "Invalid scheduleId" });

    const schedule = await Schedule.findById(scheduleId);
    if (!schedule) return res.status(404).json({ message: "Schedule not found" });

    if (schedule.teacher.toString() !== teacherId)
      return res.status(403).json({ message: "Cannot edit another teacher's schedule" });

    schedule.week = week;
    schedule.date = date;
    schedule.topic = topic;
    await schedule.save();

    res.json(schedule);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while updating schedule." });
  }
};

// Delete schedule
export const deleteSchedule = async (req, res) => {
  try {
    const { scheduleId } = req.params;

    const teacherId = getTeacherIdFromToken(req);
    if (!teacherId) return res.status(401).json({ message: "Unauthorized" });

    if (!isValidId(scheduleId)) return res.status(400).json({ message: "Invalid scheduleId" });

    const schedule = await Schedule.findById(scheduleId);
    if (!schedule) return res.status(404).json({ message: "Schedule not found" });

    if (schedule.teacher.toString() !== teacherId)
      return res.status(403).json({ message: "Cannot delete another teacher's schedule" });

    await Schedule.findByIdAndDelete(scheduleId);
    await Module.findByIdAndUpdate(schedule.module, { $pull: { schedules: schedule._id } });

    res.json({ message: "Schedule deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while deleting schedule." });
  }
};

// Mark attendance
export const markAttendance = async (req, res) => {
  try {
    const { attendance } = req.body;
    const { scheduleId } = req.params;

    const teacherId = getTeacherIdFromToken(req);
    if (!teacherId) return res.status(401).json({ message: "Unauthorized" });

    if (!attendance) return res.status(400).json({ message: "Attendance data is required" });
    if (!isValidId(scheduleId)) return res.status(400).json({ message: "Invalid scheduleId" });

    const schedule = await Schedule.findById(scheduleId);
    if (!schedule) return res.status(404).json({ message: "Schedule not found" });

    if (schedule.teacher.toString() !== teacherId)
      return res.status(403).json({ message: "Cannot mark attendance for another teacher's schedule" });

    schedule.attendance = attendance.map(a => {
      if (!isValidId(a.studentId)) throw new Error("Invalid studentId in attendance");
      return { student: a.studentId, present: a.present };
    });

    await schedule.save();
    res.json(schedule);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while marking attendance." });
  }
};


//ASSIGNMENTS


// Create assignment with optional files
export const createAssignment = async (req, res) => {
  try {
    const { title, description, dueDate, week } = req.body;
    const { moduleId } = req.params;

    const teacherId = getTeacherIdFromToken(req);
    if (!teacherId) return res.status(401).json({ message: "Unauthorized" });
    if (!title || !description || !dueDate || !week)
      return res.status(400).json({ message: "All fields are required" });

    const files = (req.files || []).map(f => ({
      filename: f.filename,
      originalname: f.originalname,
      path: f.path
    }));

    const assignment = await Assignment.create({
      module: moduleId,
      teacher: teacherId,
      title,
      description,
      dueDate,
      week,
      grades: [],
      files
    });

    await Module.findByIdAndUpdate(moduleId, { $push: { assignments: assignment._id } });

    res.status(201).json(assignment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while creating assignment." });
  }
};

// Get assignments (public)
export const getAssignments = async (req, res) => {
  try {
    const { moduleId } = req.params;
    if (!isValidId(moduleId)) return res.status(400).json({ message: "Invalid moduleId" });

    const assignments = await Assignment.find({ module: moduleId })
      .populate("grades.student", "fullName generatedId");
    res.json(assignments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while fetching assignments." });
  }
};

// Update assignment
export const updateAssignment = async (req, res) => {
  try {
    const { title, description, dueDate, week } = req.body;
    const { assignmentId } = req.params;

    const teacherId = getTeacherIdFromToken(req);
    if (!teacherId) return res.status(401).json({ message: "Unauthorized" });

    if (!title || !description || !dueDate || !week)
      return res.status(400).json({ message: "All fields are required" });
    if (!isValidId(assignmentId)) return res.status(400).json({ message: "Invalid assignmentId" });

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) return res.status(404).json({ message: "Assignment not found" });

    if (assignment.teacher.toString() !== teacherId)
      return res.status(403).json({ message: "Cannot edit another teacher's assignment" });

    assignment.title = title;
    assignment.description = description;
    assignment.dueDate = dueDate;
    assignment.week = week;
    await assignment.save();

    res.json(assignment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while updating assignment." });
  }
};

// Delete assignment
export const deleteAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const teacherId = getTeacherIdFromToken(req);
    if (!teacherId) return res.status(401).json({ message: "Unauthorized" });

    if (!isValidId(assignmentId)) return res.status(400).json({ message: "Invalid assignmentId" });

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) return res.status(404).json({ message: "Assignment not found" });

    if (assignment.teacher.toString() !== teacherId)
      return res.status(403).json({ message: "Cannot delete another teacher's assignment" });

    await Assignment.findByIdAndDelete(assignmentId);
    await Module.findByIdAndUpdate(assignment.module, { $pull: { assignments: assignment._id } });

    res.json({ message: "Assignment deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while deleting assignment." });
  }
};

// Grade student
export const gradeStudent = async (req, res) => {
  try {
    const { studentId, grade } = req.body;
    const { assignmentId } = req.params;

    const teacherId = getTeacherIdFromToken(req);
    if (!teacherId) return res.status(401).json({ message: "Unauthorized" });

    if (!studentId || grade === undefined)
      return res.status(400).json({ message: "StudentId and grade are required" });

    if (!isValidId(studentId) || !isValidId(assignmentId))
      return res.status(400).json({ message: "Invalid studentId or assignmentId" });

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) return res.status(404).json({ message: "Assignment not found" });

    if (assignment.teacher.toString() !== teacherId)
      return res.status(403).json({ message: "Cannot grade another teacher's assignment" });

    const existing = assignment.grades.find(g => g.student.toString() === studentId);
    if (existing) existing.grade = grade;
    else assignment.grades.push({ student: studentId, grade });

    await assignment.save();
    res.json(assignment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while grading student." });
  }
};





// Get a student's grade
export const getStudentGrade = async (req, res) => {
  try {
    const { assignmentId, studentId } = req.params;
    const teacherId = getTeacherIdFromToken(req);
    if (!teacherId) return res.status(401).json({ message: "Unauthorized" });

    if (!isValidId(assignmentId) || !isValidId(studentId))
      return res.status(400).json({ message: "Invalid IDs" });

    const assignment = await Assignment.findById(assignmentId)
      .populate("grades.student", "fullName generatedId module");

    if (!assignment) return res.status(404).json({ message: "Assignment not found" });

    // ✅ Check if teacher is enrolled in the module
    const module = await Module.findById(assignment.module);
    if (!module || !module.enrolledTeachers.includes(teacherId)) {
      return res.status(403).json({ message: "Teacher not enrolled in this module" });
    }

    const grade = assignment.grades.find((g) => g.student._id.toString() === studentId);
    res.json(grade || { student: studentId, grade: null });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error fetching grade" });
  }
};

// Update/edit grade for one student
export const updateStudentGrade = async (req, res) => {
  try {
    const { assignmentId, studentId } = req.params;
    const { grade } = req.body;

    const teacherId = getTeacherIdFromToken(req);
    if (!teacherId) return res.status(401).json({ message: "Unauthorized" });

    if (!isValidId(assignmentId) || !isValidId(studentId))
      return res.status(400).json({ message: "Invalid IDs" });

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) return res.status(404).json({ message: "Assignment not found" });

    // ✅ Check if teacher is enrolled in the module
    const module = await Module.findById(assignment.module);
    if (!module || !module.enrolledTeachers.includes(teacherId)) {
      return res.status(403).json({ message: "Teacher not enrolled in this module" });
    }

    // Update or add grade
    const existing = assignment.grades.find((g) => g.student.toString() === studentId);
    if (existing) existing.grade = grade;
    else assignment.grades.push({ student: studentId, grade });

    await assignment.save();
    res.json({ studentId, grade });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error updating grade" });
  }
};

// Delete grade for one student
export const deleteStudentGrade = async (req, res) => {
  try {
    const { assignmentId, studentId } = req.params;
    const teacherId = getTeacherIdFromToken(req);
    if (!teacherId) return res.status(401).json({ message: "Unauthorized" });

    if (!isValidId(assignmentId) || !isValidId(studentId))
      return res.status(400).json({ message: "Invalid IDs" });

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) return res.status(404).json({ message: "Assignment not found" });

    // ✅ Check if teacher is enrolled in the module
    const module = await Module.findById(assignment.module);
    if (!module || !module.enrolledTeachers.includes(teacherId)) {
      return res.status(403).json({ message: "Teacher not enrolled in this module" });
    }

    // Remove the grade for the student
    assignment.grades = assignment.grades.filter((g) => g.student.toString() !== studentId);
    await assignment.save();

    res.json({ message: "Grade deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error deleting grade" });
  }
};







export const getUpcomingSchedules = async (req, res) => {
  try {
    const { moduleId } = req.params;
    if (!isValidId(moduleId)) return res.status(400).json({ message: "Invalid moduleId" });

    const schedules = await Schedule.find({ module: moduleId })
      .sort({ date: 1 })
      .populate("attendance.student", "fullName generatedId");

    const upcoming = schedules.filter((s) => new Date(s.date) > new Date());

    res.json(upcoming);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error fetching upcoming schedules" });
  }
};




export const getAverageGradeForStudent = async (req, res) => {
  try {
    const { studentId } = req.params;
    if (!isValidId(studentId)) return res.status(400).json({ message: "Invalid studentId" });

    // Find all assignments where this student has grades
    const assignments = await Assignment.find({ "grades.student": studentId });

    let total = 0;
    let count = 0;

    assignments.forEach((a) => {
      a.grades.forEach((g) => {
        if (g.student.toString() === studentId && g.grade !== null && g.grade !== undefined) {
          total += g.grade;
          count++;
        }
      });
    });

    const average = count > 0 ? (total / count).toFixed(2) : null;

    res.json({ studentId, averageGrade: average });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error fetching average grade" });
  }
};





// 3️⃣ Teacher summary controller
export const getTeacherSummary = async (req, res) => {
  try {
    const teacherId = getTeacherIdFromToken(req);
    if (!teacherId) return res.status(401).json({ message: "Unauthorized" });

    const modules = await Module.find({ enrolledTeachers: teacherId })
      .populate("assignments")
      .populate("schedules")
      .populate("exams");

    const summary = {
  enrolledModules: modules, // <-- store the array, not length
  upcomingSchedules: 0,
  totalAssignments: 0,
  averageGradesPerStudent: {},
  upcomingExams: 0,
};

    const now = new Date();

    for (const mod of modules) {
      // Count upcoming schedules
      const upcomingSchedules = (mod.schedules || []).filter((s) => new Date(s.date) > now);
      summary.upcomingSchedules += upcomingSchedules.length;

      // Count total assignments
      summary.totalAssignments += (mod.assignments || []).length;

      // Upcoming exams
      const upcomingExams = (mod.exams || []).filter((e) => new Date(e.examDate) > now);
      summary.upcomingExams += upcomingExams.length;

      // Average grades per student
      for (const a of mod.assignments || []) {
        for (const g of a.grades || []) {
          const sid = g.student.toString();
          if (!summary.averageGradesPerStudent[sid]) {
            summary.averageGradesPerStudent[sid] = { total: 0, count: 0 };
          }
          summary.averageGradesPerStudent[sid].total += g.grade || 0;
          summary.averageGradesPerStudent[sid].count += g.grade !== null && g.grade !== undefined ? 1 : 0;
        }
      }
    }

    // Compute final averages
    for (const sid in summary.averageGradesPerStudent) {
      const data = summary.averageGradesPerStudent[sid];
      summary.averageGradesPerStudent[sid] = data.count > 0 ? (data.total / data.count).toFixed(2) : null;
    }

    res.json(summary);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error fetching teacher summary" });
  }
};