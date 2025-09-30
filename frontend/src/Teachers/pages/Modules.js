import React, { useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode"; // ✅ Correct import


const Modules = ({ modules = [], setModules, onSelectModule, token, teacherView }) => {
  const [enrollmentKeys, setEnrollmentKeys] = useState({});
  const [teacherId, setTeacherId] = useState(null);

  // Decode token to get teacherId
  useEffect(() => {
    if (token) {
      try {
        const decoded = jwtDecode(token); // ✅ Use jwtDecode
        if (decoded.role === "teacher") setTeacherId(decoded.id);
      } catch (err) {
        console.error("Invalid token", err);
      }
    }
  }, [token]);

  const handleEnroll = async (moduleId) => {
    const key = enrollmentKeys[moduleId];
    if (!key) return alert("Please enter the enrollment key");

    try {
      const res = await fetch(`http://localhost:5005/api/teacher/modules/${moduleId}/enroll`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ enrollmentKey: key }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Enrollment failed");

      // Update module in parent state
      setModules((prevModules) =>
        prevModules.map((m) => (m._id === moduleId ? data.module : m))
      );

      // Clear enrollment key input
      setEnrollmentKeys((prev) => ({ ...prev, [moduleId]: "" }));

      // Go directly to module
      onSelectModule(data.module);
    } catch (err) {
      alert(err.message);
    }
  };

  if (!teacherId) return <p>Loading...</p>;

  return (
    <div className="card shadow-sm border-0">
      <div className="card-header bg-gradient text-white" style={{background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'}}>
        <h5 className="mb-0">
          <i className="fas fa-th-large me-2"></i>
          Available Modules ({modules.length})
        </h5>
      </div>
      <div className="card-body p-0">
        {modules.length === 0 ? (
          <div className="text-center py-5">
            <i className="fas fa-book-open fa-3x text-muted mb-3"></i>
            <p className="text-muted mb-0">No modules available</p>
            <small className="text-muted">Check back later for new modules</small>
          </div>
        ) : (
          <div className="row g-4 p-4">
            {modules.map((module) => {
              const enrolledArray = Array.isArray(module.enrolledTeachers) ? module.enrolledTeachers : [];
              const isEnrolled = enrolledArray.some((id) => id?.toString() === teacherId);

              return (
                <div key={module._id} className="col-lg-4 col-md-6">
                  <div className="card h-100 shadow-sm border-0" style={{borderRadius: '15px', transition: 'transform 0.3s ease', cursor: 'pointer'}}
                       onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                       onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                  >
                    <div className="card-body d-flex flex-column">
                      <div className="mb-3">
                        <h5 className="card-title fw-bold text-primary mb-2">
                          <i className="fas fa-book me-2"></i>
                          {module.title}
                        </h5>
                        <p className="card-text text-muted small mb-3">
                          {module.description.length > 100 
                            ? `${module.description.substring(0, 100)}...` 
                            : module.description}
                        </p>
                      </div>
                      
                      <div className="mb-3">
                        <div className="d-flex gap-2 flex-wrap">
                          <span className="badge bg-light text-dark rounded-pill">
                            <i className="fas fa-building me-1"></i>{module.department}
                          </span>
                          <span className="badge bg-light text-dark rounded-pill">
                            <i className="fas fa-calendar me-1"></i>Year {module.year}
                          </span>
                          {module.price && (
                            <span className="badge bg-success text-white rounded-pill">
                              <i className="fas fa-dollar-sign me-1"></i>Rs.{module.price}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-auto">
                        {teacherView ? (
                          isEnrolled ? (
                            <button
                              className="btn btn-success rounded-pill w-100 fw-semibold"
                              onClick={() => onSelectModule(module)}
                            >
                              <i className="fas fa-arrow-right me-2"></i>
                              Access Module
                            </button>
                          ) : (
                            <div>
                              <div className="input-group mb-2">
                                <span className="input-group-text bg-light border-end-0">
                                  <i className="fas fa-key text-muted"></i>
                                </span>
                                <input
                                  type="text"
                                  placeholder="Enter enrollment key"
                                  className="form-control border-start-0 bg-light"
                                  value={enrollmentKeys[module._id] || ""}
                                  onChange={(e) =>
                                    setEnrollmentKeys({
                                      ...enrollmentKeys,
                                      [module._id]: e.target.value,
                                    })
                                  }
                                />
                              </div>
                              <button
                                className="btn btn-primary rounded-pill w-100 fw-semibold"
                                onClick={() => handleEnroll(module._id)}
                              >
                                <i className="fas fa-user-plus me-2"></i>
                                Enroll & Access
                              </button>
                            </div>
                          )
                        ) : (
                          <button
                            className="btn btn-outline-primary rounded-pill w-100 fw-semibold"
                            onClick={() => onSelectModule(module)}
                          >
                            <i className="fas fa-eye me-2"></i>
                            View Details
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modules;
