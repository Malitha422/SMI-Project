// routes/enquiryRoutes.js
import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  createEnquiry,
  getEnquiries,
  getEnquiryById,
  addMessage,
  updateStatus,
  assignEnquiry,
  deleteEnquiry,
  editEnquiry, // <-- import the new edit controller
} from "../controllers/enquiryController.js";

const router = express.Router();

// Student creates enquiry
router.post("/", authMiddleware("student"), createEnquiry);

// Get all enquiries (student = own, staff/admin = all)
router.get("/", authMiddleware(), getEnquiries);

// Get single enquiry
router.get("/:id", authMiddleware(), getEnquiryById);

// Add message/reply
router.post("/:id/message", authMiddleware(), addMessage);

// Edit enquiry (student can edit their own before admin reply)
router.put("/:id", authMiddleware("student"), editEnquiry);

// Delete enquiry (student can delete their own before admin reply OR admin can delete any)
router.delete("/:id", authMiddleware(), deleteEnquiry);

// Update status (staff/admin)
router.put("/:id/status", authMiddleware(["teacher","finance","admin"]), updateStatus);

// Assign enquiry to staff/admin
router.put("/:id/assign", authMiddleware(["admin","owner"]), assignEnquiry);

export default router;
