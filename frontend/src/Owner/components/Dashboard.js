import React, { useEffect, useState } from "react";
import { Pie, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const API_URL = "http://localhost:5005/api/owner";

const Dashboard = ({ token }) => {
  const [stats, setStats] = useState(null);
  const [dateTime, setDateTime] = useState(new Date());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetch(`${API_URL}/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          setStats(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [token]);

  useEffect(() => {
    const interval = setInterval(() => setDateTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
        <div className="text-center">
          <div className="spinner-border text-warning mb-3" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-white">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!stats) return (
    <div className="text-center text-white p-5">
      <i className="fas fa-exclamation-triangle fa-3x mb-3 opacity-50"></i>
      <p>Failed to load dashboard data</p>
    </div>
  );

  // Chart Data
  const incomeExpenseData = {
    labels: ["Income", "Expenses"],
    datasets: [
      {
        label: "Finance Overview",
        data: [stats.totalIncome, stats.totalExpenses],
        backgroundColor: [
          "linear-gradient(45deg, #28a745, #20c997)",
          "linear-gradient(45deg, #dc3545, #fd5e53)"
        ],
        borderWidth: 0,
        hoverOffset: 10,
      },
    ],
  };

  const overviewData = {
    labels: ["Students", "Teachers", "Finance Staff", "Modules"],
    datasets: [
      {
        label: "Institute Overview",
        data: [
          stats.totalStudents,
          stats.totalTeachers,
          stats.totalFinance,
          stats.totalModules,
        ],
        backgroundColor: [
          "rgba(0, 123, 255, 0.8)",
          "rgba(111, 66, 193, 0.8)",
          "rgba(32, 201, 151, 0.8)",
          "rgba(253, 126, 20, 0.8)"
        ],
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  return (
    <div className="container-fluid p-4">
      {/* Welcome Header */}
      <div className="row mb-5">
        <div className="col-12">
          <div className="card border-0 shadow-lg" style={{ borderRadius: '20px' }}>
            <div className="card-body" 
                 style={{ 
                   background: 'linear-gradient(135deg, #ffc107 0%, #fd7e14 100%)',
                   borderRadius: '20px'
                 }}>
              <div className="row align-items-center">
                <div className="col-md-8">
                  <div className="d-flex align-items-center text-dark">
                    <div className="bg-white bg-opacity-20 rounded-circle p-4 me-4">
                      <i className="fas fa-crown fa-3x"></i>
                    </div>
                    <div>
                      <h2 className="fw-bold mb-2">Welcome to Owner Dashboard</h2>
                      <p className="mb-0 fs-5 opacity-90">
                        Comprehensive overview of SMI Institute operations
                      </p>
                    </div>
                  </div>
                </div>
                <div className="col-md-4 text-end">
                  <div className="bg-white bg-opacity-10 rounded-pill px-4 py-3">
                    <div className="text-dark">
                      <i className="fas fa-clock me-2"></i>
                      <span className="fw-semibold">{dateTime.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="row g-4 mb-5">
        <div className="col-lg-3 col-md-6">
          <div className="card border-0 shadow-lg h-100 overflow-hidden" 
               style={{ borderRadius: '20px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <div className="card-body p-4 text-white position-relative">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h3 className="fw-bold mb-1">{stats.totalStudents}</h3>
                  <p className="mb-0 opacity-90">Total Students</p>
                </div>
                <div className="bg-white bg-opacity-20 rounded-circle p-3">
                  <i className="fas fa-user-graduate fa-2x"></i>
                </div>
              </div>
              <div className="position-absolute bottom-0 end-0 opacity-10">
                <i className="fas fa-user-graduate" style={{ fontSize: '8rem' }}></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6">
          <div className="card border-0 shadow-lg h-100 overflow-hidden" 
               style={{ borderRadius: '20px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <div className="card-body p-4 text-white position-relative">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h3 className="fw-bold mb-1">{stats.totalTeachers}</h3>
                  <p className="mb-0 opacity-90">Total Teachers</p>
                </div>
                <div className="bg-white bg-opacity-20 rounded-circle p-3">
                  <i className="fas fa-chalkboard-teacher fa-2x"></i>
                </div>
              </div>
              <div className="position-absolute bottom-0 end-0 opacity-10">
                <i className="fas fa-chalkboard-teacher" style={{ fontSize: '8rem' }}></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6">
          <div className="card border-0 shadow-lg h-100 overflow-hidden" 
               style={{ borderRadius: '20px', background: 'linear-gradient(135deg, #43cea2 0%, #185a9d 100%)' }}>
            <div className="card-body p-4 text-white position-relative">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h3 className="fw-bold mb-1">{stats.totalFinance}</h3>
                  <p className="mb-0 opacity-90">Finance Staff</p>
                </div>
                <div className="bg-white bg-opacity-20 rounded-circle p-3">
                  <i className="fas fa-calculator fa-2x"></i>
                </div>
              </div>
              <div className="position-absolute bottom-0 end-0 opacity-10">
                <i className="fas fa-calculator" style={{ fontSize: '8rem' }}></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6">
          <div className="card border-0 shadow-lg h-100 overflow-hidden" 
               style={{ borderRadius: '20px', background: 'linear-gradient(135deg, #fd746c 0%, #ff9068 100%)' }}>
            <div className="card-body p-4 text-white position-relative">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h3 className="fw-bold mb-1">{stats.totalModules}</h3>
                  <p className="mb-0 opacity-90">Total Modules</p>
                </div>
                <div className="bg-white bg-opacity-20 rounded-circle p-3">
                  <i className="fas fa-book fa-2x"></i>
                </div>
              </div>
              <div className="position-absolute bottom-0 end-0 opacity-10">
                <i className="fas fa-book" style={{ fontSize: '8rem' }}></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Financial Overview Cards */}
      <div className="row g-4 mb-5">
        <div className="col-md-6">
          <div className="card border-0 shadow-lg h-100" style={{ borderRadius: '20px' }}>
            <div className="card-body p-4" 
                 style={{ 
                   background: 'linear-gradient(135deg, #2ecc71 0%, #27ae60 100%)',
                   borderRadius: '20px',
                   color: 'white'
                 }}>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <h2 className="fw-bold mb-1">Rs. {stats.totalIncome.toLocaleString()}</h2>
                  <p className="mb-0 fs-5 opacity-90">Total Revenue Generated</p>
                </div>
                <div className="bg-white bg-opacity-20 rounded-circle p-4">
                  <i className="fas fa-arrow-trend-up fa-3x"></i>
                </div>
              </div>
              <div className="mt-3 d-flex align-items-center">
                <div className="bg-white bg-opacity-20 rounded-pill px-3 py-1">
                  <i className="fas fa-chart-line me-2"></i>
                  <span className="fw-semibold">Income Stream</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card border-0 shadow-lg h-100" style={{ borderRadius: '20px' }}>
            <div className="card-body p-4" 
                 style={{ 
                   background: 'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)',
                   borderRadius: '20px',
                   color: 'white'
                 }}>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <h2 className="fw-bold mb-1">Rs. {stats.totalExpenses.toLocaleString()}</h2>
                  <p className="mb-0 fs-5 opacity-90">Total Operating Costs</p>
                </div>
                <div className="bg-white bg-opacity-20 rounded-circle p-4">
                  <i className="fas fa-arrow-trend-down fa-3x"></i>
                </div>
              </div>
              <div className="mt-3 d-flex align-items-center">
                <div className="bg-white bg-opacity-20 rounded-pill px-3 py-1">
                  <i className="fas fa-chart-line-down me-2"></i>
                  <span className="fw-semibold">Expense Tracking</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Net Profit Card */}
      <div className="row mb-5">
        <div className="col-12">
          <div className="card border-0 shadow-lg" style={{ borderRadius: '20px' }}>
            <div className="card-body p-5" 
                 style={{ 
                   background: stats.totalIncome - stats.totalExpenses >= 0 
                     ? 'linear-gradient(135deg, #3498db 0%, #2980b9 100%)' 
                     : 'linear-gradient(135deg, #e67e22 0%, #d35400 100%)',
                   borderRadius: '20px',
                   color: 'white'
                 }}>
              <div className="text-center">
                <div className="bg-white bg-opacity-20 rounded-circle p-4 d-inline-block mb-3">
                  <i className={`fas ${stats.totalIncome - stats.totalExpenses >= 0 ? 'fa-trophy' : 'fa-exclamation-triangle'} fa-4x`}></i>
                </div>
                <h1 className="fw-bold mb-2">
                  Rs. {Math.abs(stats.totalIncome - stats.totalExpenses).toLocaleString()}
                </h1>
                <h3 className="mb-0 opacity-90">
                  {stats.totalIncome - stats.totalExpenses >= 0 ? 'Net Profit' : 'Net Loss'}
                </h3>
                <p className="mt-2 opacity-75">
                  {stats.totalIncome - stats.totalExpenses >= 0 
                    ? 'Institute is performing excellently!' 
                    : 'Consider reviewing expenses and revenue strategies.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card border-0 shadow-lg h-100" style={{ borderRadius: '20px' }}>
            <div className="card-header border-0 bg-transparent pt-4">
              <h5 className="fw-bold text-dark mb-0">
                <i className="fas fa-chart-pie me-2 text-primary"></i>
                Financial Breakdown
              </h5>
            </div>
            <div className="card-body">
              <div style={{ height: "300px", position: "relative" }}>
                <Pie 
                  data={incomeExpenseData} 
                  options={{ 
                    responsive: true, 
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'bottom',
                        labels: {
                          padding: 20,
                          usePointStyle: true,
                        }
                      }
                    }
                  }} 
                />
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card border-0 shadow-lg h-100" style={{ borderRadius: '20px' }}>
            <div className="card-header border-0 bg-transparent pt-4">
              <h5 className="fw-bold text-dark mb-0">
                <i className="fas fa-chart-bar me-2 text-success"></i>
                Institute Overview
              </h5>
            </div>
            <div className="card-body">
              <div style={{ height: "300px", position: "relative" }}>
                <Bar 
                  data={overviewData} 
                  options={{ 
                    responsive: true, 
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        display: false
                      }
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        grid: {
                          color: 'rgba(0,0,0,0.1)'
                        }
                      },
                      x: {
                        grid: {
                          display: false
                        }
                      }
                    }
                  }} 
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
