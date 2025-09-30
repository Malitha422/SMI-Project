import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  getDashboardStats,
  getMonthlyReport,
  downloadMonthlyReport
} from "../controllers/ownerController.js";

const router = express.Router();

// All routes are protected for owner only
router.use(authMiddleware("owner"));

// Dashboard stats
router.get("/dashboard", getDashboardStats);

// Monthly report summary
router.get("/monthly-report", getMonthlyReport);

// Download report CSV
router.get("/monthly-report/download", downloadMonthlyReport);

export default router;
