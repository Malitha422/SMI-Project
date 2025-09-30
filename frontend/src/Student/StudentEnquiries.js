import React from "react";
import StudentSidebar from "./components/StudentSidebar";
import Enquiry from "./components/StudentEnquiries";

const StudentEnquiries = () => {
  return (
    <div className="d-flex vh-100">
      <StudentSidebar activeSection="Enquiries" />
      <div className="flex-grow-1 d-flex flex-column" style={{ marginLeft: "280px", background: '#f8f9fa' }}>
        <nav className="navbar navbar-expand-lg shadow-sm" style={{ background: 'linear-gradient(90deg, #ffffff 0%, #f8f9fa 100%)' }}>
          <div className="container-fluid px-4">
            <div className="d-flex align-items-center">
              <h4 className="navbar-brand mb-0 fw-bold text-primary">
                <i className="fas fa-question-circle me-2"></i>
                My Enquiries
              </h4>
            </div>
          </div>
        </nav>

        <div className="flex-grow-1 p-4" style={{ overflow: 'auto' }}>
          <div className="container-fluid">
            <Enquiry />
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

export default StudentEnquiries;
