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
          <div className="spinner-border text-primary mb-3" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-dark">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!stats) return (
    <div className="text-center text-dark p-5">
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
          "#28a745",
          "#dc3545"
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
      {/* Date Time Header */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card border-0 shadow-sm" style={{ borderRadius: '15px', background: 'rgba(255, 255, 255, 0.95)' }}>
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h2 className="fw-bold text-dark mb-1">Owner Dashboard</h2>
                  <p className="text-muted mb-0">
                    <i className="fas fa-crown me-2 text-warning"></i>
                    Comprehensive institute management overview
                  </p>
                </div>
                <div className="text-end">
                  <div className="bg-primary bg-opacity-10 rounded-3 p-3">
                    <h4 className="fw-bold text-primary mb-1">
                      {dateTime.toLocaleDateString()}
                    </h4>
                    <p className="text-muted mb-0 small">
                      {dateTime.toLocaleTimeString()}
                    </p>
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
          <div className="card border-0 shadow-sm h-100" 
               style={{ borderRadius: '15px', background: 'rgba(255, 255, 255, 0.95)', border: '1px solid rgba(0, 123, 255, 0.2)' }}>
            <div className="card-body p-4 text-center">
              <div className="bg-primary bg-opacity-10 rounded-3 p-3 d-inline-block mb-3">
                <i className="fas fa-graduation-cap fa-2x text-primary"></i>
              </div>
              <h3 className="fw-bold text-dark mb-1">{stats.totalStudents}</h3>
              <p className="text-muted mb-0">Total Students</p>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6">
          <div className="card border-0 shadow-sm h-100" 
               style={{ borderRadius: '15px', background: 'rgba(255, 255, 255, 0.95)', border: '1px solid rgba(111, 66, 193, 0.2)' }}>
            <div className="card-body p-4 text-center">
              <div className="bg-secondary bg-opacity-10 rounded-3 p-3 d-inline-block mb-3">
                <i className="fas fa-chalkboard-teacher fa-2x text-secondary"></i>
              </div>
              <h3 className="fw-bold text-dark mb-1">{stats.totalTeachers}</h3>
              <p className="text-muted mb-0">Teachers</p>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6">
          <div className="card border-0 shadow-sm h-100" 
               style={{ borderRadius: '15px', background: 'rgba(255, 255, 255, 0.95)', border: '1px solid rgba(32, 201, 151, 0.2)' }}>
            <div className="card-body p-4 text-center">
              <div className="bg-info bg-opacity-10 rounded-3 p-3 d-inline-block mb-3">
                <i className="fas fa-wallet fa-2x text-info"></i>
              </div>
              <h3 className="fw-bold text-dark mb-1">{stats.totalFinance}</h3>
              <p className="text-muted mb-0">Finance Staff</p>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6">
          <div className="card border-0 shadow-sm h-100" 
               style={{ borderRadius: '15px', background: 'rgba(255, 255, 255, 0.95)', border: '1px solid rgba(253, 126, 20, 0.2)' }}>
            <div className="card-body p-4 text-center">
              <div className="bg-warning bg-opacity-10 rounded-3 p-3 d-inline-block mb-3">
                <i className="fas fa-book fa-2x text-warning"></i>
              </div>
              <h3 className="fw-bold text-dark mb-1">{stats.totalModules}</h3>
              <p className="text-muted mb-0">Modules</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="row g-4 mb-5">
        {/* Pie Chart */}
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm h-100" style={{ borderRadius: '15px', background: 'rgba(255, 255, 255, 0.95)' }}>
            <div className="card-header bg-transparent border-0 pt-4">
              <h5 className="fw-bold text-dark mb-0">
                <i className="fas fa-chart-pie me-2 text-success"></i>
                Financial Overview
              </h5>
            </div>
            <div className="card-body">
              <Pie
                data={incomeExpenseData}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      position: "bottom",
                      labels: {
                        padding: 20,
                        font: {
                          size: 14
                        }
                      }
                    },
                    tooltip: {
                      backgroundColor: 'rgba(255,255,255,0.95)',
                      titleColor: '#333',
                      bodyColor: '#666',
                      borderColor: 'rgba(0,0,0,0.1)',
                      borderWidth: 1,
                      cornerRadius: 8,
                      callbacks: {
                        label: function(context) {
                          return context.label + ': Rs. ' + context.raw.toLocaleString();
                        }
                      }
                    }
                  }
                }}
              />
            </div>
          </div>
        </div>

        {/* Bar Chart */}
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm h-100" style={{ borderRadius: '15px', background: 'rgba(255, 255, 255, 0.95)' }}>
            <div className="card-header bg-transparent border-0 pt-4">
              <h5 className="fw-bold text-dark mb-0">
                <i className="fas fa-chart-bar me-2 text-primary"></i>
                Institute Statistics
              </h5>
            </div>
            <div className="card-body">
              <Bar
                data={overviewData}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      display: false
                    },
                    tooltip: {
                      backgroundColor: 'rgba(255,255,255,0.95)',
                      titleColor: '#333',
                      bodyColor: '#666',
                      borderColor: 'rgba(0,0,0,0.1)',
                      borderWidth: 1,
                      cornerRadius: 8
                    }
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      grid: {
                        color: 'rgba(0,0,0,0.1)'
                      },
                      ticks: {
                        color: '#666'
                      }
                    },
                    x: {
                      grid: {
                        display: false
                      },
                      ticks: {
                        color: '#666'
                      }
                    }
                  }
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="row g-4">
        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100" 
               style={{ 
                 borderRadius: '15px', 
                 background: 'rgba(255, 255, 255, 0.95)',
                 border: '2px solid rgba(40, 167, 69, 0.2)'
               }}>
            <div className="card-body p-4 text-center">
              <div className="bg-success bg-opacity-10 rounded-3 p-4 d-inline-block mb-3">
                <i className="fas fa-arrow-trend-up fa-3x text-success"></i>
              </div>
              <h2 className="fw-bold text-success mb-2">Rs. {stats.totalIncome.toLocaleString()}</h2>
              <h5 className="text-dark mb-3">Total Income</h5>
              <p className="text-muted mb-0">Revenue generated from all sources</p>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100" 
               style={{ 
                 borderRadius: '15px', 
                 background: 'rgba(255, 255, 255, 0.95)',
                 border: '2px solid rgba(220, 53, 69, 0.2)'
               }}>
            <div className="card-body p-4 text-center">
              <div className="bg-danger bg-opacity-10 rounded-3 p-4 d-inline-block mb-3">
                <i className="fas fa-arrow-trend-down fa-3x text-danger"></i>
              </div>
              <h2 className="fw-bold text-danger mb-2">Rs. {stats.totalExpenses.toLocaleString()}</h2>
              <h5 className="text-dark mb-3">Total Expenses</h5>
              <p className="text-muted mb-0">Operating costs and expenditures</p>
            </div>
          </div>
        </div>
      </div>

      {/* Net Profit Section */}
      <div className="row mt-4">
        <div className="col-12">
          <div className="card border-0 shadow-sm" 
               style={{ 
                 borderRadius: '15px',
                 background: 'rgba(255, 255, 255, 0.95)',
                 border: stats.totalIncome - stats.totalExpenses >= 0 
                   ? '2px solid rgba(40, 167, 69, 0.3)' 
                   : '2px solid rgba(220, 53, 69, 0.3)'
               }}>
            <div className="card-body p-5 text-center">
              <div className={`bg-${stats.totalIncome - stats.totalExpenses >= 0 ? 'success' : 'danger'} bg-opacity-10 rounded-3 p-4 d-inline-block mb-4`}>
                <i className={`fas ${stats.totalIncome - stats.totalExpenses >= 0 ? 'fa-trophy' : 'fa-exclamation-triangle'} fa-4x text-${stats.totalIncome - stats.totalExpenses >= 0 ? 'success' : 'danger'}`}></i>
              </div>
              <h1 className="fw-bold mb-2 text-dark">
                Rs. {Math.abs(stats.totalIncome - stats.totalExpenses).toLocaleString()}
              </h1>
              <h3 className={`mb-3 text-${stats.totalIncome - stats.totalExpenses >= 0 ? 'success' : 'danger'}`}>
                {stats.totalIncome - stats.totalExpenses >= 0 ? 'Net Profit' : 'Net Loss'}
              </h3>
              <p className="mb-0 text-muted fs-6">
                {stats.totalIncome - stats.totalExpenses >= 0 
                  ? 'Institute is performing excellently!' 
                  : 'Consider reviewing financial strategies.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
