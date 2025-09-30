import React from "react";
import StudentSidebar from "./components/StudentSidebar";
import Payments from "./components/Payments"; // ✅ keep the name consistent

const StudentPayments = () => {
  return (
    <div className="d-flex vh-100">
      {/* Sidebar */}
      <StudentSidebar activeSection="Payments" />

      {/* Main Content */}
      <div
        className="flex-grow-1 d-flex flex-column"
        style={{ marginLeft: "280px", background: "#f8f9fa" }}
      >
        {/* Navbar */}
        <nav
          className="navbar navbar-expand-lg shadow-sm"
          style={{
            background: "linear-gradient(90deg, #ffffff 0%, #f8f9fa 100%)",
          }}
        >
          <div className="container-fluid px-4">
            <div className="d-flex align-items-center">
              <h4 className="navbar-brand mb-0 fw-bold text-primary">
                <i className="fas fa-credit-card me-2"></i>
                My Payments
              </h4>
            </div>
          </div>
        </nav>

        {/* Page Content */}
        <div className="flex-grow-1 p-4" style={{ overflow: "auto" }}>
          <div className="container-fluid">
            <Payments /> {/* ✅ Render the Payments list component */}
          </div>
        </div>
      </div>

      {/* Mobile Responsive Fix */}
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

export default StudentPayments;
