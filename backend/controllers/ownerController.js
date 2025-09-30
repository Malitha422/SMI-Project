import User from "../models/User.js";
import Teacher from "../models/Teacher.js";
import Finance from "../models/Finance.js";
import Expense from "../models/Expense.js";
import Module from "../models/Module.js";
import Payment from "../models/Payment.js";
import mongoose from "mongoose";
import moment from "moment";
import { Parser } from "json2csv"; // for CSV export

// ✅ Get dashboard stats
export const getDashboardStats = async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: "student", status: "approved" });
    const totalTeachers = await Teacher.countDocuments();
    const totalFinance = await Finance.countDocuments();
    const totalModules = await Module.countDocuments();
    const totalExpenses = await Expense.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const totalIncome = await Payment.aggregate([
      { $match: { status: "approved" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    res.json({
      totalStudents,
      totalTeachers,
      totalFinance,
      totalModules,
      totalExpenses: totalExpenses[0]?.total || 0,
      totalIncome: totalIncome[0]?.total || 0,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Get monthly report for expenses and income
export const getMonthlyReport = async (req, res) => {
  try {
    const { month, year } = req.query;
    if (!month || !year) return res.status(400).json({ message: "Month and year required" });

    const start = moment(`${year}-${month}-01`).startOf("month").toDate();
    const end = moment(start).endOf("month").toDate();

    const expenses = await Expense.find({ date: { $gte: start, $lte: end } });
    const income = await Payment.find({ status: "approved", createdAt: { $gte: start, $lte: end } });

    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const totalIncome = income.reduce((sum, p) => sum + p.amount, 0);

    res.json({
      month,
      year,
      totalExpenses,
      totalIncome,
      netProfit: totalIncome - totalExpenses,
      expenses,
      income,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Download CSV report for given month
export const downloadMonthlyReport = async (req, res) => {
  try {
    const { month, year } = req.query;
    if (!month || !year) return res.status(400).json({ message: "Month and year required" });

    const start = moment(`${year}-${month}-01`).startOf("month").toDate();
    const end = moment(start).endOf("month").toDate();

    const expenses = await Expense.find({ date: { $gte: start, $lte: end } }).lean();
    const income = await Payment.find({ status: "approved", createdAt: { $gte: start, $lte: end } }).lean();

    const report = {
      totalExpenses: expenses.reduce((sum, e) => sum + e.amount, 0),
      totalIncome: income.reduce((sum, p) => sum + p.amount, 0),
      netProfit: income.reduce((sum, p) => sum + p.amount, 0) - expenses.reduce((sum, e) => sum + e.amount, 0),
      expenses,
      income,
    };

    // Convert JSON to CSV
    const parser = new Parser();
    const csv = parser.parse([...expenses.map(e => ({ type: "Expense", ...e })), ...income.map(i => ({ type: "Income", ...i }))]);

    res.header("Content-Type", "text/csv");
    res.attachment(`Monthly_Report_${month}-${year}.csv`);
    return res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
