import React, { useEffect, useState } from "react";
import { Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import {
  FaUserGraduate,
  FaChalkboardTeacher,
  FaMoneyCheckAlt,
  FaBook,
  FaFileDownload,
} from "react-icons/fa";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

/**
 * @typedef {'students' | 'teachers' | 'finance' | 'modules'} ReportType
 */

const AdminDashboard = ({ token }) => {
  const API = "http://localhost:5005/api/admin-summary"; // Summary API base
  const REPORT_API = "http://localhost:5005/api/admin/report"; // Report API base

  const [summary, setSummary] = useState({});
  const [studentChart, setStudentChart] = useState({});
  const [moduleChart, setModuleChart] = useState({});
  const [monthlyEnrollment, setMonthlyEnrollment] = useState({});
  const [financeReport, setFinanceReport] = useState({});

  const fetchData = async (endpoint, setter) => {
    if (!token) return;
    try {
      const res = await fetch(`${API}${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setter(data);
    } catch (err) {
      console.error(err);
    }
  };

  /**
   * Download a report
   * @param {ReportType} type
   */
  const downloadReport = async (type) => {
    if (!token) return;
    try {
      // Map frontend report type to backend route
      const endpointMap = {
        students: "students",
        teachers: "teachers",
        finance: "finance",
        modules: "modules",
      };

      const res = await fetch(`${REPORT_API}/${endpointMap[type]}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Failed to download report");

      const blob = await res.blob();
      const fileName = `${type}-report.pdf`;

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Error downloading report:", err);
      alert(`Failed to download ${type} report`);
    }
  };

  useEffect(() => {
    if (token) {
      fetchData("/summary", setSummary);
      fetchData("/charts/student-approvals", setStudentChart);
      fetchData("/charts/module-department", setModuleChart);
      fetchData("/reports/monthly-enrollment", setMonthlyEnrollment);
      fetchData("/reports/finance-overview", setFinanceReport);
    }
  }, [token]);

  const studentChartData = {
    labels: Object.keys(studentChart),
    datasets: [
      {
        label: "Approved Students",
        data: Object.values(studentChart),
        backgroundColor: "rgba(75, 192, 192, 0.7)",
        borderRadius: 5,
      },
    ],
  };

  const moduleChartData = {
    labels: Object.keys(moduleChart),
    datasets: [
      {
        label: "Modules per Department",
        data: Object.values(moduleChart),
        backgroundColor: [
          "#FF6384",
          "#36A2EB",
          "#FFCE56",
          "#4BC0C0",
          "#9966FF",
          "#FF9F40",
        ],
      },
    ],
  };

  const monthlyEnrollmentData = {
    labels: Object.keys(monthlyEnrollment),
    datasets: [
      {
        label: "Approved Students",
        data: Object.keys(monthlyEnrollment).map(
          (month) => monthlyEnrollment[month].approved
        ),
        backgroundColor: "rgba(54, 162, 235, 0.7)",
      },
      {
        label: "Pending Students",
        data: Object.keys(monthlyEnrollment).map(
          (month) => monthlyEnrollment[month].pending
        ),
        backgroundColor: "rgba(255, 206, 86, 0.7)",
      },
    ],
  };

  return (
    <div
      className="container-fluid py-4"
      style={{ background: "#f8f9fa", minHeight: "100vh" }}
    >
      <h2 className="mb-5 text-center fw-bold" style={{ letterSpacing: "1px", color: "#222" }}>
        Admin Dashboard
      </h2>

      {/* Summary Cards */}
      <div className="row g-4 mb-5">
        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100 text-center" style={{ borderRadius: "18px", background: "rgba(255,255,255,0.95)", backdropFilter: "blur(6px)" }}>
            <div className="card-body">
              <FaUserGraduate size={40} color="#36A2EB" className="mb-2" />
              <h5 className="fw-bold mb-2 text-primary">Total Students</h5>
              <p className="fs-3 fw-bold text-dark mb-1">{summary.totalStudents}</p>
              <small className="text-muted">Approved: {summary.approvedStudents} | Pending: {summary.pendingStudents}</small>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100 text-center" style={{ borderRadius: "18px", background: "rgba(255,255,255,0.95)", backdropFilter: "blur(6px)" }}>
            <div className="card-body">
              <FaChalkboardTeacher size={40} color="#FF6384" className="mb-2" />
              <h5 className="fw-bold mb-2 text-danger">Total Teachers</h5>
              <p className="fs-3 fw-bold text-dark mb-1">{summary.totalTeachers}</p>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100 text-center" style={{ borderRadius: "18px", background: "rgba(255,255,255,0.95)", backdropFilter: "blur(6px)" }}>
            <div className="card-body">
              <FaMoneyCheckAlt size={40} color="#FFCE56" className="mb-2" />
              <h5 className="fw-bold mb-2 text-warning">Finance Officers</h5>
              <p className="fs-3 fw-bold text-dark mb-1">{summary.totalFinance}</p>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100 text-center" style={{ borderRadius: "18px", background: "rgba(255,255,255,0.95)", backdropFilter: "blur(6px)" }}>
            <div className="card-body">
              <FaBook size={40} color="#4BC0C0" className="mb-2" />
              <h5 className="fw-bold mb-2 text-info">Total Modules</h5>
              <p className="fs-3 fw-bold text-dark mb-1">{summary.totalModules}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm h-100" style={{ borderRadius: "18px", background: "rgba(255,255,255,0.95)", backdropFilter: "blur(6px)" }}>
            <div className="card-body">
              <h5 className="fw-bold mb-3 text-primary">Student Approvals Over Time</h5>
              <Bar data={studentChartData} options={{ responsive: true, plugins: { legend: { position: "top" } } }} />
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card border-0 shadow-sm h-100" style={{ borderRadius: "18px", background: "rgba(255,255,255,0.95)", backdropFilter: "blur(6px)" }}>
            <div className="card-body">
              <h5 className="fw-bold mb-3 text-info">Modules per Department</h5>
              <Pie data={moduleChartData} options={{ responsive: true, plugins: { legend: { position: "right" } } }} />
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Enrollment */}
      <div className="row g-4 mt-3">
        <div className="col-lg-12">
          <div className="card border-0 shadow-sm h-100" style={{ borderRadius: "18px", background: "rgba(255,255,255,0.95)", backdropFilter: "blur(6px)" }}>
            <div className="card-body">
              <h5 className="fw-bold mb-3 text-success">Monthly Enrollment Report</h5>
              <Bar data={monthlyEnrollmentData} options={{ responsive: true, plugins: { legend: { position: "top" } } }} />
            </div>
          </div>
        </div>
      </div>

      {/* Finance Overview */}
      <div className="row g-4 mt-3">
        <div className="col-lg-12">
          <div className="card border-0 shadow-sm h-100 text-center" style={{ borderRadius: "18px", background: "rgba(255,255,255,0.95)", backdropFilter: "blur(6px)" }}>
            <div className="card-body">
              <h5 className="fw-bold mb-3 text-warning">Finance Overview</h5>
              <p className="fs-5 text-dark">Total Finance Officers: <strong>{financeReport.totalFinanceOfficers}</strong></p>
              <p className="fs-5 text-dark">Total Module Value: <strong>${financeReport.totalModuleValue}</strong></p>
            </div>
          </div>
        </div>
      </div>

      {/* Download Reports Section */}
      <div className="row g-4 mt-5">
        <div className="col-lg-12">
          <div className="card border-0 shadow-sm h-100 text-center" style={{ borderRadius: "18px", background: "linear-gradient(135deg,#e3f2fd,#ffffff)", backdropFilter: "blur(6px)" }}>
            <div className="card-body">
              <h4 className="fw-bold mb-4 text-dark">📑 Download Reports</h4>
              <div className="d-flex flex-wrap justify-content-center gap-3">
                {["students", "teachers", "finance", "modules"].map((type) => (
                  <button
                    key={type}
                    className={`btn btn-${type === "students" ? "primary" : type === "teachers" ? "danger" : type === "finance" ? "warning" : "info"} d-flex align-items-center gap-2`}
                    onClick={() => downloadReport(type)}
                  >
                    <FaFileDownload /> {type.charAt(0).toUpperCase() + type.slice(1)} Report
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
