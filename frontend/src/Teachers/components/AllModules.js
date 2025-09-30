import React, { useState, useEffect } from "react";
import Modules from "../pages/Modules";
import ModuleDashboard from "../pages/ModuleDashboard";
import { jwtDecode } from "jwt-decode";

const AllModulesPage = () => {
  const token = localStorage.getItem("token");
  const [teacherId, setTeacherId] = useState(null);
  const [modules, setModules] = useState([]);
  const [selectedModule, setSelectedModule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("All");
  const [filterYear, setFilterYear] = useState("All");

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

  // Fetch all modules
  const fetchModules = async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:5005/api/teacher/modules", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch modules");
      const data = await res.json();
      setModules(Array.isArray(data) ? data : data.modules || []);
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

  // Filter modules based on search, department, and year
  const filteredModules = modules.filter((m) => {
    const matchesSearch = m.title.toLowerCase().includes(search.toLowerCase());
    const matchesDepartment = filterDepartment === "All" || m.department === filterDepartment;
    const matchesYear = filterYear === "All" || m.year.toString() === filterYear;
    return matchesSearch && matchesDepartment && matchesYear;
  });

  // Get unique departments and years for filter options
  const departments = ["All", ...new Set(modules.map((m) => m.department))];
  const years = ["All", ...new Set(modules.map((m) => m.year))];

  // Show selected module dashboard
  if (selectedModule) {
    return (
      <div className="container mt-4">
        <button
          className="btn btn-secondary mb-3"
          onClick={() => setSelectedModule(null)}
        >
          Back to All Modules
        </button>
        <ModuleDashboard token={token} module={selectedModule} />
      </div>
    );
  }

  // Default: show all modules
  return (
    <div className="container-fluid">
      {/* Header Section */}
      <div className="row mb-4">
        <div className="col-12">
          <h4 className="fw-bold text-primary mb-0">
            <i className="fas fa-books me-3"></i>All Available Modules
          </h4>
          <p className="text-muted">Browse and enroll in available teaching modules</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-header bg-gradient text-white" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
          <h5 className="mb-0">
            <i className="fas fa-search me-2"></i>Search & Filter Modules
          </h5>
        </div>
        <div className="card-body p-4">
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label fw-semibold text-dark">Search Modules</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <i className="fas fa-search text-muted"></i>
                </span>
                <input
                  type="text"
                  className="form-control border-start-0 bg-light"
                  placeholder="Search by module title..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-3">
              <label className="form-label fw-semibold text-dark">Department</label>
              <select
                className="form-select bg-light border-2"
                style={{borderColor: '#e3f2fd'}}
                value={filterDepartment}
                onChange={(e) => setFilterDepartment(e.target.value)}
              >
                {departments.map((dept, idx) => (
                  <option key={idx} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label fw-semibold text-dark">Year</label>
              <select
                className="form-select bg-light border-2"
                style={{borderColor: '#e3f2fd'}}
                value={filterYear}
                onChange={(e) => setFilterYear(e.target.value)}
              >
                {years.map((year, idx) => (
                  <option key={idx} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="mt-3">
            <div className="d-flex align-items-center gap-3">
              <span className="text-muted">
                <i className="fas fa-filter me-1"></i>
                Showing {filteredModules.length} of {modules.length} modules
              </span>
              {(search || filterDepartment !== "All" || filterYear !== "All") && (
                <button 
                  className="btn btn-sm btn-outline-secondary rounded-pill"
                  onClick={() => {
                    setSearch("");
                    setFilterDepartment("All");
                    setFilterYear("All");
                  }}
                >
                  <i className="fas fa-times me-1"></i>Clear Filters
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modules Display */}
      {loading ? (
        <div className="card shadow-sm border-0">
          <div className="card-body text-center py-5">
            <div className="spinner-border text-primary mb-3" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-muted mb-0">Loading available modules...</p>
          </div>
        </div>
      ) : (
        <Modules
          modules={filteredModules}
          setModules={setModules}
          fetchModules={fetchModules}
          token={token}
          teacherId={teacherId}
          onSelectModule={(module) => setSelectedModule(module)}
          teacherView={true}
        />
      )}
    </div>
  );
};

export default AllModulesPage;
