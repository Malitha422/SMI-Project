// middleware/authMiddleware.js
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Teacher from "../models/Teacher.js";
import Finance from "../models/Finance.js";

export const authMiddleware = (requiredRole) => async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Not authorized, token missing" });
    }

    const token = authHeader.split(" ")[1];

    // Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    let user;

    // Load the correct model based on role
    switch (decoded.role) {
      case "admin":
      case "owner":
      case "student":
        user = await User.findById(decoded.id).select("-password");
        break;
      case "teacher":
        user = await Teacher.findById(decoded.id).select("-password");
        break;
      case "finance":
        user = await Finance.findById(decoded.id).select("-password");
        break;
      default:
        return res.status(403).json({ message: "Role not recognized" });
    }

    if (!user) return res.status(401).json({ message: "User not found" });

    // Check if required role matches token role
    if (requiredRole && decoded.role !== requiredRole) {
      return res.status(403).json({ message: "Forbidden: insufficient permissions" });
    }

    // Attach user info to request
    req.user = { id: user._id, role: decoded.role };
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};
