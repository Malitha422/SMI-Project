// models/Assignment.js
import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  files: [{ filename: String, originalname: String, path: String }],
  submittedAt: { type: Date, default: Date.now },
  note: String
});

const assignmentSchema = new mongoose.Schema({
  module: { type: mongoose.Schema.Types.ObjectId, ref: "Module", required: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  week: { type: Number, required: true },
  title: { type: String, required: true },
  description: { type: String },
  dueDate: { type: Date },
  grades: [{ student: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, grade: Number }],
  files: [{ filename: String, originalname: String, path: String }],
  submissions: [submissionSchema]
}, { timestamps: true });

export default mongoose.model("Assignment", assignmentSchema);
