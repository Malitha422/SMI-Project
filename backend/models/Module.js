// models/Module.js
import mongoose from "mongoose";

const moduleSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String },
    department: { type: String, required: true },
    year: { type: Number, required: true },
    price: { type: Number, required: true, default: 0 },
    teachers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // teachers may live in User model
    enrolledTeachers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    enrolledStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    enrollmentKey: { type: String },
    teacherEnrollmentKey: { type: String },
    studentEnrollmentKey: { type: String },
    schedules: [{ type: mongoose.Schema.Types.ObjectId, ref: "Schedule" }],
    assignments: [{ type: mongoose.Schema.Types.ObjectId, ref: "Assignment" }],
    exams: [{ type: mongoose.Schema.Types.ObjectId, ref: "Exam" }]
  },
  { timestamps: true }
);

export default mongoose.model("Module", moduleSchema);
