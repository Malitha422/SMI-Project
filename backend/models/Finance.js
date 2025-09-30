import mongoose from "mongoose";

const financeSchema = new mongoose.Schema({
  generatedId: { type: String, unique: true }, // Finance ID
  role: { type: String, enum: ["finance"], default: "finance" },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  fullName: { type: String, required: true },
  dateOfBirth: { type: Date, required: true },
  contactNumber: { type: String, required: true },
  address: { type: String, required: true },
  department: { type: String, required: true },
  year: { type: Number, required: true },
  status: { type: String, enum: ["approved"], default: "approved" },
}, { timestamps: true });

export default mongoose.model("Finance", financeSchema);
