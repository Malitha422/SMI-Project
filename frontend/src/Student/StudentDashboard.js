import React from "react";
import StudentSidebar from "./components/StudentSidebar";
import DashboardSummary from "./components/Dashboard";

const StudentDashboard = () => {
  const token = localStorage.getItem("token");

  return (
    <div className="d-flex vh-100">
      <StudentSidebar activeSection="Dashboard" />
      <div className="flex-grow-1 d-flex flex-column" style={{ marginLeft: "280px", background: '#f8f9fa' }}>
        <nav className="navbar navbar-expand-lg shadow-sm" style={{ background: 'linear-gradient(90deg, #ffffff 0%, #f8f9fa 100%)' }}>
          <div className="container-fluid px-4">
            <div className="d-flex align-items-center">
              <h4 className="navbar-brand mb-0 fw-bold text-primary">
                <i className="fas fa-graduation-cap me-2"></i>
                Student Dashboard
              </h4>
            </div>
          </div>
        </nav>

        <div className="flex-grow-1 p-4" style={{ overflow: 'auto' }}>
          <div className="container-fluid">
            <DashboardSummary token={token} />
          </div>
        </div>
      </div>

      {/* Mobile responsive styles */}
      <style jsx>{`
        @media (max-width: 991.98px) {
          .flex-grow-1 {
            margin-left: 0 !important;
          }
        }
      `}</style>
    </div>
  );
};

export default StudentDashboard;
