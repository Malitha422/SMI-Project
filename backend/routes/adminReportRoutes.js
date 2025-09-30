import express from "express";
import {
  downloadStudentReport,
  downloadTeacherReport,
  downloadFinanceReport,
  downloadModuleReport,
} from "../controllers/reportController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// ✅ Protect routes and attach user info
router.get("/students", authMiddleware("admin"), downloadStudentReport);
router.get("/teachers", authMiddleware("admin"), downloadTeacherReport);
router.get("/finance", authMiddleware("admin"), downloadFinanceReport);
router.get("/modules", authMiddleware("admin"), downloadModuleReport);

export default router;
