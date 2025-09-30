// models/Enquiry.js
import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  role: { type: String, enum: ["student", "teacher", "finance", "admin"], required: true },
  message: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const enquirySchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  type: { type: String, enum: ["academic", "finance", "general"], default: "general" },
  status: { type: String, enum: ["pending", "in_progress", "resolved"], default: "pending" },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, 
  messages: [messageSchema]
}, { timestamps: true });

export default mongoose.model("Enquiry", enquirySchema);
