// models/Exam.js
import mongoose from "mongoose";

const examSchema = new mongoose.Schema(
  {
    module: { type: mongoose.Schema.Types.ObjectId, ref: "Module", required: true },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    examName: { type: String, required: true },
    venue: { type: String, required: true },
    examDate: { type: Date, required: true }, // full date + time
    durationMinutes: { type: Number, required: true }, // e.g. 120 mins
    description: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model("Exam", examSchema);
