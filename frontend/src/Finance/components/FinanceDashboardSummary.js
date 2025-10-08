import React, { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Row, Col, Card, Alert } from "react-bootstrap";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const API_URL = "http://localhost:5005/api/payments";
const EXPENSES_URL = "http://localhost:5005/api/expenses";
const COLORS = ["#007bff", "#28a745", "#dc3545"];

const FinanceDashboardSummary = () => {
  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({
    submitted: 0,
    approved: 0,
    rejected: 0,
    income: 0,
    expense: 0,
  });
  const [monthlyData, setMonthlyData] = useState([]);

  // Load token & decode
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (!storedToken) {
      setError("You are not logged in.");
      return;
    }
    setToken(storedToken);

    try {
      const decoded = jwtDecode(storedToken);
      setUser(decoded);
    } catch (err) {
      console.error("Invalid token", err);
      setError("Invalid session. Please log in again.");
    }
  }, []);

  // Fetch payments & expenses
  const fetchStats = async () => {
    if (!token) return;

    try {
      // --- Fetch Payments ---
      const res = await fetch(`${API_URL}/finance/all-payments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`Payments server error: ${res.status} ${txt || ''}`.trim());
      }
      const data = await res.json();
      const studentsArray = Array.isArray(data.students) ? data.students : [];

      let submitted = 0,
        approved = 0,
        rejected = 0,
        income = 0;

      const monthlyMap = {}; // { "2025-09": { income: 0, expense: 0 } }

      studentsArray.forEach((s) => {
        (s.payments || []).forEach((p) => {
          if (p.status === "submitted") submitted++;
          if (p.status === "approved") {
            approved++;
            income += p.amount;
          }
          if (p.status === "rejected") {
            rejected++;
          }

          // Monthly aggregation for income
          if (p.createdAt) {
            const date = new Date(p.createdAt);
            const key = `${date.getFullYear()}-${String(
              date.getMonth() + 1
            ).padStart(2, "0")}`;
            if (!monthlyMap[key]) monthlyMap[key] = { income: 0, expense: 0 };
            if (p.status === "approved") monthlyMap[key].income += p.amount;
          }
        });
      });

      // --- Fetch Expenses ---
      const resExp = await fetch(`${EXPENSES_URL}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!resExp.ok) {
        const txt = await resExp.text();
        throw new Error(`Expenses server error: ${resExp.status} ${txt || ''}`.trim());
      }
      const expensesData = await resExp.json();

      let expense = 0;
      (expensesData || []).forEach((exp) => {
        expense += exp.amount;
        if (exp.date) {
          const date = new Date(exp.date);
          const key = `${date.getFullYear()}-${String(
            date.getMonth() + 1
          ).padStart(2, "0")}`;
          if (!monthlyMap[key]) monthlyMap[key] = { income: 0, expense: 0 };
          monthlyMap[key].expense += exp.amount;
        }
      });

      setStats({ submitted, approved, rejected, income, expense });
      setMonthlyData(
        Object.entries(monthlyMap).map(([month, values]) => ({
          month,
          ...values,
        }))
      );
      setError("");
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to fetch stats");
      toast.error("Failed to fetch dashboard data");
    }
  };

  useEffect(() => {
    if (token) fetchStats();
  }, [token]);

  const pieData = [
    { name: "Submitted", value: stats.submitted },
    { name: "Approved", value: stats.approved },
    { name: "Rejected", value: stats.rejected },
  ];

  return (
    <div className="min-vh-100" style={{ background: '#f8f9fa' }}>
      <ToastContainer />
      
      {/* Header Section */}
      <div className="container-fluid py-4">
        <div className="row">
          <div className="col-12">
            <div className="card border-0 shadow-sm" style={{ borderRadius: '15px' }}>
              <div className="card-body p-4" 
                   style={{ 
                     background: 'rgba(255, 255, 255, 0.95)',
                     borderRadius: '15px'
                   }}>
                <div className="d-flex align-items-center">
                  <div className="bg-dark bg-opacity-10 rounded-3 p-3 me-3">
                    <i className="fas fa-chart-line fa-2x text-dark"></i>
                  </div>
                  <div>
                    <h3 className="fw-bold mb-1 text-dark">Finance Dashboard Summary</h3>
                    <p className="mb-0 text-muted">
                      Comprehensive financial overview and analytics
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-fluid px-4 pb-4">
        {error && (
          <div className="alert alert-danger rounded-3 text-center mb-4" role="alert">
            <i className="fas fa-exclamation-triangle me-2"></i>
            {error}
          </div>
        )}

        {/* Statistics Cards Row */}
        <div className="row g-4 mb-5">
          <div className="col-lg-2 col-md-4 col-sm-6">
            <div className="card border-0 shadow-sm h-100" 
                 style={{ borderRadius: '15px', background: 'rgba(255, 255, 255, 0.95)' }}>
              <div className="card-body p-4">
                <div className="text-center">
                  <div className="bg-primary bg-opacity-10 rounded-3 p-3 d-inline-block mb-3">
                    <i className="fas fa-clock fa-2x text-primary"></i>
                  </div>
                  <h3 className="fw-bold mb-1 text-dark">{stats.submitted}</h3>
                  <p className="mb-0 text-muted small">Submitted</p>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-2 col-md-4 col-sm-6">
            <div className="card border-0 shadow-sm h-100" 
                 style={{ borderRadius: '15px', background: 'rgba(255, 255, 255, 0.95)' }}>
              <div className="card-body p-4">
                <div className="text-center">
                  <div className="bg-success bg-opacity-10 rounded-3 p-3 d-inline-block mb-3">
                    <i className="fas fa-check-circle fa-2x text-success"></i>
                  </div>
                  <h3 className="fw-bold mb-1 text-dark">{stats.approved}</h3>
                  <p className="mb-0 text-muted small">Approved</p>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-2 col-md-4 col-sm-6">
            <div className="card border-0 shadow-sm h-100" 
                 style={{ borderRadius: '15px', background: 'rgba(255, 255, 255, 0.95)' }}>
              <div className="card-body p-4">
                <div className="text-center">
                  <div className="bg-danger bg-opacity-10 rounded-3 p-3 d-inline-block mb-3">
                    <i className="fas fa-times-circle fa-2x text-danger"></i>
                  </div>
                  <h3 className="fw-bold mb-1 text-dark">{stats.rejected}</h3>
                  <p className="mb-0 text-muted small">Rejected</p>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-3 col-md-6">
            <div className="card border-0 shadow-sm h-100" 
                 style={{ borderRadius: '15px', background: 'rgba(255, 255, 255, 0.95)', border: '1px solid rgba(40, 167, 69, 0.2)' }}>
              <div className="card-body p-4">
                <div className="text-center">
                  <div className="bg-success bg-opacity-10 rounded-3 p-3 d-inline-block mb-3">
                    <i className="fas fa-arrow-trend-up fa-2x text-success"></i>
                  </div>
                  <h3 className="fw-bold mb-1 text-success">Rs. {stats.income.toLocaleString()}</h3>
                  <p className="mb-0 text-muted">Total Income</p>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-3 col-md-6">
            <div className="card border-0 shadow-sm h-100" 
                 style={{ borderRadius: '15px', background: 'rgba(255, 255, 255, 0.95)', border: '1px solid rgba(220, 53, 69, 0.2)' }}>
              <div className="card-body p-4">
                <div className="text-center">
                  <div className="bg-danger bg-opacity-10 rounded-3 p-3 d-inline-block mb-3">
                    <i className="fas fa-arrow-trend-down fa-2x text-danger"></i>
                  </div>
                  <h3 className="fw-bold mb-1 text-danger">Rs. {stats.expense.toLocaleString()}</h3>
                  <p className="mb-0 text-muted">Total Expenses</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Net Profit/Loss Summary */}
        <div className="row mb-5">
          <div className="col-12">
            <div className="card border-0 shadow-sm" 
                 style={{ 
                   borderRadius: '15px',
                   background: 'rgba(255, 255, 255, 0.95)',
                   border: stats.income - stats.expense >= 0 
                     ? '2px solid rgba(40, 167, 69, 0.3)' 
                     : '2px solid rgba(220, 53, 69, 0.3)'
                 }}>
              <div className="card-body p-5 text-center">
                <div className={`bg-${stats.income - stats.expense >= 0 ? 'success' : 'danger'} bg-opacity-10 rounded-3 p-4 d-inline-block mb-4`}>
                  <i className={`fas ${stats.income - stats.expense >= 0 ? 'fa-trophy' : 'fa-exclamation-triangle'} fa-4x text-${stats.income - stats.expense >= 0 ? 'success' : 'danger'}`}></i>
                </div>
                <h1 className="fw-bold mb-2 text-dark">
                  Rs. {Math.abs(stats.income - stats.expense).toLocaleString()}
                </h1>
                <h3 className={`mb-3 text-${stats.income - stats.expense >= 0 ? 'success' : 'danger'}`}>
                  {stats.income - stats.expense >= 0 ? 'Net Profit' : 'Net Loss'}
                </h3>
                <p className="mb-0 text-muted fs-6">
                  {stats.income - stats.expense >= 0 
                    ? 'Financial performance is excellent!' 
                    : 'Consider reviewing expenses and revenue strategies.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="row g-4">
          {/* Pie Chart */}
          <div className="col-lg-6">
            <div className="card border-0 shadow-sm h-100" style={{ borderRadius: '15px', background: 'rgba(255, 255, 255, 0.95)' }}>
              <div className="card-header border-0 bg-transparent pt-4">
                <h5 className="fw-bold text-dark mb-0">
                  <i className="fas fa-chart-pie me-2 text-muted"></i>
                  Payment Status Overview
                </h5>
              </div>
              <div className="card-body">
                <ResponsiveContainer width="100%" height={350}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={120}
                      label={({ name, value }) => `${name}: ${value}`}
                      labelLine={false}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'rgba(255,255,255,0.95)',
                        border: '1px solid rgba(0,0,0,0.1)',
                        borderRadius: '8px',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
                      }}
                    />
                    <Legend 
                      wrapperStyle={{
                        paddingTop: '20px'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Bar Chart */}
          <div className="col-lg-6">
            <div className="card border-0 shadow-sm h-100" style={{ borderRadius: '15px', background: 'rgba(255, 255, 255, 0.95)' }}>
              <div className="card-header border-0 bg-transparent pt-4">
                <h5 className="fw-bold text-dark mb-0">
                  <i className="fas fa-chart-bar me-2 text-muted"></i>
                  Monthly Income vs Expenses
                </h5>
              </div>
              <div className="card-body">
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={monthlyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
                    <XAxis 
                      dataKey="month" 
                      tick={{ fontSize: 12 }}
                      stroke="#666"
                    />
                    <YAxis 
                      tick={{ fontSize: 12 }}
                      stroke="#666"
                    />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'rgba(255,255,255,0.95)',
                        border: '1px solid rgba(0,0,0,0.1)',
                        borderRadius: '8px',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
                      }}
                      formatter={(value) => [`Rs. ${value.toLocaleString()}`, '']}
                    />
                    <Legend />
                    <Bar 
                      dataKey="income" 
                      fill="#28a745" 
                      name="Income" 
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar 
                      dataKey="expense" 
                      fill="#dc3545" 
                      name="Expense" 
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="row mt-5">
          <div className="col-12">
            <div className="card border-0 shadow-sm" style={{ borderRadius: '15px', background: 'rgba(255, 255, 255, 0.95)' }}>
              <div className="card-body p-4">
                <h5 className="fw-bold text-dark mb-4">
                  <i className="fas fa-bolt me-2 text-warning"></i>
                  Quick Actions
                </h5>
                <div className="d-flex flex-wrap gap-3">
                  <button className="btn btn-outline-primary rounded-3 px-4 py-2">
                    <i className="fas fa-eye me-2"></i>
                    View All Payments
                  </button>
                  <button className="btn btn-outline-success rounded-3 px-4 py-2">
                    <i className="fas fa-plus me-2"></i>
                    Add Expense
                  </button>
                  <button className="btn btn-outline-info rounded-3 px-4 py-2">
                    <i className="fas fa-download me-2"></i>
                    Export Report
                  </button>
                  <button className="btn btn-outline-warning rounded-3 px-4 py-2">
                    <i className="fas fa-chart-line me-2"></i>
                    Analytics
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinanceDashboardSummary;
