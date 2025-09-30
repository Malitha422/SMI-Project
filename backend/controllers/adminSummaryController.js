import Student from "../models/User.js";
import Teacher from "../models/Teacher.js";
import Finance from "../models/Finance.js";
import Module from "../models/Module.js";
import mongoose from "mongoose";

// Helper to group by key
const groupBy = (array, key) => {
  return array.reduce((result, currentItem) => {
    (result[currentItem[key]] = result[currentItem[key]] || []).push(currentItem);
    return result;
  }, {});
};

// Admin Summary Dashboard
export const getAdminSummary = async (req, res) => {
  try {
    // Total Students
    const totalStudents = await Student.countDocuments();
    const approvedStudents = await Student.countDocuments({ status: "approved" });
    const pendingStudents = await Student.countDocuments({ status: "pending" });

    // Total Teachers
    const totalTeachers = await Teacher.countDocuments();

    // Total Finance Officers
    const totalFinance = await Finance.countDocuments();

    // Total Modules
    const totalModules = await Module.countDocuments();

    res.json({
      totalStudents,
      approvedStudents,
      pendingStudents,
      totalTeachers,
      totalFinance,
      totalModules
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch admin summary" });
  }
};

// Student Approvals Over Time (Chart)
export const getStudentApprovalChart = async (req, res) => {
  try {
    const students = await Student.find({ status: "approved" }).select("createdAt");
    
    const monthlyCounts = {};

    students.forEach(student => {
      const month = student.createdAt.toISOString().slice(0, 7); // YYYY-MM
      monthlyCounts[month] = (monthlyCounts[month] || 0) + 1;
    });

    res.json(monthlyCounts); // { "2025-01": 5, "2025-02": 8, ... }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate approval chart" });
  }
};

// Module Count per Department (Chart)
export const getModuleDepartmentChart = async (req, res) => {
  try {
    const modules = await Module.find().select("department");

    const grouped = groupBy(modules, "department");
    const result = {};
    for (const dept in grouped) {
      result[dept] = grouped[dept].length;
    }

    res.json(result); // { "CS": 5, "IT": 8 }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate module chart" });
  }
};

// Generative Report Example: Monthly Student Enrollment
export const getMonthlyEnrollmentReport = async (req, res) => {
  try {
    const students = await Student.find().select("createdAt status");

    const report = {};

    students.forEach(student => {
      const month = student.createdAt.toISOString().slice(0, 7);
      if (!report[month]) report[month] = { total: 0, approved: 0, pending: 0 };
      report[month].total += 1;
      if (student.status === "approved") report[month].approved += 1;
      if (student.status === "pending") report[month].pending += 1;
    });

    res.json(report);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate monthly enrollment report" });
  }
};

// Generative Report Example: Finance Overview (Total Officers and Modules)
export const getFinanceOverviewReport = async (req, res) => {
  try {
    const financeOfficers = await Finance.countDocuments();
    const modules = await Module.find().select("price");

    const totalModuleValue = modules.reduce((acc, mod) => acc + (mod.price || 0), 0);

    res.json({
      totalFinanceOfficers: financeOfficers,
      totalModuleValue
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate finance report" });
  }
};
