import React from "react";
import FinanceSidebar from "./components/FinanceSidebar";
import FinanceDashboardSummary from "./components/FinanceDashboardSummary";

const FinanceDashboard = () => {
  const token = localStorage.getItem("token");

  return (
    <div className="d-flex vh-100">
      <FinanceSidebar activeSection="Dashboard" />
      <div className="flex-grow-1 d-flex flex-column" style={{ marginLeft: "280px", background: '#f8f9fa' }}>
        <nav className="navbar navbar-expand-lg shadow-sm" style={{ background: 'linear-gradient(90deg, #ffffff 0%, #f8f9fa 100%)' }}>
          <div className="container-fluid px-4">
            <div className="d-flex align-items-center">
              <h4 className="navbar-brand mb-0 fw-bold text-success">
                <i className="fas fa-chart-line me-2"></i>
                Finance Dashboard
              </h4>
            </div>
          </div>
        </nav>

        <div className="flex-grow-1 p-4" style={{ overflow: 'auto' }}>
          <div className="container-fluid">
            <FinanceDashboardSummary token={token} />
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

export default FinanceDashboard;
