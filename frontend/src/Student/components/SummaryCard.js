import React from "react";

const SummaryCard = ({ title, value, icon, color }) => {
  return (
    <div className="col-md-6 col-lg-3">
      <div
        className="p-3 rounded shadow-sm d-flex align-items-center"
        style={{ background: color, minHeight: "120px" }}
      >
        <div className="me-3">{icon}</div>
        <div>
          <p className="mb-1 text-muted" style={{ fontSize: "0.9rem" }}>{title}</p>
          <h4 className="mb-0" style={{ fontWeight: 600, color: "#333" }}>{value}</h4>
        </div>
      </div>
    </div>
  );
};

export default SummaryCard;
