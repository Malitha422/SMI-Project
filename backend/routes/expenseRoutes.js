import express from "express";
import {
  createExpense,
  getExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
} from "../controllers/expenseController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect with auth & finance role
router.post("/", authMiddleware("finance"), createExpense);
router.get("/", authMiddleware("finance"), getExpenses);
router.get("/:id", authMiddleware("finance"), getExpenseById);
router.put("/:id", authMiddleware("finance"), updateExpense);
router.delete("/:id", authMiddleware("finance"), deleteExpense);

export default router;
