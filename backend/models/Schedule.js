
import mongoose from "mongoose";

const scheduleSchema = new mongoose.Schema({
  module: { type: mongoose.Schema.Types.ObjectId, ref: "Module", required: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher", required: true },
  week: { type: Number, required: true },
  date: { type: Date, required: true },
  topic: { type: String, required: true },
  attendance: [{ student: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, present: Boolean }],
  assignments: [{ type: mongoose.Schema.Types.ObjectId, ref: "Assignment" }],
  files: [{ filename: String, originalname: String, path: String }], // New field
}, { timestamps: true });

export default mongoose.model("Schedule", scheduleSchema);