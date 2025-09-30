// models/Payment.js
import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    module: { type: mongoose.Schema.Types.ObjectId, ref: "Module", required: true },
    amount: { type: Number, required: true },
    method: {
      type: String,
      enum: ["visa", "credit_card", "slip"],
      required: true,
    },
status: {
  type: String,
  enum: ["pending", "submitted", "approved", "rejected"],
  default: "pending",
},
    slipUpload: { type: String }, // file path if slip uploaded
    transactionId: { type: String }, // optional, for Visa/online payment
  },
  { timestamps: true }
);

export default mongoose.model("Payment", paymentSchema);
