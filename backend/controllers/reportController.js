// controllers/reportController.js
import PDFDocument from "pdfkit";
import Student from "../models/User.js";
import Teacher from "../models/Teacher.js";
import Finance from "../models/Finance.js";
import Module from "../models/Module.js";

// 🔹 Helper: Modern PDF Layout
const streamPdf = (res, title, buildTable) => {
  const doc = new PDFDocument({ margin: 40, size: "A4" });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=${title.replace(/\s+/g, "_")}.pdf`
  );

  doc.pipe(res);
  doc.font("Helvetica");

  // Header
  doc.rect(0, 0, doc.page.width, 80).fill("#0d6efd").stroke();
  doc
    .fillColor("white")
    .fontSize(24)
    .text("Admin Dashboard Report", 50, 25)
    .fontSize(16)
    .text(title, 50, 55);

  doc.moveDown(2);

  // Separator
  doc.moveTo(40, 90).lineTo(doc.page.width - 40, 90).strokeColor("#0d6efd").stroke();

  // Build content
  buildTable(doc);

  // Footer with page numbers
  const pageCount = doc.bufferedPageRange().count;
  for (let i = 0; i < pageCount; i++) {
    doc.switchToPage(i);
    doc
      .fontSize(9)
      .fillColor("gray")
      .text(
        `Generated on: ${new Date().toLocaleString()} | Page ${i + 1} of ${pageCount}`,
        40,
        doc.page.height - 30,
        { align: "center", width: doc.page.width - 80 }
      );
  }

  doc.end();
};

// 🔹 Generic modern table with striped rows
const buildModernTable = (doc, columns, rows) => {
  const startX = 40;
  let startY = 100;
  const rowPadding = 8;
  const maxTableWidth = doc.page.width - 2 * startX;

  // Define proportional column widths (adjust percentages as needed)
  const colWidths = columns.map((col, i) => {
    if (i === 0) return Math.floor(maxTableWidth * 0.25); // Name / Title
    if (i === columns.length - 1) return Math.floor(maxTableWidth * 0.15); // Date / Joined
    return Math.floor(maxTableWidth * 0.2); // Email / Department / Role etc.
  });

  // 🔹 Header
  const headerHeight = 30;
  doc.fillColor("#0d6efd").rect(startX, startY, maxTableWidth, headerHeight).fill();
  doc.fillColor("white").font("Helvetica-Bold").fontSize(12);

  let x = startX;
  columns.forEach((col, i) => {
    doc.text(col, x + rowPadding, startY + rowPadding / 2, {
      width: colWidths[i] - 2 * rowPadding,
      align: "left",
    });
    x += colWidths[i];
  });

  startY += headerHeight;

  // 🔹 Rows
  rows.forEach((row, idx) => {
    // Calculate dynamic row height based on tallest cell
    const cellHeights = row.map((cell, i) =>
      doc.heightOfString(cell.toString(), {
        width: colWidths[i] - 2 * rowPadding,
        align: "left",
      })
    );
    const rowHeight = Math.max(...cellHeights) + rowPadding * 2;

    // Page break
    if (startY + rowHeight > doc.page.height - 50) {
      doc.addPage();
      startY = 50;
    }

    // Stripe effect
    doc
      .fillColor(idx % 2 === 0 ? "#f9f9f9" : "#ffffff")
      .rect(startX, startY, maxTableWidth, rowHeight)
      .fill();

    // Draw cell content
    doc.fillColor("black").font("Helvetica").fontSize(11);
    let cellX = startX;
    row.forEach((cell, i) => {
      doc.text(cell.toString(), cellX + rowPadding, startY + rowPadding / 2, {
        width: colWidths[i] - 2 * rowPadding,
        align: "left",
      });
      cellX += colWidths[i];
    });

    startY += rowHeight;
  });
};


// 🔹 Student Report
export const downloadStudentReport = async (req, res) => {
  try {
    const students = await Student.find();

    streamPdf(res, "Student List Report", (doc) => {
      const columns = ["Student ID", "Full Name", "Dept", "Year", "Email", "Contact", "Status", "DOB", "Blood Group"];
      const rows = students.map((s) => [
        s.generatedId || "-",
        s.fullName || "-",
        s.department || "-",
        s.year || "-",
        s.email || "-",
      ]);
      buildModernTable(doc, columns, rows);
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate student report" });
  }
};

// 🔹 Teacher Report
export const downloadTeacherReport = async (req, res) => {
  try {
    const teachers = await Teacher.find();

    streamPdf(res, "Teacher List Report", (doc) => {
      const columns = ["Teacher ID", "Full Name", "Dept", "Year", "Email"];
      const rows = teachers.map((t) => [
        t.generatedId || "-",
        t.fullName || "-",
        t.department || "-",
        t.year || "-",
        t.email || "-",
      ]);
      buildModernTable(doc, columns, rows);
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate teacher report" });
  }
};

// 🔹 Finance Report
export const downloadFinanceReport = async (req, res) => {
  try {
    const finance = await Finance.find();

    streamPdf(res, "Finance Manager List Report", (doc) => {
      const columns = ["Finance ID", "Full Name", "Dept", "Year", "Email", "Contact", "DOB"];
      const rows = finance.map((f) => [
        f.generatedId || "-",
        f.fullName || "-",
        f.department || "-",
        f.year || "-",
        f.email || "-",
        f.contactNumber || "-",
        f.dateOfBirth ? f.dateOfBirth.toISOString().slice(0, 10) : "-",
      ]);
      buildModernTable(doc, columns, rows);
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate finance report" });
  }
};

// 🔹 Module Report
export const downloadModuleReport = async (req, res) => {
  try {
    const modules = await Module.find();

    streamPdf(res, "Module List Report", (doc) => {
      const columns = ["Code", "Title", "Dept", "Year", "Price", "Enrolled Students", "Teachers"];
      const rows = modules.map((m) => [
        m.code || "-",
        m.title || "-",
        m.department || "-",
        m.year || "-",
        m.price ? `Rs.${m.price}` : "-",
        m.enrolledStudents?.length || 0,
        m.teachers?.length || 0,
      ]);
      buildModernTable(doc, columns, rows);
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate module report" });
  }
};
