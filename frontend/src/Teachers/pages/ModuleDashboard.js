import React, { useState } from "react";
import Schedules from "../components/Schedules";
import Assignments from "../components/Assignments";
import Grades from "../components/Grades";
import Exams from "../components/Exams"; // ✅ NEW

const ModuleDashboard = ({ module, token }) => {
  const [activeTab, setActiveTab] = useState("schedules");

  const tabs = [
    { id: "schedules", label: "Schedules" },
    { id: "assignments", label: "Assignments" },
    { id: "grades", label: "Grades" },
    { id: "exams", label: "Exams" }, // ✅ NEW
  ];

  return (
    <div className="container mt-4">
      <div className="mb-4 text-center">
        <h2 className="fw-bold">{module.title}</h2>
        <p className="text-muted">{module.description}</p>
      </div>

      <div className="d-flex justify-content-center mb-4 flex-wrap">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`btn me-2 px-4 py-2 mb-2 rounded-pill ${
              activeTab === tab.id ? "btn-primary shadow" : "btn-outline-primary"
            }`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="card shadow-sm p-4">
        {activeTab === "schedules" && <Schedules module={module} token={token} />}
        {activeTab === "assignments" && <Assignments module={module} token={token} />}
        {activeTab === "grades" && <Grades module={module} token={token} />}
        {activeTab === "exams" && <Exams module={module} token={token} />} {/* ✅ NEW */}
      </div>
    </div>
  );
};

export default ModuleDashboard;
