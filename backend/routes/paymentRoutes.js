// routes/paymentRoutes.js
import express from "express";
import { submitPayment, reviewPayment, getStudentPayments, getSubmittedPaymentsByStudent, getAllPaymentsForFinance } from "../controllers/paymentController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { uploadSlip } from "../middleware/slipMiddleware.js";

const router = express.Router();

// Student fetches payments (auto-creates if missing)
router.get(
  "/student/payments",
  authMiddleware("student"),
  getStudentPayments
);

// Student submits payment (with optional slip)
router.put(
  "/:paymentId/submit",
  authMiddleware("student"),
  uploadSlip.single("slip"),  
  submitPayment
);

// Finance reviews payment
router.put(
  "/:paymentId/review",
  authMiddleware("finance"),
  reviewPayment
);


// Finance fetch submitted payments grouped by student
router.get(
  "/finance/submitted-by-student",
  getSubmittedPaymentsByStudent
);


// Finance fetch all payments grouped by student
router.get(
  "/finance/all-payments",
  authMiddleware("finance"),
  getAllPaymentsForFinance
);



export default router;
