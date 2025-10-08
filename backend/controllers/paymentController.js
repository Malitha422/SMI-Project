// controllers/paymentController.js
import Payment from "../models/Payment.js";
import User from "../models/User.js";
import Module from "../models/Module.js";

// ==========================
// 1. Auto-create payment for a module
// ==========================
export const createPaymentForModule = async (studentId, module) => {
  const payment = new Payment({
    student: studentId,
    module: module._id,
    amount: module.price,
    method: "slip", 
    status: "pending",
  });

  await payment.save();

  // Link payment to student
  await User.findByIdAndUpdate(studentId, { $push: { payments: payment._id } });

  return payment;
};

// ==========================
// 2. Fetch all student payments
//    - auto-create missing payments for enrolled modules
//    - populate module info
// ==========================
export const getStudentPayments = async (req, res) => {
  try {
    const studentId = req.user.id;


    const student = await User.findById(studentId).populate({
      path: "payments",
      populate: { path: "module", select: "title price" },
    });

    if (!student) return res.status(404).json({ error: "Student not found" });


    const enrolledModules = await Module.find({ enrolledStudents: studentId });

    const payments = [];


    for (const module of enrolledModules) {
      let payment = student.payments.find(
        (p) => p.module && p.module._id.toString() === module._id.toString()
      );

      if (!payment) {
        payment = await createPaymentForModule(studentId, module);
        await payment.populate("module", "title price");
      }

      payments.push(payment);
    }

    payments.sort((a, b) => a.module.title.localeCompare(b.module.title));

    res.json({ payments });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ==========================
// 3. Submit a payment by student
// ==========================
export const submitPayment = async (req, res) => {
  try {
    const { paymentId } = req.params;
    const { method, transactionId } = req.body;

    let slipUpload = null;
    if (req.file) slipUpload = req.file.path;

    // Validate input
    if (!method) return res.status(400).json({ error: "Payment method is required" });
    if ((method === "visa" || method === "credit_card") && !transactionId) {
      return res.status(400).json({ error: "Transaction ID is required for card payments" });
    }
    if (method === "slip" && !slipUpload) {
      return res.status(400).json({ error: "Slip file is required" });
    }

    // Update payment
    const payment = await Payment.findByIdAndUpdate(
      paymentId,
      {
        method,
        transactionId: transactionId || null,
        slipUpload: slipUpload || null,
        status: "submitted", 
      },
      { new: true }
    ).populate("module", "title price");

    res.json({ message: "Payment submitted, awaiting approval", payment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ==========================
// 4. Finance manager approves/rejects payment
// ==========================
export const reviewPayment = async (req, res) => {
  try {
    const { paymentId } = req.params;
    const { status } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const payment = await Payment.findByIdAndUpdate(
      paymentId,
      { status },
      { new: true }
    ).populate("module", "title price");

    res.json({ message: `Payment ${status}`, payment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ==========================
// 5. Fetch submitted payments for finance review (by student)
// ==========================
export const getSubmittedPaymentsByStudent = async (req, res) => {
  try {

    const payments = await Payment.find({ status: "submitted" })
      .populate("student", "fullName email")
      .populate("module", "title price")
      .sort({ createdAt: -1 }); 


    const grouped = payments.reduce((acc, payment) => {
      if (!payment.student) {
        console.warn("Orphaned submitted payment without student ref", payment._id);
        return acc;
      }
      const studentId = payment.student._id.toString();
      if (!acc[studentId]) {
        acc[studentId] = {
          student: payment.student,
          payments: [],
        };
      }
      acc[studentId].payments.push(payment);
      return acc;
    }, {});

    res.json({ students: Object.values(grouped) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};




// ==========================
// Fetch all payments for finance (submitted, approved, rejected)
// ==========================
export const getAllPaymentsForFinance = async (req, res) => {
  try {
    const payments = await Payment.find({
      status: { $in: ["pending", "submitted", "approved", "rejected"] },
    })
      .populate("student", "fullName email")
      .populate("module", "title price")
      .sort({ createdAt: -1 });


    const grouped = payments.reduce((acc, payment) => {
      if (!payment.student) { // orphaned payment reference
        console.warn("Orphaned payment without student ref", payment._id);
        return acc; // skip
      }
      const studentId = payment.student._id.toString();
      if (!acc[studentId]) {
        acc[studentId] = {
          student: payment.student,
          payments: [],
        };
      }
      acc[studentId].payments.push(payment);
      return acc;
    }, {});

    res.json({ students: Object.values(grouped), count: payments.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};
