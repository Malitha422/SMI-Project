import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema({
  lecture: { type: mongoose.Schema.Types.ObjectId, ref: "Lecture", required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  status: { type: String, enum: ["present", "absent"], default: "absent" },
}, { timestamps: true });

export default mongoose.model("Attendance", attendanceSchema);
