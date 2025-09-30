import React, { useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import Modules from "../pages/Modules";
import ModuleDashboard from "../pages/ModuleDashboard";

const EnrolledModulesPage = () => {
  const token = localStorage.getItem("token");
  const [teacherId, setTeacherId] = useState(null);
  const [modules, setModules] = useState([]);
  const [selectedModule, setSelectedModule] = useState(null);
  const [loading, setLoading] = useState(true);

  // Decode token to get teacherId
  useEffect(() => {
    if (token) {
      try {
        const decoded = jwtDecode(token);
        if (decoded.role === "teacher") setTeacherId(decoded.id);
      } catch (err) {
        console.error("Invalid token", err);
      }
    }
  }, [token]);

  // Fetch modules
  const fetchModules = async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:5005/api/teacher/modules", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch modules");
      const data = await res.json();
      const allModules = Array.isArray(data) ? data : data.modules || [];
      const enrolledModules = allModules.filter((m) =>
        Array.isArray(m.enrolledTeachers)
          ? m.enrolledTeachers.some((id) => id?.toString() === teacherId)
          : false
      );
      setModules(enrolledModules);
    } catch (err) {
      console.error(err);
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (teacherId) fetchModules();
  }, [teacherId]);

  if (selectedModule) {
    return (
      <div className="container mt-4">
        <button
          className="btn btn-secondary mb-3"
          onClick={() => setSelectedModule(null)}
        >
          Back to Enrolled Modules
        </button>
        <ModuleDashboard token={token} module={selectedModule} />
      </div>
    );
  }

  return (
    <div className="container-fluid">
      {/* Header Section */}
      <div className="row mb-4">
        <div className="col-12">
          <h4 className="fw-bold text-primary mb-0">
            <i className="fas fa-book-reader me-3"></i>My Enrolled Modules
          </h4>
          <p className="text-muted">Access and manage your enrolled teaching modules</p>
        </div>
      </div>

      {loading ? (
        <div className="card shadow-sm border-0">
          <div className="card-body text-center py-5">
            <div className="spinner-border text-primary mb-3" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-muted mb-0">Loading your enrolled modules...</p>
          </div>
        </div>
      ) : (
        <>
          {!selectedModule && (
            <Modules
              modules={modules}
              setModules={setModules}
              fetchModules={fetchModules}
              token={token}
              teacherId={teacherId}
              onSelectModule={(module) => setSelectedModule(module)}
              teacherView={true}
            />
          )}
        </>
      )}
    </div>
  );
};

export default EnrolledModulesPage;
