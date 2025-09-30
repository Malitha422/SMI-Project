import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema(
  {
    financeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Finance",
      required: true,
    },
    title: { type: String, required: true },         // expense title
    description: { type: String },                   // optional details
    amount: { type: Number, required: true },        // expense amount
    category: { type: String, required: true },      // e.g. utilities, salaries
    date: { type: Date, default: Date.now },         // expense date
  },
  { timestamps: true }
);

export default mongoose.model("Expense", expenseSchema);
