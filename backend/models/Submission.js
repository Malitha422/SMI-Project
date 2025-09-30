import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
  {
    assignment: { type: mongoose.Schema.Types.ObjectId, ref: "Assignment", required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    file: { type: String, required: true },
    status: {
      type: String,
      enum: ["submitted", "pending"],
      default: "submitted", // automatically set to submitted
    },
  },
  { timestamps: true }
);

export default mongoose.model("Submission", submissionSchema);
