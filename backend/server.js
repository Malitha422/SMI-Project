import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { errorHandler } from "./middleware/errorMiddleware.js";
import { setupAdminOwner } from "./controllers/authController.js";
import TeacherRoutes from "./routes/TeacherRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";
import financeRoutes from "./routes/financeRoutes.js";
import ownerRoute from "./routes/ownerRoutes.js"; 
import enquiryRoutes from "./routes/enquiryRoutes.js";
import AdminSummary from "./routes/adminSummaryRoutes.js";
import reportRoutes from "./routes/adminReportRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

// Connect to MongoDB
connectDB()
  .then(async () => {
    console.log("MongoDB connected");
    await setupAdminOwner();
  })
  .catch(err => console.error("DB Connection Error:", err));

const app = express();

app.use(cors({
  origin: 'http://localhost:3000', 
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/teacher", TeacherRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/finance", financeRoutes);
app.use("/api/owner", ownerRoute);
app.use("/api/enquiries", enquiryRoutes);
app.use("/api/admin-summary", AdminSummary);
app.use("/api/admin/report", reportRoutes);


// Serve static files
app.use("/uploads/lectures", express.static(path.join(__dirname, "uploads/lectures")));
app.use("/uploads/submissions", express.static(path.join(__dirname, "uploads/submissions")));
app.use("/uploads/slips", express.static(path.join(__dirname, "uploads/slips")));

// Debug route to list available slip files
app.get("/debug/slips", (req, res) => {
  const fs = require('fs');
  const slipsDir = path.join(__dirname, "uploads/slips");
  try {
    const files = fs.readdirSync(slipsDir);
    res.json({ files, directory: slipsDir });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Error handler middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5005;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
