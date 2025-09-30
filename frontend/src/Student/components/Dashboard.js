import React, { useEffect, useState } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import SummaryCard from "../components/SummaryCard";
import { Book, Award, Clock, CheckCircle, FileText } from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const STUDENT_API = "http://localhost:5005/api/student";

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [modulesData, setModulesData] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const token = localStorage.getItem("token");
  const [studentId, setStudentId] = useState(null);

  // Decode student ID from token
  useEffect(() => {
    if (!token) return;
    try {
      const decoded = jwtDecode(token);
      setStudentId(decoded.id || decoded.generatedId);
    } catch (err) {
      console.error("Invalid token:", err);
    }
  }, [token]);

  // Fetch dashboard summary (averageGrade, upcomingExams)
  useEffect(() => {
    if (!token || !studentId) return;

    const fetchSummary = async () => {
      try {
        const res = await axios.get(`${STUDENT_API}/summary`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSummary(res.data);
      } catch (err) {
        console.error("Error fetching dashboard summary:", err);
      }
    };

    fetchSummary();
  }, [token, studentId]);

  // Fetch enrolled modules
  useEffect(() => {
    if (!token) return;

    const fetchModules = async () => {
      try {
        const res = await axios.get(`${STUDENT_API}/modules`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setModulesData(res.data);
      } catch (err) {
        console.error("Error fetching modules:", err);
      }
    };

    fetchModules();
  }, [token]);

  // Fetch assignments with submission status
  useEffect(() => {
    if (!modulesData.length || !token || !studentId) return;

    const fetchAssignments = async () => {
      try {
        const allAssignments = [];

        for (const mod of modulesData) {
          const res = await axios.get(
            `${STUDENT_API}/modules/${mod._id}/assignments`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          const assignmentsData = res.data;

          const submissionsRes = await axios.get(
            `${STUDENT_API}/assignments/submissions/${mod._id}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          const submissionsData = submissionsRes.data;

          const studentSubmissions = submissionsData.filter(
            (s) => (s.student?._id || s.studentId) === studentId
          );

          allAssignments.push(
            ...assignmentsData.map((a) => {
              const submission = studentSubmissions.find(
                (s) => s.assignment._id === a._id
              );
              return {
                ...a,
                moduleTitle: mod.title,
                moduleCode: mod.code,
                submissionStatus: submission ? submission.status : "pending",
              };
            })
          );
        }

        setAssignments(allAssignments);
      } catch (err) {
        console.error("Error fetching assignments:", err);
      }
    };

    fetchAssignments();
  }, [modulesData, token, studentId]);

  if (!summary) return <p>Loading dashboard...</p>;

  const averageGrade = summary.averageGrade || "-";
  const enrolledModules = modulesData || [];
  const upcomingExams = summary.upcomingExams || []; // <- get from summary

  // Calculate completed and upcoming assignments dynamically
  let totalCompletedAssignments = 0;
  let totalUpcomingAssignments = 0;

  const modulesSummary = enrolledModules.map((mod) => {
    const modAssignments = assignments.filter((a) => a.moduleCode === mod.code);
    const completedAssignments = modAssignments.filter(
      (a) => a.submissionStatus === "submitted"
    ).length;
    const upcomingAssignments = modAssignments.filter(
      (a) => a.submissionStatus !== "submitted"
    ).length;

    totalCompletedAssignments += completedAssignments;
    totalUpcomingAssignments += upcomingAssignments;

    return {
      ...mod,
      completedAssignments,
      upcomingAssignments,
    };
  });

  // Pie chart: completed vs upcoming assignments
  const assignmentsData = [
    { name: "Completed", value: totalCompletedAssignments },
    { name: "Upcoming", value: totalUpcomingAssignments },
  ];
  const COLORS = ["#4CAF50", "#FF5252"];

  // Bar chart: grades per module
  const gradesData = enrolledModules.map((m) => ({
    name: m.title,
    grade: averageGrade !== "-" ? Number(averageGrade) : 0,
  }));

  const generateReport = () => {
  const doc = new jsPDF("p", "pt");
  const pageWidth = doc.internal.pageSize.width;

  // Title
  doc.setFontSize(22);
  doc.setTextColor("#3f51b5");
  doc.text("Student Dashboard Report", pageWidth / 2, 40, { align: "center" });

  // Subtitle / Date
  doc.setFontSize(12);
  doc.setTextColor("#555");
  doc.text(`Generated on: ${new Date().toLocaleString()}`, pageWidth / 2, 60, {
    align: "center",
  });

  // Summary Section
  doc.setFontSize(14);
  doc.setTextColor("#000");
  doc.text("📊 Summary Metrics", 40, 90);

  autoTable(doc, {
    startY: 100,
    head: [["Metric", "Value"]],
    body: [
      ["Enrolled Modules", enrolledModules.length],
      ["Completed Assignments", totalCompletedAssignments],
      ["Upcoming Assignments", totalUpcomingAssignments],
      ["Average Grade", averageGrade],
      ["Upcoming Exams", upcomingExams.length],
    ],
    theme: "grid",
    headStyles: { fillColor: "#3f51b5", textColor: "#fff" },
    alternateRowStyles: { fillColor: "#f3f3f3" },
    styles: { fontSize: 11 },
  });

  // Modules Section
  doc.setFontSize(14);
  doc.setTextColor("#000");
  const modulesTitleY = doc.previousAutoTable
    ? doc.previousAutoTable.finalY + 30
    : 140;
  doc.text("📚 Module-wise Breakdown", 40, modulesTitleY);

  modulesSummary.forEach((mod) => {
    const startY = doc.previousAutoTable
      ? doc.previousAutoTable.finalY + 10
      : modulesTitleY + 20;

    autoTable(doc, {
      startY,
      head: [[`${mod.title} (${mod.code})`, "Value"]],
      body: [
        ["Completed Assignments", mod.completedAssignments],
        ["Upcoming Assignments", mod.upcomingAssignments],
      ],
      theme: "grid",
      headStyles: { fillColor: "#009688", textColor: "#fff" },
      alternateRowStyles: { fillColor: "#e0f2f1" },
      styles: { fontSize: 11 },
    });
  });

  // Exams Section
  if (upcomingExams.length > 0) {
    const examsTitleY = doc.previousAutoTable
      ? doc.previousAutoTable.finalY + 30
      : 100;
    doc.setFontSize(14);
    doc.setTextColor("#000");
    doc.text("📅 Upcoming Exams", 40, examsTitleY);

    const examsTableY = doc.previousAutoTable
      ? doc.previousAutoTable.finalY + 10
      : examsTitleY + 20;

    autoTable(doc, {
      startY: examsTableY,
      head: [["Exam Name", "Date", "Venue"]],
      body: upcomingExams.map((e) => [
        e.name,
        new Date(e.date).toLocaleString(),
        e.venue,
      ]),
      theme: "grid",
      headStyles: { fillColor: "#ff5722", textColor: "#fff" },
      alternateRowStyles: { fillColor: "#ffe0b2" },
      styles: { fontSize: 11 },
    });
  }

  doc.save("Student_Dashboard_Report.pdf");
};


  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 style={{ color: "#3a3a3a" }}>Dashboard Overview</h4>
        <button className="btn btn-primary" onClick={generateReport}>
          <FileText size={18} className="me-2" />
          Generate Report
        </button>
      </div>

      {/* Summary Cards */}
      <div className="row g-4 mb-5">
        <SummaryCard
          title="Enrolled Modules"
          value={enrolledModules.length}
          icon={<Book size={28} color="#6c757d" />}
          color="#f7f8fa"
        />
        <SummaryCard
          title="Completed Assignments"
          value={totalCompletedAssignments}
          icon={<CheckCircle size={28} color="#6c757d" />}
          color="#f7f8fa"
        />
        <SummaryCard
          title="Upcoming Assignments"
          value={totalUpcomingAssignments}
          icon={<Clock size={28} color="#6c757d" />}
          color="#f7f8fa"
        />
        <SummaryCard
          title="Average Grade"
          value={averageGrade}
          icon={<Award size={28} color="#6c757d" />}
          color="#f7f8fa"
        />
      </div>

      {/* Charts */}
      <div className="row g-4">
        <div className="col-md-6">
          <div
            className="card p-3 shadow-sm"
            style={{ borderRadius: "15px", height: "350px" }}
          >
            <h6>Assignments Completion</h6>
            <ResponsiveContainer width="100%" height="90%">
              <PieChart>
                <Pie
                  data={assignmentsData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                >
                  {assignmentsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-md-6">
          <div
            className="card p-3 shadow-sm"
            style={{ borderRadius: "15px", height: "350px" }}
          >
            <h6>Grades by Module</h6>
            <ResponsiveContainer width="100%" height="90%">
              <BarChart data={gradesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="grade" fill="#3f51b5" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Module-wise Breakdown */}
      {modulesSummary.map((mod) => (
        <div
          key={mod._id}
          className="card mt-5 p-3 shadow-sm"
          style={{ borderRadius: "15px" }}
        >
          <h6>
            {mod.title} ({mod.code})
          </h6>
          <p>Completed Assignments: {mod.completedAssignments}</p>
          <p>Upcoming Assignments: {mod.upcomingAssignments}</p>
        </div>
      ))}
    </div>
  );
};

export default Dashboard;
