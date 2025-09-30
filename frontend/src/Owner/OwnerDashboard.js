import React, { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import Dashboard from "./components/Dashboard";
import Reports from "./components/Reports";
import { HouseFill, FileEarmarkBarGraphFill } from "react-bootstrap-icons";

const OwnerDashboard = () => {
  const [owner, setOwner] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [activeTab, setActiveTab] = useState("dashboard");

  useEffect(() => {
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setOwner(decoded);
      } catch (err) {
        console.error("Invalid token", err);
        localStorage.removeItem("token");
      }
    }
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  return (
    <div className="min-vh-100" style={{ background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)' }}>
      {/* Elegant Sidebar */}
      <div className="d-flex">
        <div className="sidebar-elegant position-fixed h-100" 
             style={{
               width: '280px',
               background: 'rgba(255, 255, 255, 0.95)',
               backdropFilter: 'blur(10px)',
               borderRight: '1px solid rgba(0,0,0,0.08)',
               zIndex: 1000,
               boxShadow: '4px 0 30px rgba(0,0,0,0.1)'
             }}>
          
          {/* Sidebar Header */}
          <div className="p-4 border-bottom" style={{ borderColor: 'rgba(0,0,0,0.05)' }}>
            <div className="d-flex align-items-center">
              <div className="bg-dark bg-opacity-10 rounded-3 p-3 me-3">
                <i className="fas fa-crown fa-2x text-dark"></i>
              </div>
              <div>
                <h4 className="text-dark fw-bold mb-0">Owner Panel</h4>
                <p className="text-muted mb-0 small">Executive Dashboard</p>
              </div>
            </div>
          </div>

          {/* Navigation Menu */}
          <div className="p-3">
            <div className="nav flex-column">
              <button
                className={`nav-link border-0 rounded-3 mb-2 py-3 px-4 fw-semibold d-flex align-items-center transition-all ${
                  activeTab === 'dashboard' 
                    ? 'bg-dark text-white shadow-sm' 
                    : 'text-dark bg-transparent hover-bg-light'
                }`}
                style={{
                  transition: 'all 0.3s ease',
                  border: activeTab !== 'dashboard' ? '1px solid rgba(0,0,0,0.08)' : 'none'
                }}
                onClick={() => setActiveTab('dashboard')}
              >
                <HouseFill className="me-3" size={18} />
                Dashboard Overview
              </button>
              
              <button
                className={`nav-link border-0 rounded-3 mb-2 py-3 px-4 fw-semibold d-flex align-items-center transition-all ${
                  activeTab === 'reports' 
                    ? 'bg-dark text-white shadow-sm' 
                    : 'text-dark bg-transparent hover-bg-light'
                }`}
                style={{
                  transition: 'all 0.3s ease',
                  border: activeTab !== 'reports' ? '1px solid rgba(0,0,0,0.08)' : 'none'
                }}
                onClick={() => setActiveTab('reports')}
              >
                <FileEarmarkBarGraphFill className="me-3" size={18} />
                Financial Reports
              </button>
            </div>
          </div>

          {/* User Info & Logout */}
          <div className="mt-auto p-4 border-top" style={{ borderColor: 'rgba(0,0,0,0.05)' }}>
            <div className="d-flex align-items-center mb-3">
              <div className="bg-dark bg-opacity-10 rounded-3 p-2 me-3">
                <i className="fas fa-user-tie text-dark"></i>
              </div>
              <div className="flex-grow-1">
                <p className="text-dark fw-semibold mb-0">{owner?.name || "Owner"}</p>
                <p className="text-muted mb-0 small">Administrator</p>
              </div>
            </div>
            <button
              className="btn btn-outline-dark btn-sm rounded-3 w-100 py-2"
              style={{ border: '1px solid rgba(0,0,0,0.15)' }}
              onClick={handleLogout}
            >
              <i className="fas fa-sign-out-alt me-2"></i>
              Logout
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-grow-1" style={{ marginLeft: '280px' }}>
          {activeTab === "dashboard" && <Dashboard token={token} />}
          {activeTab === "reports" && <Reports token={token} />}
        </div>
      </div>

      <style>{`
        .hover-bg-light:hover {
          background-color: rgba(0,0,0,0.04) !important;
        }
        .transition-all {
          transition: all 0.3s ease;
        }
      `}</style>
    </div>
  );
};

export default OwnerDashboard;
