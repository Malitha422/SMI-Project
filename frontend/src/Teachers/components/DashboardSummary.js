import React, { useEffect, useState } from "react";
import axios from "axios";
import {jwtDecode} from "jwt-decode";
import { Book, ClipboardCheck, Calendar, Award } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import "bootstrap/dist/css/bootstrap.min.css";

const TEACHER_API = "http://localhost:5005/api/teacher";

const COLORS = ["#4CAF50", "#FF5252"];

const TeacherDashboard = () => {
  const [teacherId, setTeacherId] = useState(null);
  const [summary, setSummary] = useState(null);
  const [modules, setModules] = useState([]);

  const token = localStorage.getItem("token");

  // Decode teacher ID from JWT
  useEffect(() => {
    if (!token) return;
    try {
      const decoded = jwtDecode(token);
      setTeacherId(decoded.id || decoded.generatedId);
    } catch (err) {
      console.error("Invalid token", err);
    }
  }, [token]);

  // Fetch teacher summary
  useEffect(() => {
  if (!token || !teacherId) return;

  const fetchSummary = async () => {
    try {
      const res = await axios.get(`${TEACHER_API}/summary`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setModules(res.data.enrolledModules || []); // now modules is an array
      setSummary({
        upcomingSchedules: res.data.upcomingSchedules,
        totalAssignments: res.data.totalAssignments,
        upcomingExams: res.data.upcomingExams,
        averageGradesPerStudent: res.data.averageGradesPerStudent,
      });
    } catch (err) {
      console.error("Error fetching summary", err);
    }
  };

  fetchSummary();
}, [token, teacherId]);


  if (!summary) return <p className="text-center mt-5">Loading dashboard...</p>;

  const pieData = [
    { name: "Assignments", value: summary.totalAssignments || 0 },
    { name: "Upcoming Schedules", value: summary.upcomingSchedules || 0 },
  ];

  return (
    <div className="container my-5">
      <h2 className="mb-4 text-center" style={{ color: "#3f51b5" }}>
        Teacher Dashboard
      </h2>

      {/* Summary Cards */}
      <div className="row g-4 mb-5">
        <div className="col-md-3">
          <div className="card shadow-sm border-0 rounded-3 p-4 text-center bg-primary text-white">
            <Book size={28} />
            <h5 className="mt-2">Enrolled Modules</h5>
            <h2>{modules.length}</h2>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card shadow-sm border-0 rounded-3 p-4 text-center bg-success text-white">
            <ClipboardCheck size={28} />
            <h5 className="mt-2">Total Assignments</h5>
            <h2>{summary.totalAssignments}</h2>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card shadow-sm border-0 rounded-3 p-4 text-center bg-warning text-dark">
            <Calendar size={28} />
            <h5 className="mt-2">Upcoming Schedules</h5>
            <h2>{summary.upcomingSchedules}</h2>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card shadow-sm border-0 rounded-3 p-4 text-center bg-info text-white">
            <Award size={28} />
            <h5 className="mt-2">Upcoming Exams</h5>
            <h2>{summary.upcomingExams}</h2>
          </div>
        </div>
      </div>

      {/* Pie Chart */}
      <div className="card p-3 shadow-sm mb-5" style={{ borderRadius: "15px" }}>
        <h5 className="mb-3">Assignments vs Schedules</h5>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={pieData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={80}
              label
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Modules List */}
      <div className="row g-4">
        {modules.map((mod) => (
          <div key={mod._id} className="col-md-4">
            <div className="card shadow-sm border-0 rounded-3 p-3 h-100">
              <h5 className="text-primary">{mod.title}</h5>
              <p className="mb-1">Code: {mod.code}</p>
              <p className="mb-1">Assignments: {mod.assignments?.length || 0}</p>
              <p className="mb-1">Schedules: {mod.schedules?.length || 0}</p>
            </div>
          </div>
        ))}
        {modules.length === 0 && (
          <p className="text-center text-muted">No enrolled modules</p>
        )}
      </div>
    </div>
  );
};

export default TeacherDashboard;
