import Expense from "../models/Expense.js";
import Finance from "../models/Finance.js";
import mongoose from "mongoose";

// ✅ Create new expense for any finance manager (admin)
export const createExpense = async (req, res) => {
  try {
    const { financeId, title, description, amount, category, date } = req.body;

    if (!financeId || !title || !amount || !category) {
      return res.status(400).json({ message: "Finance ID, title, amount, and category are required" });
    }

    const finance = await Finance.findById(financeId);
    if (!finance) {
      return res.status(404).json({ message: "Finance user not found" });
    }

    const expense = new Expense({
      financeId,
      title,
      description,
      amount,
      category,
      date,
    });

    await expense.save();
    res.status(201).json(expense);
  } catch (err) {
    console.error("Error creating expense:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Get all expenses (optionally filter by finance manager)
export const getExpenses = async (req, res) => {
  try {
    const { financeId } = req.query; // optional query param to filter by finance manager
    const filter = financeId ? { financeId } : {};
    const expenses = await Expense.find(filter).sort({ date: -1 });
    res.status(200).json(expenses);
  } catch (err) {
    console.error("Error fetching expenses:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Get single expense by ID
export const getExpenseById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid expense ID" });

    const expense = await Expense.findById(id);
    if (!expense) return res.status(404).json({ message: "Expense not found" });

    res.status(200).json(expense);
  } catch (err) {
    console.error("Error fetching expense:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Update expense for any finance manager
export const updateExpense = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid expense ID" });

    const expense = await Expense.findByIdAndUpdate(id, req.body, { new: true });

    if (!expense) return res.status(404).json({ message: "Expense not found" });

    res.status(200).json(expense);
  } catch (err) {
    console.error("Error updating expense:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Delete expense for any finance manager
export const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid expense ID" });

    const expense = await Expense.findByIdAndDelete(id);
    if (!expense) return res.status(404).json({ message: "Expense not found" });

    res.status(200).json({ message: "Expense deleted successfully" });
  } catch (err) {
    console.error("Error deleting expense:", err);
    res.status(500).json({ message: "Server error" });
  }
};
