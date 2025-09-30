import React from "react";

const AdminNavbar = ({ message, setMessage, toggleSidebar }) => {
  return (
    <nav
      className="top-nav shadow-sm sticky-top"
      style={{
        background: "rgba(255,255,255,0.95)",
        backdropFilter: "blur(6px)",
        borderRadius: "0 0 18px 18px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
      }}
    >
      <div className="container-fluid d-flex align-items-center py-2">
        {/* Menu button for mobile */}
        <button
          className="btn btn-outline-primary d-md-none me-2"
          onClick={toggleSidebar}
        >
          ☰
        </button>
        <span className="fw-bold fs-4 text-primary">Admin Dashboard</span>
        {message && (
          <div
            className="alert alert-info mb-0 ms-auto d-flex align-items-center shadow-sm"
            style={{ borderRadius: "12px", background: "rgba(56, 189, 248, 0.12)" }}
          >
            {message}
            <button
              type="button"
              className="btn-close ms-2"
              onClick={() => setMessage("")}
            ></button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default AdminNavbar;
