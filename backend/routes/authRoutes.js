import express from "express";
import { registerStudent, loginUser } from "../controllers/authController.js";

const router = express.Router();

// Route: POST /api/auth/register

router.post("/register", registerStudent);

// Route: POST /api/auth/login

router.post("/login", loginUser);

export default router;
