import express from "express";
import {
  getAdminSummary,
  getStudentApprovalChart,
  getModuleDepartmentChart,
  getMonthlyEnrollmentReport,
  getFinanceOverviewReport
} from "../controllers/adminSummaryController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Only admin/owner can access
router.get("/summary", authMiddleware("admin"), getAdminSummary);
router.get("/charts/student-approvals", authMiddleware("admin"), getStudentApprovalChart);
router.get("/charts/module-department", authMiddleware("admin"), getModuleDepartmentChart);
router.get("/reports/monthly-enrollment", authMiddleware("admin"), getMonthlyEnrollmentReport);
router.get("/reports/finance-overview", authMiddleware("admin"), getFinanceOverviewReport);

export default router;
