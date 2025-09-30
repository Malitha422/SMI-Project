import mongoose from "mongoose";

const gradeSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  module: { type: mongoose.Schema.Types.ObjectId, ref: "Module", required: true },
  assignment: { type: String }, // Optional assignment name
  grade: { type: Number, min: 0, max: 100 },
  feedback: { type: String },
}, { timestamps: true });

export default mongoose.model("Grade", gradeSchema);