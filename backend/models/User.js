import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({
  generatedId: { type: String, sparse: true }, // Student ID - only for admin/owner, not required for students
  role: {
    type: String,
    enum: ["student", "teacher", "finance", "admin", "owner"],
    default: "student"
  },
  department: { type: String }, 
  year: { type: Number },   
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  status: {
    type: String,
    enum: ["pending", "approved"],
    default: "pending" // For student approval
  },
  // Student institute details (optional)
  fullName: { type: String, required: true },
  dateOfBirth: { type: Date },
  contactNumber: { type: String },
  address: { type: String },
  fatherName: { type: String },
  motherName: { type: String },
  previousQualification: { type: String },
  bloodGroup: { type: String },

  payments: [{ type: mongoose.Schema.Types.ObjectId, ref: "Payment" }]
}, { timestamps: true });

export default mongoose.model("User", studentSchema);



