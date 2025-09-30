import mongoose from "mongoose";

const lectureSchema = new mongoose.Schema({
  module: { type: mongoose.Schema.Types.ObjectId, ref: "Module", required: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher", required: true },
  title: { type: String, required: true },
  date: { type: Date, required: true },
  description: { type: String },
  feedback: { type: String }, // Teacher can add self-evaluation
}, { timestamps: true });

export default mongoose.model("Lecture", lectureSchema);
