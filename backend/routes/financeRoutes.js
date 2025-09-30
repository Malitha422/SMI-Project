import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { getFinanceProfile, updateFinanceProfile, changeFinancePassword } from "../controllers/financeController.js";

const router = express.Router();

router.use(authMiddleware("finance"));

router.get("/profile", getFinanceProfile);
router.put("/profile", updateFinanceProfile);
router.put("/profile/change-password", changeFinancePassword);

export default router;
