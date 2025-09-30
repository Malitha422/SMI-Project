import Enquiry from "../models/Enquiry.js";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const getStudentIdFromToken = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "student") return null;
    return decoded.id;
  } catch (err) {
    return null;
  }
};


// Create a new enquiry (Student)
export const createEnquiry = async (req, res) => {
  try {
    const { title, description, type } = req.body;
    const studentId = req.user.id;

    if (!title) return res.status(400).json({ message: "Title is required" });

    const enquiry = new Enquiry({
      title,
      description,
      type,
      student: studentId,
      messages: [{
        sender: studentId,
        role: "student",
        message: description
      }]
    });

    await enquiry.save();
    res.status(201).json(enquiry);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create enquiry" });
  }
};

// Get enquiries (all for staff/admin, own for student)
export const getEnquiries = async (req, res) => {
  try {
    let enquiries;

    if (req.user.role === "student") {
      enquiries = await Enquiry.find({ student: req.user.id })
        .populate("student assignedTo", "fullName email role")
        .lean();
    } else {
      enquiries = await Enquiry.find()
        .populate("student assignedTo", "fullName email role")
        .lean();
    }

    // Initialize seenByStudent flag if missing
    enquiries.forEach((enquiry) => {
      enquiry.messages.forEach((msg) => {
        if (msg.role === "admin" && msg.seenByStudent === undefined) {
          msg.seenByStudent = false;
        }
      });
    });

    res.json(enquiries);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch enquiries" });
  }
};

// Get single enquiry by ID
export const getEnquiryById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ message: "Invalid ID" });

    const enquiry = await Enquiry.findById(id)
      .populate("student assignedTo", "fullName email role")
      .lean();
    if (!enquiry) return res.status(404).json({ message: "Enquiry not found" });

    // Only owner or staff/admin can view
    if (req.user.role === "student" && enquiry.student._id.toString() !== req.user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }

    // Ensure messages have seenByStudent
    enquiry.messages.forEach((msg) => {
      if (msg.role === "admin" && msg.seenByStudent === undefined) {
        msg.seenByStudent = false;
      }
    });

    res.json(enquiry);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch enquiry" });
  }
};

// Add message/reply
export const addMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { message } = req.body;

    if (!message) return res.status(400).json({ message: "Message is required" });
    if (!isValidId(id)) return res.status(400).json({ message: "Invalid enquiry ID" });

    const enquiry = await Enquiry.findById(id);
    if (!enquiry) return res.status(404).json({ message: "Enquiry not found" });

    // Students can only reply to their own enquiry
    if (req.user.role === "student" && enquiry.student.toString() !== req.user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }

    // Prevent student from replying if admin already responded
    if (req.user.role === "student" && enquiry.messages.some(m => m.role === "admin")) {
      return res.status(403).json({ message: "Cannot reply. Admin has already responded." });
    }

    enquiry.messages.push({
      sender: req.user.id,
      role: req.user.role,
      message
    });

    await enquiry.save();
    res.json(enquiry);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add message" });
  }
};

// Update enquiry (Student edit)
export const editEnquiry = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, type } = req.body;

    if (!isValidId(id)) return res.status(400).json({ message: "Invalid enquiry ID" });

    const enquiry = await Enquiry.findById(id);
    if (!enquiry) return res.status(404).json({ message: "Enquiry not found" });

    if (req.user.role === "student") {
      // Only owner can edit
      if (enquiry.student.toString() !== req.user.id) {
        return res.status(403).json({ message: "Forbidden" });
      }
      // Cannot edit if admin has replied
      if (enquiry.messages.some(m => m.role === "admin")) {
        return res.status(403).json({ message: "Cannot edit. Admin has already responded." });
      }
    }

    if (title) enquiry.title = title;
    if (description) enquiry.description = description;
    if (type) enquiry.type = type;

    await enquiry.save();
    res.json(enquiry);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to edit enquiry" });
  }
};

export const deleteEnquiry = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ message: "Invalid enquiry ID" });

    // Fetch enquiry
    const enquiry = await Enquiry.findById(id).populate("student", "_id");
    if (!enquiry) return res.status(404).json({ message: "Enquiry not found" });

    if (req.user.role === "student") {
      // Students can delete only their own enquiries and only if admin hasn't replied
      const studentId = enquiry.student?._id?.toString() || enquiry.student.toString();
      const tokenStudentId = getStudentIdFromToken(req);

      if (!tokenStudentId || tokenStudentId !== studentId) {
        return res.status(403).json({ message: "Forbidden: You can only delete your own enquiries" });
      }

      if (enquiry.messages.some(m => m.role === "admin")) {
        return res.status(403).json({ message: "Cannot delete. Admin has already responded." });
      }
    }

    // Admins can delete any enquiry regardless of messages
    await Enquiry.findByIdAndDelete(id);

    res.json({ message: "Enquiry deleted successfully" });
  } catch (err) {
    console.error("Delete enquiry error:", err);
    res.status(500).json({ message: "Failed to delete enquiry" });
  }
};


// Update status (staff/admin)
export const updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!isValidId(id)) return res.status(400).json({ message: "Invalid enquiry ID" });
    if (!["pending","in_progress","resolved"].includes(status)) return res.status(400).json({ message: "Invalid status" });

    const enquiry = await Enquiry.findById(id);
    if (!enquiry) return res.status(404).json({ message: "Enquiry not found" });

    enquiry.status = status;
    await enquiry.save();
    res.json(enquiry);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update status" });
  }
};

// Assign enquiry to staff/admin
export const assignEnquiry = async (req, res) => {
  try {
    const { id } = req.params;
    const { assignedTo } = req.body;

    if (!isValidId(id) || !isValidId(assignedTo)) return res.status(400).json({ message: "Invalid ID" });

    const enquiry = await Enquiry.findById(id);
    if (!enquiry) return res.status(404).json({ message: "Enquiry not found" });

    enquiry.assignedTo = assignedTo;
    await enquiry.save();
    res.json(enquiry);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to assign enquiry" });
  }
};
